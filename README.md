# ReviseRx — Clinical Pharmacy Revision Platform (AAU + Global)

A fast, offline-capable clinical pharmacy revision platform modeled after Revise MSRA and tailored to the **Addis Ababa University (AAU) 5-course clinical pharmacy core** with global clinical practice & Ethiopian EFDA/STG pearls.

## 5 Core Courses
1. **Pharmacology** (`data/pharmacology.js` & `.json`)
2. **Integrated Therapeutics** (`data/therapeutics.js` & `.json`)
3. **Integrated Physical Pharmacy & Pharmaceutics (IPP)** (`data/ipp.js` & `.json`)
4. **Pharmaceutical Analysis** (`data/analysis.js` & `.json`)
5. **Pharmacy Law & Ethics** (`data/law_ethics.js` & `.json`)

## Quick Start
- **Double-click `index.html`** — all 4,000+ questions load directly offline from `data/*.js` with no local server needed.
- **Refresh or expand the question bank:**
  ```powershell
  python scripts\fetch_questions.py
  ```
- **Import your own AAU / COC past papers from CSV:**
  ```powershell
  python scripts\import_csv.py --course therapeutics --csv my_cases.csv
  ```

## Keyboard Shortcuts
- `1`–`4` Select option A–D
- `N` / `→` Next question
- `P` / `←` Previous question
- `F` Flag question for review
- `L` Toggle Normal Lab Values & TDM Reference Drawer
