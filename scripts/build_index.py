"""Bazalardagi sonlarni src/data/index.json ga yozadi (bosh sahifa uchun)."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"

index = {}
for level in ("junior", "strong", "middle", "senior"):
    tests = json.loads((DATA / f"tests-{level}.json").read_text(encoding="utf-8"))
    learn = json.loads((DATA / f"learn-{level}.json").read_text(encoding="utf-8"))
    topics = {}
    for question in tests:
        topics[question["t"]] = topics.get(question["t"], 0) + 1
    index[level] = {"tests": len(tests), "topics": topics, "learn": len(learn["items"])}

(ROOT / "src" / "data" / "index.json").write_text(
    json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print({level: (v["tests"], v["learn"]) for level, v in index.items()})
