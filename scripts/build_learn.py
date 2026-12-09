"""data-src/learn/*.txt -> public/data/learn-<daraja>.json

Format: `!goal:`, `!stages:`, `!prep:`, `!mistakes:` sarlavhalari, `@bo'lim`,
so'ng bo'sh qator bilan ajratilgan Q/A/C/K/T bloklari.
"""
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "data-src" / "learn"
OUT = ROOT / "public" / "data"
LEVELS = {"junior": "jl", "strong": "sl", "middle": "ml", "senior": "xl"}
SECTIONS = {"hr": 7, "htmlcss": 7, "js": 7, "react": 9, "case": 6}


def normalize(text):
    return re.sub(r"[‘’ʻʼ`´]", "'", text.lower())


def hit(text, kw):
    """src/lib/grade.js dagi keywordHit bilan bir xil qoida."""
    kw = normalize(kw.strip())
    if not kw:
        return False
    if not re.match(r"[a-z0-9']", kw[0]):
        return kw in text
    tail = ""
    if len(kw) <= 2:
        tail = r"(?:ni|ning|ga|da|dan|si|lar|li)?(?![a-z0-9'])"
    return re.search(r"(?<![a-z0-9'])" + re.escape(kw) + tail, text) is not None


def parse(level):
    files = sorted(SRC.glob(f"{level}*.txt"))
    meta, items, section = {}, [], None
    block = {}

    def flush(where):
        if not block:
            return
        missing = {"Q", "A", "K"} - set(block)
        if missing:
            raise SystemExit(f"{where}: {block.get('Q', '?')!r} da {missing} yo'q")
        if section not in SECTIONS:
            raise SystemExit(f"{where}: noma'lum bo'lim {section!r}")
        key = normalize(block["Q"])
        item = {
            "id": f"{LEVELS[level]}-{hashlib.sha1(key.encode()).hexdigest()[:8]}",
            "s": section,
            "q": block["Q"],
            "a": block["A"],
            "k": [[s.strip() for s in g.split(",") if s.strip()]
                  for g in block["K"].split(";") if g.strip()],
        }
        if "C" in block:
            item["c"] = block["C"].replace("\\n", "\n")
        if "T" in block:
            item["tip"] = block["T"]
        items.append(item)
        block.clear()

    for path in files:
        for no, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            line = raw.rstrip()
            where = f"{path.name}:{no}"
            if not line:
                flush(where)
            elif line.startswith("!"):
                name, _, value = line[1:].partition(":")
                value = value.strip()
                meta[name] = value if name == "goal" else [v.strip() for v in value.split(" | ")]
            elif line.startswith("@"):
                flush(where)
                section = line[1:].strip()
            else:
                m = re.match(r"([QACKT]): (.*)$", line)
                if not m or m.group(1) in block:
                    raise SystemExit(f"{where}: tushunarsiz qator: {line[:60]!r}")
                block[m.group(1)] = m.group(2)
        flush(path.name)
    return meta, items


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    problems, weak, seen = [], [], set()
    for level in LEVELS:
        meta, items = parse(level)
        for name in ("goal", "stages", "prep", "mistakes"):
            if name not in meta:
                problems.append(f"{level}: !{name} yo'q")
        for it in items:
            if it["id"] in seen:
                problems.append(f"{level}: takror savol: {it['q']}")
            seen.add(it["id"])
            text = normalize(it["a"] + " " + it.get("c", ""))
            got = sum(any(hit(text, k) for k in g) for g in it["k"])
            if got < len(it["k"]) * 0.75:
                miss = [g for g in it["k"] if not any(hit(text, k) for k in g)]
                weak.append(f"{level} {it['s']}: {it['q'][:50]} -> {miss}")
        counts = {s: sum(i["s"] == s for i in items) for s in SECTIONS}
        for s, need in SECTIONS.items():
            if counts[s] < need:
                problems.append(f"{level}: {s} bo'limida {counts[s]} ta savol (kamida {need})")
        words = sum(len((i["q"] + " " + i["a"] + " " + i.get("tip", "")).split()) for i in items)
        if words < 1000:
            problems.append(f"{level}: atigi {words} so'z")
        data = {**meta, "items": items}
        (OUT / f"learn-{level}.json").write_text(
            json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"{level:7} {len(items)} mavzu, {words} so'z, {counts}")
    for w in weak:
        print("  kalit so'z mos emas:", w)
    if problems:
        print("\n".join(problems))
        sys.exit(1)
    print("Muammo topilmadi.")


if __name__ == "__main__":
    main()
