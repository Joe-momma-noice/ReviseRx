#!/usr/bin/env python3
"""
ReviseRx CSV / Anki Importer
Append your own AAU lecture MCQs, COC past papers, or Anki CSV exports into any of the 5 ReviseRx shards.

Usage:
  python scripts/import_csv.py --course therapeutics --csv my_aau_cases.csv

Expected CSV columns:
  stem, option_a, option_b, option_c, option_d, correct (0-3 or A-D), explanation, topic, source_title
"""
import argparse
import csv
import json
from pathlib import Path

VALID_COURSES = ("pharmacology", "therapeutics", "ipp", "analysis", "law_ethics")
DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def parse_correct(val: str) -> int:
    v = str(val).strip().upper()
    if v in ("A", "0"): return 0
    if v in ("B", "1"): return 1
    if v in ("C", "2"): return 2
    if v in ("D", "3"): return 3
    return 0


def main():
    parser = argparse.ArgumentParser(description="Import custom MCQs from CSV into a ReviseRx course shard.")
    parser.add_argument("--course", required=True, choices=VALID_COURSES)
    parser.add_argument("--csv", required=True, help="Path to CSV file")
    args = parser.parse_args()

    json_path = DATA_DIR / f"{args.course}.json"
    js_path = DATA_DIR / f"{args.course}.js"
    existing = json.loads(json_path.read_text(encoding="utf-8")) if json_path.exists() else []
    seen = {" ".join(q["stem"].lower().split())[:130] for q in existing}

    added = 0
    with open(args.csv, "r", encoding="utf-8-sig", newline="") as f:
        for idx, row in enumerate(csv.DictReader(f), 1):
            stem = (row.get("stem") or "").strip()
            opts = [(row.get(k) or "").strip() for k in ("option_a", "option_b", "option_c", "option_d")]
            if not stem or any(not o for o in opts):
                continue
            key = " ".join(stem.lower().split())[:130]
            if key in seen:
                continue
            seen.add(key)
            exp = (row.get("explanation") or f"Correct answer: {opts[parse_correct(row.get('correct', '0'))]}.").strip()
            existing.insert(0, {
                "id": f"custom_{args.course}_{idx}",
                "course": args.course,
                "topic": (row.get("topic") or "AAU Custom").strip(),
                "type": "Clinical Vignette",
                "stem": stem,
                "options": opts,
                "correct": parse_correct(row.get("correct", "0")),
                "explanation": exp,
                "clincher": (exp.split(".")[0] + ".")[:185],
                "source_title": (row.get("source_title") or "AAU Custom Import").strip(),
                "source_url": ""
            })
            added += 1

    payload = json.dumps(existing, ensure_ascii=False)
    json_path.write_text(payload, encoding="utf-8")
    js_path.write_text(
        f"window.REVISERX_SHARDS = window.REVISERX_SHARDS || {{}};\n"
        f"window.REVISERX_SHARDS[{json.dumps(args.course)}] = {payload};\n",
        encoding="utf-8",
    )
    print(f"Imported {added} new questions into {args.course} (total now: {len(existing):,}).")


if __name__ == "__main__":
    main()
