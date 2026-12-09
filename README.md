# Suhbatdosh

Frontend dasturchi suhbatiga tayyorlanish sayti. React 19 va oddiy CSS bilan yozilgan, tashqi kutubxonasiz.

## Nimalar bor

- **4 daraja:** Kiruvchi Junior, Strong Junior, Middle, Senior.
- **O'rganish:** har darajada 39–40 ta savol-javob (2000 so'zdan ortiq), kod misollari va maslahatlar.
- **Test:** har darajada 213–225 savollik baza. Bitta testda 20 ta savol, mashq va imtihon rejimi.
- **Suhbat:** yozib yoki mikrofonga aytib javob berasiz, 10 balli baho olasiz. Gemini Live bilan jonli ovozli suhbat ham bor.
- **Ishga yordam:** qanday loyiha qilish, CV va GitHub, tayyor xabarlar, suhbat kuni, 30 kunlik reja.
- **Natijalar:** baholar, kunlik kombo, grafik va stiker albomi. Tungi va yorug' mavzu.

## Kompyuterda ishga tushirish

Node.js 20.19 yoki undan yangi versiya kerak (22 LTS tavsiya etiladi).

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

`.env` faylida `GEMINI_API_KEY` ni to'ldiring va http://localhost:5173 manzilini oching.

Kalitsiz ham sayt ishlaydi: javoblar kalit so'zlar bo'yicha baholanadi. Faqat AI baholash va jonli ovozli suhbat ishlamaydi.
Mikrofon faqat `localhost` yoki `https` manzilda ishlaydi.

> API kalitni kodga yozmang, GitHub'ga yuklamang va hech kimga yubormang. U faqat `.env` yoki hosting sozlamalarida tursin.

## Internetga chiqarish (Vercel)

1. Loyihani GitHub'ga yuklang. `.env` fayli `.gitignore` da, u yuklanmaydi.
2. [vercel.com](https://vercel.com) → **Add New → Project** → repozitoriyani tanlang. Framework: **Vite** o'zi aniqlanadi.
3. **Environment Variables** bo'limiga `GEMINI_API_KEY` va `ACCESS_CODE` (o'zingiz o'ylagan parol) qo'shing.
4. **Deploy** tugmasini bosing. Ochilgan saytda **Sozlamalar → Kirish kodi** maydoniga o'sha parolni yozing.

`ACCESS_CODE` bo'lmasa, havolani bilgan har kim sizning limitingizni sarflashi mumkin. Koddagi so'rovlar cheklovi serverless muhitda to'liq himoya emas.
Gemini narxlari va bepul limitlarini Google AI Studio'da tekshiring.

## Loyiha tuzilishi

```
api/                 server funksiyalari: token.js (Gemini Live), grade.js (javobni baholash)
src/lib/             mantiq: store (holat va kombo), quiz, grade, live (ovoz), platform (saqlash)
src/pages/           bo'limlar: Home, Learn, Test, Interview, Career, Results, Settings
src/components/      stikerlar, ikonlar, umumiy tugmalar
public/data/         savollar bazasi (skriptlar yaratadi, qo'lda o'zgartirmang)
data-src/            savollarning asl matni (shu yerni tahrirlaysiz)
```

## Savol qo'shish

**Test savoli** `data-src/tests/<daraja>-N.txt` fayliga bitta qator bo'lib yoziladi:

```
@JavaScript
Savol? ¦ to'g'ri javob ¦ xato 1 ¦ xato 2 ¦ xato 3 ¦ qisqa izoh
```

To'g'ri javob doim birinchi turadi, sayt variantlarni o'zi aralashtiradi. Kodli savolda kodni uchta teskari tirnoq orasiga yozing, yangi qator `\n` bilan beriladi.
Qator boshiga `> ` qo'ysangiz, skript kodni Node'da ishga tushirib, to'g'ri javobni tekshiradi.

**Dars savoli** `data-src/learn/<daraja>*.txt` fayliga blok bo'lib yoziladi (bloklar orasida bo'sh qator):

```
Q: Savol
A: Namunaviy javob
C: kod misoli (ixtiyoriy)
K: asosiy fikr,sinonim; ikkinchi fikr,sinonim
T: maslahat (ixtiyoriy)
```

Keyin bazani qayta yarating (Python 3 kerak):

```bash
python3 scripts/build_tests.py
python3 scripts/build_learn.py
python3 scripts/build_index.py
```

## Suhbatda shu loyiha haqida so'rashsa

Kodni o'qib chiqing va quyidagi savollarga o'z so'zingiz bilan javob bera oling:

- **Nega API kalit brauzerda emas?** `api/token.js` serverda bir martalik token oladi, brauzer faqat shu token bilan ulanadi.
- **Kombo qanday hisoblanadi?** `src/lib/store.jsx` dagi `streakInfo`.
- **Ikki oynada ochilsa natijalar nega yo'qolmaydi?** `merge` funksiyasi.
- **Test bo'limidan chiqib qaytsangiz, test nega davom etadi?** `App.jsx` dagi `<Activity>`.
- **Mikrofon ovozi Gemini'ga qanday boradi?** `src/lib/live.js`: AudioWorklet → 16 kHz PCM → WebSocket.

Tushunmagan joyingiz bo'lsa, o'sha faylni Claude'ga ko'rsatib so'rang.
