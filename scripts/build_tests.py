#!/usr/bin/env python3
"""data-src/tests/*.txt fayllaridan public/data/tests-<daraja>.json yaratadi va tekshiradi."""
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "data-src" / "tests"
OUT = ROOT / "public" / "data"
LEVELS = {"junior": "jn", "strong": "st", "middle": "md", "senior": "sr"}
MIN_PER_LEVEL = 200
CODE_RE = re.compile(r"```(.*?)```", re.S)

PREAMBLE = r"""
const __out = [];
const __fmt = (v) => {
  if (typeof v === "string") return v;
  if (v === undefined) return "undefined";
  if (typeof v === "function") return "function";
  if (typeof v === "bigint") return v + "n";
  if (v !== null && typeof v === "object") return JSON.stringify(v);
  return String(v);
};
console.log = (...a) => { __out.push(a.map(__fmt).join(" ")); };
process.on("exit", () => process.stdout.write(__out.join(", ")));
"""


def norm(s):
    return re.sub(r"\s+", "", s.strip("`"))


def parse(path):
    topic = None
    for no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line:
            continue
        if line.startswith("@"):
            topic = line[1:].strip()
            continue
        parts = [p.strip() for p in line.split(" ¦ ")]
        if len(parts) != 6:
            raise SystemExit(f"{path.name}:{no}: {len(parts)} ta maydon (6 bo'lishi kerak)")
        question, right, w1, w2, w3, why = parts
        verify = question.startswith("> ")
        if verify:
            question = question[2:]
        code = None
        m = CODE_RE.search(question)
        if m:
            code = m.group(1).replace("\\n", "\n").strip("\n")
            question = (question[: m.start()] + question[m.end():]).strip()
        yield {
            "file": f"{path.name}:{no}",
            "t": topic,
            "q": question,
            "c": code,
            "o": [right, w1, w2, w3],
            "e": why,
            "verify": verify,
        }


def run_snippet(code):
    with tempfile.NamedTemporaryFile("w", suffix=".cjs", delete=False) as f:
        f.write(PREAMBLE + "\n;(function () {\n" + code + "\n})();\n")
        name = f.name
    r = subprocess.run(["node", name], capture_output=True, text=True, timeout=10)
    pathlib.Path(name).unlink()
    if r.returncode != 0:
        return "XATO: " + r.stderr.strip().splitlines()[-1]
    return r.stdout


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    problems = []
    seen_global = {}
    verified = 0
    for level, prefix in LEVELS.items():
        items = []
        for path in sorted(SRC.glob(f"{level}-*.txt")):
            items.extend(parse(path))
        ids = set()
        records = []
        longest = 0
        topics = {}
        for it in items:
            key = norm((it["q"] + (it["c"] or "")).lower())
            if key in seen_global:
                problems.append(f"{it['file']}: takror savol ({seen_global[key]})")
            seen_global[key] = it["file"]
            if len({norm(o) for o in it["o"]}) != 4:
                problems.append(f"{it['file']}: variantlar takrorlangan")
            if not it["t"]:
                problems.append(f"{it['file']}: mavzu yo'q")
            if it["verify"]:
                got = run_snippet(it["c"])
                verified += 1
                if norm(got) != norm(it["o"][0]):
                    problems.append(f"{it['file']}: natija mos emas: kutilgan {it['o'][0]!r}, chiqdi {got!r}")
            short = hashlib.sha1(key.encode()).hexdigest()[:8]
            lens = [len(o) for o in it["o"]]
            if lens[0] > max(lens[1:]):
                longest += 1
            qid = f"{prefix}-{short}"
            if qid in ids:
                problems.append(f"{it['file']}: id to'qnashuvi")
            ids.add(qid)
            rec = {"id": qid, "t": it["t"], "q": it["q"], "o": it["o"], "e": it["e"]}
            if it["c"]:
                rec["c"] = it["c"]
            records.append(rec)
            topics[it["t"]] = topics.get(it["t"], 0) + 1
        body = ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in records)
        (OUT / f"tests-{level}.json").write_text("[\n" + body + "\n]\n", encoding="utf-8")
        print(f"{level:7s} {len(records):4d} savol, to'g'ri javob eng uzun: {longest * 100 // max(1, len(records))}%")
        print("        " + ", ".join(f"{k} {v}" for k, v in topics.items()))
        if len(records) < MIN_PER_LEVEL:
            problems.append(f"{level}: {len(records)} ta savol (< {MIN_PER_LEVEL})")
    print(f"Kodli savollar Node'da tekshirildi: {verified}")
    if problems:
        print("\nMUAMMOLAR:")
        for p in problems:
            print(" -", p)
        sys.exit(1)
    print("Muammo topilmadi.")


if __name__ == "__main__":
    main()
