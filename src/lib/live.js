// Gemini Live API bilan jonli ovozli suhbat.
// Kalit brauzerga berilmaydi: server (/api/token) bir martalik token beradi.

const SOCKET =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";

// Mikrofon ovozini 16 kHz, 16 bitli PCM'ga aylantiruvchi AudioWorklet
const WORKLET = `
class PcmSender extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.position = 0; this.samples = []; }
  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;
    for (; this.position < input.length; this.position += this.step) {
      const i = Math.floor(this.position);
      const next = input[i + 1] ?? input[i];
      const value = input[i] + (next - input[i]) * (this.position - i);
      this.samples.push(Math.max(-1, Math.min(1, value)) * 32767);
    }
    this.position -= input.length;
    if (this.samples.length >= 1600) {
      const pcm = new Int16Array(this.samples);
      this.port.postMessage(pcm.buffer, [pcm.buffer]);
      this.samples = [];
    }
    return true;
  }
}
registerProcessor("pcm-sender", PcmSender);
`;

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(text) {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Int16Array(bytes.buffer, 0, bytes.length >> 1);
}

async function getToken(options) {
  const res = await fetch("/api/token", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(options),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) throw new Error(data.error || `Server xatosi (${res.status})`);
  return data.token;
}

/**
 * Jonli suhbatni boshlaydi.
 * handlers: onStatus("connecting"|"live"|"closed"), onText(kim, bo'lak), onTurnEnd(),
 * onResult(natija), onError(matn), onTimeUp()
 * Qaytaradi: { finish(), stop() }
 */
export function startLive(options, handlers) {
  let socket = null;
  let stream = null;
  let audio = null;
  let playHead = 0;
  let stopped = false;
  const playing = new Set();

  const send = (message) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };

  const silence = () => {
    for (const source of playing) source.stop();
    playing.clear();
    playHead = 0;
  };

  const play = (data) => {
    const pcm = fromBase64(data);
    if (!pcm.length || !audio) return;
    const buffer = audio.createBuffer(1, pcm.length, 24000);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i += 1) channel[i] = pcm[i] / 32768;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    playHead = Math.max(playHead, audio.currentTime + 0.05);
    source.start(playHead);
    playHead += buffer.duration;
    playing.add(source);
    source.onended = () => playing.delete(source);
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    silence();
    socket?.close();
    stream?.getTracks().forEach((track) => track.stop());
    audio?.close();
    handlers.onStatus("closed");
  };

  const fail = (message) => {
    if (stopped) return;
    handlers.onError(message);
    stop();
  };

  const startMicrophone = () => {
    const node = new AudioWorkletNode(audio, "pcm-sender");
    node.port.onmessage = (event) => {
      send({ realtimeInput: { audio: { data: toBase64(event.data), mimeType: "audio/pcm;rate=16000" } } });
    };
    audio.createMediaStreamSource(stream).connect(node);
  };

  const finish = () => {
    send({ realtimeInput: { text: "Suhbatni yakunlang va natijani save_result bilan saqlang." } });
  };

  const receive = (event) => {
    if (stopped) return;
    const text = typeof event.data === "string" ? event.data : new TextDecoder().decode(event.data);
    const message = JSON.parse(text);

    if (message.setupComplete) {
      handlers.onStatus("live");
      startMicrophone();
      send({ realtimeInput: { text: "Suhbatni boshlang." } });
    }

    // Ulanish taxminan 10 daqiqa yashaydi. Server ogohlantirganda baho darhol so'raladi.
    if (message.goAway) {
      handlers.onTimeUp();
      finish();
    }

    const content = message.serverContent;
    if (content) {
      if (content.interrupted) silence();
      for (const part of content.modelTurn?.parts ?? []) {
        if (part.inlineData?.data) play(part.inlineData.data);
      }
      if (content.inputTranscription?.text) handlers.onText("me", content.inputTranscription.text);
      if (content.outputTranscription?.text) handlers.onText("ai", content.outputTranscription.text);
      if (content.turnComplete) handlers.onTurnEnd();
    }

    for (const call of message.toolCall?.functionCalls ?? []) {
      if (call.name === "save_result") handlers.onResult(call.args);
      send({ toolResponse: { functionResponses: [{ id: call.id, name: call.name, response: { ok: true } }] } });
    }
  };

  const run = async () => {
    handlers.onStatus("connecting");
    try {
      // Mikrofon ruxsati bosish bilan bir vaqtda so'raladi
      audio = new AudioContext();
      audio.resume().catch(() => {}); // iPhone'da ovoz shusiz chiqmasligi mumkin
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      // Ruxsat oynasi ochiq turganda "Chiqish" bosilgan bo'lishi mumkin
      if (stopped) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
      await audio.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const token = await getToken(options);
      if (stopped) return;
      socket = new WebSocket(`${SOCKET}?access_token=${encodeURIComponent(token)}`);
      socket.binaryType = "arraybuffer";
      socket.onopen = () => send({ setup: {} }); // sozlamalar token ichida
      socket.onmessage = receive;
      socket.onerror = () => fail("Gemini bilan aloqa uzildi.");
      socket.onclose = (event) => {
        if (!stopped && event.code !== 1000) fail(`Suhbat yopildi: ${event.reason || event.code}`);
        else stop();
      };
    } catch (error) {
      const denied = error?.name === "NotAllowedError";
      fail(denied ? "Mikrofonga ruxsat bering va qayta urinib ko'ring." : error.message);
    }
  };

  run();

  return { stop, finish };
}
