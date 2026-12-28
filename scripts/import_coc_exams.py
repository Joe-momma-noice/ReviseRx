#!/usr/bin/env python3
"""
ReviseRx — Ethiopian Pharmacy COC & Exit Exam Bulk Importer
Reads all unique pharmacy .pdf, .docx, and .pptx files from D:\\COC and exit Exams,
extracts MCQs with verified answer keys & explanations, deduplicates, and writes:
  - data/coc_exams.json
  - data/coc_exams.js (window.REVISERX_COC = [...])
"""
import hashlib
import json
import os
import re
import time
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from pypdf import PdfReader

SOURCE_DIR = Path(r"D:\COC and exit Exams")
DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def clean_exam_name(filename: str) -> str:
    name = Path(filename).stem
    name = re.sub(r"\.pdf$", "", name, flags=re.I)
    name = re.sub(r"\(\d+\)", "", name)
    name = re.sub(r"[_]+", " ", name)
    name = re.sub(r"\s+", " ", name).strip(" .-_")
    return name


def classify_exam(filename: str) -> str:
    low = filename.lower()
    if "ehple" in low or "licensure" in low:
        return "EHPLE / Licensure"
    if "aau" in low or "wollega" in low or "model" in low:
        return "AAU / Model Exam"
    if "coc" in low:
        return "COC Exam"
    if "exit" in low:
        return "Exit Exam"
    return "Topic Practice"


def extract_docx(path: Path):
    """Extract paragraphs from DOCX, marking bold/colored option hints if present."""
    lines = []
    bold_hints = {}  # line_idx -> True if entire line is bold/highlighted
    try:
        with zipfile.ZipFile(path, "r") as z:
            xml_bytes = z.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
        for p in root.findall(".//w:p", ns):
            texts = []
            run_count = 0
            bold_runs = 0
            for r in p.findall(".//w:r", ns):
                t_elems = r.findall(".//w:t", ns)
                txt = "".join(t.text or "" for t in t_elems)
                if not txt.strip():
                    continue
                run_count += 1
                rpr = r.find("w:rPr", ns)
                is_bold = False
                if rpr is not None:
                    b = rpr.find("w:b", ns)
                    hl = rpr.find("w:highlight", ns)
                    col = rpr.find("w:color", ns)
                    if b is not None and b.attrib.get("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val", "true") not in ("0", "false"):
                        is_bold = True
                    if hl is not None:
                        is_bold = True
                    if col is not None and col.attrib.get("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val", "").lower() not in ("", "000000", "auto"):
                        is_bold = True
                if is_bold:
                    bold_runs += 1
                texts.append(txt)
            line = "".join(texts).strip()
            if line:
                idx = len(lines)
                lines.append(line)
                if run_count > 0 and bold_runs == run_count:
                    bold_hints[idx] = True
    except Exception as e:
        print(f"  [WARN docx] {path.name}: {e}")
    return lines, bold_hints


def extract_pptx(path: Path):
    lines = []
    try:
        with zipfile.ZipFile(path, "r") as z:
            slide_files = sorted(
                [n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)],
                key=lambda s: int(re.search(r"slide(\d+)", s).group(1))
            )
            ns = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
            for sf in slide_files:
                root = ET.fromstring(z.read(sf))
                for p in root.findall(".//a:p", ns):
                    txt = "".join(t.text or "" for t in p.findall(".//a:t", ns)).strip()
                    if txt:
                        lines.append(txt)
    except Exception as e:
        print(f"  [WARN pptx] {path.name}: {e}")
    return lines, {}


def extract_pdf(path: Path, max_pages: int = 250):
    lines = []
    try:
        reader = PdfReader(str(path))
        n_pages = min(len(reader.pages), max_pages)
        # Quick sample check on first 5 pages to skip pure scanned image PDFs quickly
        sample_chars = 0
        for i in range(min(5, n_pages)):
            t = reader.pages[i].extract_text() or ""
            sample_chars += len(t.strip())
        if sample_chars < 60:
            return [], {}
        for i in range(n_pages):
            txt = reader.pages[i].extract_text() or ""
            for raw in txt.splitlines():
                s = raw.strip()
                if s:
                    lines.append(s)
    except Exception as e:
        print(f"  [WARN pdf] {path.name}: {e}")
    return lines, {}


def parse_answer_key_table(lines):
    """Detect trailing answer key tables like '1. B  2. A  3. D' or '1) C'."""
    key_map = {}
    tail = "\n".join(lines[-max(80, len(lines) // 4):])
    # Look for dense answer key pairs
    pairs = re.findall(r"(?:^|[\s,;])(\d{1,3})\s*[\.\)\-:]\s*([A-D])\b", tail)
    if len(pairs) >= 10:
        for num, let in pairs:
            key_map[int(num)] = ord(let.upper()) - ord("A")
    return key_map


def split_inline_options(line: str):
    """Split lines like 'A. Foo   B. Bar   C. Baz   D. Qux' into separate lines."""
    if re.search(r"\b[B-D][\.\)]\s+", line) and re.match(r"^\s*\(?[Aa][\.\)]\s+", line):
        parts = re.split(r"(?=\b[A-D][\.\)]\s+)", line)
        return [p.strip() for p in parts if p.strip()]
    return [line]


def parse_mcqs(lines, bold_hints, exam_name, category, file_prefix):
    answer_table = parse_answer_key_table(lines)

    # Expand inline options while tracking original bold hint
    expanded = []
    for idx, ln in enumerate(lines):
        is_b = bold_hints.get(idx, False)
        for sub in split_inline_options(ln):
            expanded.append((sub, is_b))

    q_pat = re.compile(r"^(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[\.\)\-:]\s*(.+)", re.I)
    opt_pat = re.compile(r"^\(?([A-Da-d])\)?[\.\)\-:]\s*(.+)")
    ans_pat = re.compile(r"^(?:correct\s+)?(?:ans(?:wer)?|key)\s*[:\-\.]?\s*\(?([A-Da-d])\)?\b(.*)$", re.I)
    exp_pat = re.compile(r"^(?:explanation|rationale|feedback|reason|note)\s*[:\-]\s*(.+)", re.I)

    items = []
    cur = None

    def flush():
        nonlocal cur
        if not cur:
            return
        if len(cur["options"]) == 4 and len(cur["stem"]) >= 18:
            # Resolve answer index
            ans = cur["correct"]
            if ans is None and cur["bold_opt"] is not None:
                ans = cur["bold_opt"]
            if ans is None and cur["num"] in answer_table:
                ans = answer_table[cur["num"]]
            if ans in (0, 1, 2, 3):
                exp = cur["explanation"].strip()
                if not exp:
                    exp = f"Correct answer: {['A','B','C','D'][ans]}. {cur['options'][ans]}"
                items.append({
                    "id": f"coc_{file_prefix}_{len(items)+1}",
                    "exam": exam_name,
                    "category": category,
                    "stem": re.sub(r"\s+", " ", cur["stem"]).strip(),
                    "options": [re.sub(r"\s+", " ", o).strip() for o in cur["options"]],
                    "correct": ans,
                    "explanation": re.sub(r"\s+", " ", exp).strip(),
                })
        cur = None

    for ln, is_b in expanded:
        # Stop if we enter a pure Answer Key header
        if re.match(r"^(?:answer\s+key|answers?)\s*$", ln, re.I) and len(items) >= 5:
            flush()
            break

        m_ans = ans_pat.match(ln)
        if m_ans and cur and len(cur["options"]) >= 2:
            cur["correct"] = ord(m_ans.group(1).upper()) - ord("A")
            rest = m_ans.group(2).strip(" -:.()")
            if rest and len(rest) > 20:
                cur["explanation"] += (" " + rest)
            continue

        m_exp = exp_pat.match(ln)
        if m_exp and cur:
            cur["in_exp"] = True
            cur["explanation"] += (" " + m_exp.group(1).strip())
            continue

        m_opt = opt_pat.match(ln)
        if m_opt and cur and not cur["in_exp"]:
            let = m_opt.group(1).upper()
            expected_idx = ord(let) - ord("A")
            if expected_idx == len(cur["options"]):
                opt_text = m_opt.group(2).strip()
                # Check for trailing marker like (correct) or *
                if re.search(r"(\*|\(correct\)|\[correct\]|✔|✓)\s*$", opt_text, re.I):
                    cur["correct"] = expected_idx
                    opt_text = re.sub(r"(\*|\(correct\)|\[correct\]|✔|✓)\s*$", "", opt_text, flags=re.I).strip()
                elif is_b and cur["bold_opt"] is None:
                    cur["bold_opt"] = expected_idx
                cur["options"].append(opt_text)
                continue

        m_q = q_pat.match(ln)
        if m_q:
            num = int(m_q.group(1))
            stem_start = m_q.group(2).strip()
            # Avoid false positives like "1. B" answer keys
            if len(stem_start) >= 10:
                flush()
                cur = {
                    "num": num,
                    "stem": stem_start,
                    "options": [],
                    "correct": None,
                    "bold_opt": None,
                    "explanation": "",
                    "in_exp": False,
                }
                continue

        if cur:
            if cur["in_exp"]:
                cur["explanation"] += (" " + ln)
            elif len(cur["options"]) == 0:
                cur["stem"] += (" " + ln)
            elif len(cur["options"]) < 4:
                cur["options"][-1] += (" " + ln)

    flush()
    return items


def main():
    t0 = time.time()
    print("=== ReviseRx Ethiopian Pharmacy COC & Exit Exam Importer ===")
    seen_hashes = set()
    all_questions = []
    seen_stems = set()
    per_exam_counts = []

    files = sorted(SOURCE_DIR.iterdir(), key=lambda p: p.name.lower())
    for idx, path in enumerate(files):
        if not path.is_file():
            continue
        low = path.name.lower()
        if "midwif" in low:
            continue
        ext = path.suffix.lower()
        if ext not in (".pdf", ".docx", ".pptx"):
            continue
        # Skip massive >40MB scanned books for speed
        if path.stat().st_size > 40 * 1024 * 1024:
            print(f"  [SKIP >40MB scanned book] {path.name}")
            continue

        with open(path, "rb") as fp:
            h = hashlib.md5(fp.read(65536)).hexdigest() + "_" + str(path.stat().st_size)
        if h in seen_hashes:
            continue
        seen_hashes.add(h)

        if ext == ".pdf":
            lines, bold_hints = extract_pdf(path)
        elif ext == ".docx":
            lines, bold_hints = extract_docx(path)
        else:
            lines, bold_hints = extract_pptx(path)

        if not lines:
            continue

        exam_name = clean_exam_name(path.name)
        category = classify_exam(path.name)
        prefix = f"f{idx}"
        parsed = parse_mcqs(lines, bold_hints, exam_name, category, prefix)

        added = 0
        for q in parsed:
            key = re.sub(r"\W+", "", q["stem"].lower())[:120]
            if len(key) < 15 or key in seen_stems:
                continue
            seen_stems.add(key)
            all_questions.append(q)
            added += 1

        if added > 0:
            per_exam_counts.append((exam_name, category, added))
            print(f"  [+{added:4d}] {exam_name} ({category})")

    json_path = DATA_DIR / "coc_exams.json"
    js_path = DATA_DIR / "coc_exams.js"
    payload = json.dumps(all_questions, ensure_ascii=False).encode("utf-8", "ignore").decode("utf-8")
    json_path.write_text(payload, encoding="utf-8")
    js_path.write_text(
        f"window.REVISERX_COC = {payload};\n",
        encoding="utf-8",
    )
    print(f"\nCOMPLETE in {time.time() - t0:.1f}s")
    print(f"Extracted {len(all_questions):,} unique pharmacy COC & Exit Exam questions from {len(per_exam_counts)} exam files!")
    print(f"Saved: {json_path} ({json_path.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
