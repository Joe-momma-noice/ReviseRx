#!/usr/bin/env python3
"""
ReviseRx — 20 Additional Ethiopian STG 4th Edition (2021) & IMNCI Clinical Pharmacy Cases
Covers: Hypertension, Heart Failure, Diabetes/DKA, CAP, Asthma, and Pediatrics.

Usage:
  python scripts\\add_stg_cases_part2.py
"""
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

STG_PART2_SEEDS = {
    "therapeutics": [
        {
            "id": "seed_eth_stg2_htn_1", "course": "therapeutics", "topic": "Ethiopian STG: Hypertension", "type": "Clinical Vignette",
            "stem": "A 52-year-old Ethiopian man with no diabetes, CKD, or heart failure has confirmed stage 1 hypertension (average BP 152/94 mmHg across two clinic visits) despite lifestyle modification. Under Ethiopian STG (4th Ed, 2021) and African hypertension practice, which first-line monotherapy class is preferred?",
            "options": [
                "Calcium channel blocker (e.g., Amlodipine 5 mg daily) or thiazide-like/thiazide diuretic (e.g., Hydrochlorothiazide)",
                "Non-selective beta-blocker (e.g., Propranolol)",
                "Centrally acting alpha-2 agonist (e.g., Methyldopa)",
                "Loop diuretic (e.g., Furosemide 40 mg daily)"
            ],
            "correct": 0,
            "explanation": "In uncomplicated hypertension among Black/African adults without compelling indications (diabetes with albuminuria, CKD, or HFrEF), dihydropyridine CCBs (amlodipine) and thiazide diuretics show superior BP-lowering efficacy and cardiovascular outcomes as first-line therapy.",
            "clincher": "Uncomplicated HTN in Ethiopian/African adults -> Amlodipine (CCB) or thiazide diuretic first-line.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_htn_2", "course": "therapeutics", "topic": "Ethiopian STG: Hypertension", "type": "Clinical Vignette",
            "stem": "A 58-year-old woman with Type 2 Diabetes and persistent microalbuminuria (urine ACR 180 mg/g) has BP 148/88 mmHg. Which antihypertensive agent provides both BP control and renoprotection as first-line therapy per Ethiopian STG?",
            "options": [
                "Enalapril (ACE inhibitor) or Losartan (ARB)",
                "Atenolol (beta-blocker)",
                "Hydralazine",
                "Furosemide"
            ],
            "correct": 0,
            "explanation": "ACE inhibitors (e.g., enalapril) or ARBs (e.g., losartan) dilate the efferent glomerular arteriole, lowering intraglomerular pressure and slowing diabetic nephropathy progression; check SCr and serum K+ 1–2 weeks after initiation.",
            "clincher": "HTN + Diabetes with albuminuria -> ACEI (enalapril) or ARB (losartan) first-line; monitor SCr & K+.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_htn_3", "course": "therapeutics", "topic": "Ethiopian STG: Hypertension in Pregnancy", "type": "Clinical Vignette",
            "stem": "A 29-year-old woman who is 14 weeks pregnant presents to an ANC clinic in Addis Ababa with chronic hypertension (BP 154/96 mmHg). She has been taking enalapril 10 mg daily. What is the most urgent clinical pharmacy intervention?",
            "options": [
                "Discontinue enalapril immediately due to fetal renal teratogenicity and switch to methyldopa, nifedipine ER, or labetalol",
                "Continue enalapril at half dose because she is already in the second trimester",
                "Switch enalapril to losartan 50 mg daily",
                "Add hydrochlorothiazide 25 mg daily to enalapril"
            ],
            "correct": 0,
            "explanation": "ACE inhibitors and ARBs are strictly contraindicated in pregnancy (cause oligohydramnios, fetal renal dysplasia, and skull hypoplasia). Methyldopa, extended-release nifedipine, and labetalol are the preferred safe alternatives in Ethiopian obstetric practice.",
            "clincher": "Pregnancy + HTN: STOP ACEI/ARB immediately -> switch to Methyldopa, Nifedipine ER, or Labetalol.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_htn_4", "course": "therapeutics", "topic": "Ethiopian STG: Hypertensive Emergency", "type": "Clinical Vignette",
            "stem": "A 61-year-old man arrives at the emergency ward with BP 218/126 mmHg, acute pulmonary edema, and headache. When initiating IV antihypertensive therapy for a hypertensive emergency (without aortic dissection), what is the safe initial BP reduction target in the first hour?",
            "options": [
                "Reduce mean arterial pressure (MAP) by no more than 20–25% in the first hour to avoid cerebral/renal hypoperfusion",
                "Normalize BP immediately to <120/80 mmHg within 15 minutes using sublingual nifedipine",
                "Lower diastolic BP to 60 mmHg within 30 minutes",
                "Withhold all antihypertensives until 24-hour urine catecholamines return"
            ],
            "correct": 0,
            "explanation": "Rapid precipitous drops in BP (e.g., with sublingual nifedipine) risk watershed stroke and myocardial/renal ischemia. Standard emergency targets reduce MAP by <=20–25% in the first hour, then gradually toward 160/100 mmHg over 2–6 hours.",
            "clincher": "Hypertensive emergency (non-dissection): lower MAP by <=20–25% in hour 1; never use sublingual nifedipine.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_hf_1", "course": "therapeutics", "topic": "Ethiopian STG: Heart Failure", "type": "Clinical Vignette",
            "stem": "A 64-year-old patient at TASH with NYHA Class III HFrEF (LVEF 30%) is clinically euvolemic on furosemide 40 mg daily and enalapril 10 mg BID. Which drug addition has proven mortality reduction in HFrEF?",
            "options": [
                "Evidence-based beta-blocker (carvedilol, metoprolol succinate, or bisoprolol) plus spironolactone (if K+ <5.0 and eGFR >30)",
                "Amlodipine 10 mg daily",
                "Digoxin monotherapy without neurohormonal blockade",
                "Verapamil 240 mg daily"
            ],
            "correct": 0,
            "explanation": "While loop diuretics relieve congestion, mortality reduction in HFrEF comes from neurohormonal blockade: ACEI/ARB/ARNI, evidence-based beta-blockers (carvedilol, bisoprolol, metoprolol succinate), MRAs (spironolactone), and SGLT2 inhibitors. Non-DHP CCBs like verapamil are contraindicated in HFrEF.",
            "clincher": "HFrEF mortality reducers: ACEI/ARNI + Carvedilol/Bisoprolol/Metoprolol-XL + Spironolactone + SGLT2i (avoid verapamil/diltiazem).",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_hf_2", "course": "therapeutics", "topic": "Ethiopian STG: Heart Failure", "type": "Clinical Vignette",
            "stem": "A 67-year-old man with chronic HFrEF and atrial fibrillation taking digoxin 0.25 mg daily and high-dose IV furosemide develops nausea, blurred yellow-green vision, and frequent PVCs. Labs show K+ 2.8 mEq/L and SCr 1.9 mg/dL. What precipitated his toxicity?",
            "options": [
                "Furosemide-induced hypokalemia and renal impairment increasing digoxin binding to Na+/K+-ATPase and reducing renal clearance",
                "Hyperkalemia displacing digoxin from albumin",
                "Hepatic CYP3A4 induction by furosemide",
                "Metabolic alkalosis neutralizing digoxin"
            ],
            "correct": 0,
            "explanation": "Digoxin is primarily renally excreted and competes with K+ at the Na+/K+-ATPase pump. Loop diuretic-induced hypokalemia and worsening renal function strongly precipitate digoxin toxicity; correct K+ (>4.0 mEq/L) and hold digoxin.",
            "clincher": "Loop diuretic -> hypokalemia -> heightened digoxin toxicity (competes with K+ at Na+/K+-ATPase).",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_hf_3", "course": "therapeutics", "topic": "Ethiopian STG: Heart Failure", "type": "Clinical Vignette",
            "stem": "A patient admitted with acute decompensated heart failure (ADHF) has bilateral crackles, JVP elevation, and 3+ pedal edema. After IV furosemide 40 mg, urine output is brisk. Which daily bedside parameter is the most reliable indicator of effective decongestion on the medical ward?",
            "options": [
                "Daily standing weight (targeting ~0.5–1.0 kg loss/day) alongside strict intake/output, renal function, and serum K+",
                "Daily serum BNP levels every 12 hours",
                "Repeat transthoracic echocardiogram every 48 hours",
                "Daily chest X-ray until clear"
            ],
            "correct": 0,
            "explanation": "Daily body weight measured at the same time each morning, strict I/O charting, and daily monitoring of SCr/BUN and electrolytes (K+, Mg2+) guide safe diuresis in Ethiopian hospital wards.",
            "clincher": "ADHF ward monitoring: daily morning weight + strict I/O + SCr & K+ electrolytes.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_dm_1", "course": "therapeutics", "topic": "Ethiopian STG: Diabetes Mellitus", "type": "Clinical Vignette",
            "stem": "A 46-year-old woman presents to an outpatient clinic in Addis Ababa with polyuria, polydipsia, and unintended weight loss. Which laboratory finding alone confirms a diagnosis of Diabetes Mellitus under Ethiopian STG criteria?",
            "options": [
                "Random plasma glucose >= 200 mg/dL (11.1 mmol/L) in a patient with classic hyperglycemic symptoms",
                "Single fasting plasma glucose of 112 mg/dL",
                "HbA1c of 5.9%",
                "Urine dipstick 1+ glucose without plasma glucose testing"
            ],
            "correct": 0,
            "explanation": "Ethiopian diagnostic criteria confirm diabetes with classic symptoms plus random plasma glucose >=200 mg/dL, OR fasting plasma glucose >=126 mg/dL, OR 2-hour OGTT >=200 mg/dL, OR HbA1c >=6.5%.",
            "clincher": "Diabetes diagnosis (Ethiopia STG): RPG >=200 mg/dL + classic symptoms, FPG >=126 mg/dL, 2h OGTT >=200 mg/dL, or HbA1c >=6.5%.",
            "source_title": "Ethiopian STG — Diabetes Mellitus",
            "source_url": "https://www.researchgate.net/publication/335065837_Diabetes_in_Ethiopia_A_systematic_review_of_prevalence_risk_factors_complications_and_cost"
        },
        {
            "id": "seed_eth_stg2_dm_2", "course": "therapeutics", "topic": "Ethiopian STG: Diabetes Mellitus", "type": "Clinical Vignette",
            "stem": "A 62-year-old man with Type 2 Diabetes taking metformin 1000 mg BID has routine labs showing serum creatinine rising to 2.7 mg/dL (eGFR 24 mL/min/1.73m2). What is the appropriate clinical pharmacy recommendation regarding metformin?",
            "options": [
                "Discontinue metformin because eGFR < 30 mL/min/1.73m2 carries a high risk of metformin-associated lactic acidosis (MALA)",
                "Double metformin to overcome reduced renal excretion",
                "Continue metformin 1000 mg BID unchanged because metformin is hepatically cleared",
                "Add glibenclamide 10 mg BID to protect renal function"
            ],
            "correct": 0,
            "explanation": "Metformin is excreted unchanged by the kidneys. It is contraindicated when eGFR falls below 30 mL/min/1.73m2 due to accumulation and risk of fatal lactic acidosis (MALA). Avoid glibenclamide in CKD as well due to severe prolonged hypoglycemia.",
            "clincher": "Metformin is contraindicated at eGFR <30 mL/min (MALA risk); avoid glibenclamide in CKD too.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_dm_3", "course": "therapeutics", "topic": "Ethiopian STG: DKA Management", "type": "Clinical Vignette",
            "stem": "A 22-year-old woman with Type 1 Diabetes is admitted with diabetic ketoacidosis (DKA): glucose 460 mg/dL, urine ketones 3+, Kussmaul breathing, and serum K+ 3.0 mEq/L. After starting IV 0.9% normal saline, what must be done BEFORE starting IV regular insulin?",
            "options": [
                "Hold insulin temporarily and aggressively replace IV potassium until serum K+ is >= 3.3–3.5 mEq/L",
                "Administer IV regular insulin bolus immediately and check K+ 6 hours later",
                "Give IV sodium bicarbonate 100 mEq stat",
                "Switch immediately to subcutaneous NPH insulin"
            ],
            "correct": 0,
            "explanation": "Insulin drives K+ intracellularly and can precipitate lethal hypokalemic arrhythmias if started when serum K+ is <3.3 mEq/L. Always rehydrate first and replete potassium before initiating regular insulin when K+ <3.3 mEq/L.",
            "clincher": "DKA rule: If K+ <3.3 mEq/L, HOLD insulin and replace K+ first to prevent fatal arrhythmias.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_cap_1", "course": "therapeutics", "topic": "Ethiopian STG: CAP & Stewardship", "type": "Clinical Vignette",
            "stem": "A previously healthy 32-year-old man presents to an outpatient clinic with productive cough, fever, and focal crackles. Vital signs: alert, RR 20/min, BP 122/78 mmHg, BUN normal (CURB-65 = 0). Per Ethiopian STG and antimicrobial stewardship, what is the preferred empiric antibiotic?",
            "options": [
                "Oral Amoxicillin 1 g TID (or 500 mg TID–1 g TID for 5–7 days) — avoiding unnecessary IV ceftriaxone",
                "Intravenous Ceftriaxone 1 g BID plus Vancomycin 1 g BID",
                "Intravenous Meropenem 1 g TID",
                "Oral Metronidazole 500 mg TID"
            ],
            "correct": 0,
            "explanation": "Ethiopian antimicrobial stewardship audits highlight widespread overuse of WATCH-group ceftriaxone in mild CAP. For healthy outpatients (CURB-65 0–1), oral ACCESS-group Amoxicillin (or Doxycycline/Azithromycin) is first-line.",
            "clincher": "Mild outpatient CAP (CURB-65 0–1) -> Oral Amoxicillin (ACCESS group); avoid over-prescribing IV ceftriaxone.",
            "source_title": "Ethiopian STG 4th Ed & CAP Stewardship Studies",
            "source_url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7920623/"
        },
        {
            "id": "seed_eth_stg2_cap_2", "course": "therapeutics", "topic": "Ethiopian STG: CAP (Inpatient)", "type": "Clinical Vignette",
            "stem": "A 68-year-old man with diabetes is admitted to a general medical ward with moderate-to-severe community-acquired pneumonia (CURB-65 = 3, SpO2 89% on room air). What is the standard inpatient empiric regimen in Ethiopian hospitals?",
            "options": [
                "IV Ceftriaxone 1–2 g daily PLUS Azithromycin 500 mg daily (or Clarithromycin/Doxycycline) for typical + atypical coverage",
                "Oral Amoxicillin 500 mg TID alone",
                "IV Gentamicin monotherapy",
                "Oral Ciprofloxacin 500 mg BID alone"
            ],
            "correct": 0,
            "explanation": "Hospitalized non-ICU CAP patients require beta-lactam coverage for S. pneumoniae/H. influenzae (IV ceftriaxone) combined with a macrolide (azithromycin) or doxycycline to cover atypical pathogens (Mycoplasma, Chlamydophila, Legionella).",
            "clincher": "Inpatient CAP (Ethiopian STG): IV Ceftriaxone + Azithromycin (typical + atypical coverage).",
            "source_title": "Ethiopian STG 4th Ed & Hospital CAP Audit",
            "source_url": "https://www.researchgate.net/publication/370008178_Appropriateness_of_antimicrobial_selection_for_treatment_of_pneumonia_in_selected_public_hospitals_of_Eastern_Ethiopia_A_cross-sectional_study"
        },
        {
            "id": "seed_eth_stg2_cap_3", "course": "therapeutics", "topic": "Ethiopian STG: Antimicrobial Stewardship", "type": "Clinical Vignette",
            "stem": "An inpatient treated with IV ceftriaxone + azithromycin for CAP has been afebrile for 48 hours, has stable vitals (HR 78, RR 18, SpO2 95% on room air), improving WBC, and is tolerating oral intake. What is the best clinical pharmacist stewardship intervention?",
            "options": [
                "Recommend early IV-to-oral antibiotic switch (e.g., oral amoxicillin/clavulanate or completion of oral azithromycin) to reduce line complications and hospital stay",
                "Continue IV ceftriaxone for a mandatory 14 days regardless of clinical stability",
                "Escalate to IV piperacillin-tazobactam until chest X-ray completely clears",
                "Add oral fluconazole prophylactically"
            ],
            "correct": 0,
            "explanation": "Once a hospitalized CAP patient achieves clinical stability (afebrile >=24–48h, normal vitals, functioning GI tract), early IV-to-oral switch reduces catheter infections, costs, and length of stay without compromising cure. Radiographic clearing lags behind clinical recovery by weeks.",
            "clincher": "Afebrile + stable vitals + tolerating PO -> switch IV to oral antibiotics (don't wait for CXR clearing).",
            "source_title": "Ethiopian Antimicrobial Stewardship Manual & STG 2021",
            "source_url": "https://www.scribd.com/document/793790391/Approved-AMS-PM-October-8-2024-1"
        },
        {
            "id": "seed_eth_stg2_asthma_1", "course": "therapeutics", "topic": "Ethiopian STG: Asthma", "type": "Clinical Vignette",
            "stem": "A 25-year-old university student in Addis Ababa uses her salbutamol MDI 4–5 times per week for wheezing and wakes up coughing twice a month. What is the most important change to her asthma regimen?",
            "options": [
                "Initiate a daily low-dose inhaled corticosteroid (ICS, e.g., beclomethasone or budesonide) controller rather than relying on SABA monotherapy",
                "Increase salbutamol to 2 puffs every 4 hours scheduled around the clock",
                "Start oral prednisolone 40 mg daily indefinitely",
                "Start oral theophylline monotherapy as first-line controller"
            ],
            "correct": 0,
            "explanation": "SABA-only therapy does not treat underlying airway inflammation and increases exacerbation and mortality risk. Initiating a low-dose ICS controller (or ICS-formoterol) reduces exacerbations and improves symptom control; counsel rinsing the mouth after ICS use to prevent oral candidiasis.",
            "clincher": "Persistent/frequent asthma symptoms (>2x/wk) -> start low-dose ICS controller (never SABA alone) + rinse mouth after ICS.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_asthma_2", "course": "therapeutics", "topic": "Ethiopian STG: Acute Severe Asthma", "type": "Clinical Vignette",
            "stem": "A 30-year-old man presents to the emergency room with acute severe asthma (unable to speak in full sentences, RR 30/min, SpO2 88%, diffuse wheezing). Alongside supplemental O2, what is the core emergency pharmacotherapy?",
            "options": [
                "Repeated nebulized Salbutamol + Ipratropium bromide PLUS systemic corticosteroid (oral prednisolone or IV hydrocortisone)",
                "IV Aminophylline bolus alone without bronchodilators or steroids",
                "Oral Montelukast 10 mg stat only",
                "Nebulized Beclomethasone without SABA"
            ],
            "correct": 0,
            "explanation": "Acute severe asthma requires O2 (target SpO2 93–95%), frequent nebulized SABA (salbutamol) + SAMA (ipratropium) for additive bronchodilation, and early systemic corticosteroids (prednisolone PO or hydrocortisone IV) to reverse airway inflammation; IV MgSO4 is reserved for life-threatening/refractory cases.",
            "clincher": "Acute severe asthma = O2 + nebulized Salbutamol & Ipratropium + early systemic steroid (prednisolone/hydrocortisone).",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        },
        {
            "id": "seed_eth_stg2_peds_1", "course": "therapeutics", "topic": "Ethiopian IMNCI: Pediatric Pneumonia", "type": "Clinical Vignette",
            "stem": "A 14-month-old child (weight 10 kg) is brought to an Ethiopian health center with cough and fast breathing (RR 52/min) plus lower chest wall indrawing, but NO general danger signs (drinking well, alert, no convulsions). Per Ethiopian IMNCI guidelines, what is the first-line treatment?",
            "options": [
                "High-dose oral Amoxicillin dispersible tablets (40 mg/kg/dose BID = 80 mg/kg/day) for 5 days with 2-day follow-up",
                "Immediate IV Ceftriaxone plus Vancomycin for 10 days",
                "Oral Cotrimoxazole for 3 days",
                "Cough suppressant syrup only without antibiotics"
            ],
            "correct": 0,
            "explanation": "Under Ethiopian IMNCI guidelines, children aged 2–59 months with fast breathing and/or chest indrawing (Pneumonia, yellow classification, no danger signs) are treated outpatient with high-dose oral Amoxicillin for 5 days and reassessed in 2 days.",
            "clincher": "Ethiopian IMNCI Childhood Pneumonia (fast breathing/chest indrawing, no danger signs) -> Oral Amoxicillin x 5 days.",
            "source_title": "IMNCI Guidelines for Ethiopia (FMOH, 2021/2022)",
            "source_url": "https://www.scribd.com/document/872141144/IMNCI-Participant-Manual-Approved-June-2022"
        },
        {
            "id": "seed_eth_stg2_peds_2", "course": "therapeutics", "topic": "Ethiopian IMNCI: Pediatric Diarrhea", "type": "Clinical Vignette",
            "stem": "A 2-year-old child presents to a health center in Addis Ababa with 2 days of acute watery diarrhea (no blood in stool, no fever, some dehydration). According to Ethiopian IMNCI guidelines, what is the cornerstone pharmacologic management?",
            "options": [
                "Low-osmolarity Oral Rehydration Solution (ORS) plus Zinc sulfate 20 mg daily for 10–14 days — WITHOUT routine antibiotics",
                "Oral Ciprofloxacin plus Metronidazole without zinc",
                "Loperamide syrup to immediately halt bowel movements",
                "IV Ceftriaxone and metoclopramide"
            ],
            "correct": 0,
            "explanation": "Most acute watery diarrhea in under-5 children is viral. Ethiopian IMNCI mandates low-osmolarity ORS (Plan B for some dehydration) plus Zinc supplementation (20 mg/day for >=6 months; 10 mg/day for <6 months) for 10–14 days; routine antibiotics and antimotility drugs (loperamide) are inappropriate.",
            "clincher": "Pediatric acute watery diarrhea (IMNCI): Low-osmolarity ORS + Zinc x 10–14 days (NO routine antibiotics or loperamide).",
            "source_title": "IMNCI Guidelines for Ethiopia & Addis Ababa Diarrhea Audit",
            "source_url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7213891/"
        },
        {
            "id": "seed_eth_stg2_peds_3", "course": "therapeutics", "topic": "Ethiopian IMNCI: Pediatric Dysentery", "type": "Clinical Vignette",
            "stem": "A 3-year-old child presents with fever, abdominal cramps, and visibly bloody mucoid stools (dysentery) for 2 days. Unlike watery diarrhea, when is an oral antibiotic indicated under Ethiopian IMNCI diarrhea protocols?",
            "options": [
                "Bloody diarrhea (suspected Shigella dysentery) — treat with oral Ciprofloxacin (or Azithromycin) alongside ORS and Zinc",
                "Any child with >3 watery stools per day",
                "All children with mucous non-bloody stools",
                "Antibiotics are never indicated in pediatric diarrhea"
            ],
            "correct": 0,
            "explanation": "In Ethiopian IMNCI protocols, antibiotics are reserved for bloody diarrhea (dysentery, primarily Shigella) or suspected cholera; ciprofloxacin (first-line for dysentery) is given alongside ORS and zinc.",
            "clincher": "IMNCI diarrhea antibiotics ONLY for bloody diarrhea (dysentery -> ciprofloxacin) or cholera, alongside ORS + Zinc.",
            "source_title": "IMNCI Guidelines for Ethiopia & Addis Ababa Diarrhea Audit",
            "source_url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7213891/"
        },
        {
            "id": "seed_eth_stg2_peds_4", "course": "therapeutics", "topic": "Ethiopian STG: Neonatal Sepsis", "type": "Clinical Vignette",
            "stem": "A 6-day-old neonate admitted to a pediatric ward at TASH has poor feeding, lethargy, temperature 38.4°C, and respiratory distress (suspected neonatal sepsis). What is the standard first-line empiric IV antibiotic regimen per Ethiopian pediatric guidelines?",
            "options": [
                "IV Ampicillin PLUS IV Gentamicin",
                "IV Ceftriaxone monotherapy (high risk of kernicterus)",
                "Oral Amoxicillin plus oral Azithromycin",
                "IV Ciprofloxacin monotherapy"
            ],
            "correct": 0,
            "explanation": "IV Ampicillin + IV Gentamicin is the first-line empiric regimen for neonatal sepsis (covering Group B Streptococcus, Listeria monocytogenes, and Gram-negative bacilli). Ceftriaxone is avoided in neonates due to bilirubin displacement (kernicterus) and calcium-ceftriaxone precipitation.",
            "clincher": "Neonatal sepsis 1st-line = IV Ampicillin + IV Gentamicin (avoid ceftriaxone in neonates -> kernicterus risk).",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        }
    ],
    "pharmacology": [
        {
            "id": "seed_eth_stg2_pharm_1", "course": "pharmacology", "topic": "Respiratory Pharmacology — Beta-Blockers", "type": "Clinical Vignette",
            "stem": "A 48-year-old man with moderate persistent asthma and migraine is prescribed propranolol 40 mg BID for migraine prophylaxis and develops severe acute bronchospasm. Why did propranolol trigger this reaction?",
            "options": [
                "Non-selective blockade of bronchial beta-2 adrenergic receptors prevents smooth muscle relaxation and precipitates bronchoconstriction",
                "Selective stimulation of muscarinic M3 receptors in the bronchi",
                "Inhibition of leukotriene degradation in mast cells",
                "Direct histamine release from basophils via IgE cross-linking"
            ],
            "correct": 0,
            "explanation": "Propranolol is a non-selective beta-1/beta-2 antagonist. Blocking bronchial beta-2 receptors opposes sympathetic bronchodilation and can trigger life-threatening bronchospasm in asthmatic patients (avoid non-selective beta-blockers in asthma).",
            "clincher": "Non-selective beta-blockers (propranolol, nadolol, timolol) block bronchial beta-2 receptors -> avoid in asthma.",
            "source_title": "Ethiopian STG for General Hospitals (4th Ed, 2021)",
            "source_url": "https://kms.sphmmc.edu.et/tesfatsion/Obgyn/STG-Final-4th-edtion-2021-3.pdf"
        }
    ]
}


def main():
    total_added = 0
    grand_total = 0
    for course_id in ("pharmacology", "therapeutics", "ipp", "analysis", "law_ethics"):
        json_path = DATA_DIR / f"{course_id}.json"
        js_path = DATA_DIR / f"{course_id}.js"
        existing = json.loads(json_path.read_text(encoding="utf-8")) if json_path.exists() else []
        new_items = STG_PART2_SEEDS.get(course_id, [])

        if new_items:
            existing_ids = {q.get("id") for q in existing}
            existing_stems = {" ".join(q.get("stem", "").lower().split())[:130] for q in existing}
            to_prepend = []
            for item in new_items:
                key = " ".join(item["stem"].lower().split())[:130]
                if item["id"] not in existing_ids and key not in existing_stems:
                    to_prepend.append(item)
            merged = to_prepend + existing
            payload = json.dumps(merged, ensure_ascii=False)
            json_path.write_text(payload, encoding="utf-8")
            js_path.write_text(
                f"window.REVISERX_SHARDS = window.REVISERX_SHARDS || {{}};\n"
                f"window.REVISERX_SHARDS[{json.dumps(course_id)}] = {payload};\n",
                encoding="utf-8",
            )
            total_added += len(to_prepend)
            grand_total += len(merged)
            print(f"  {course_id}: +{len(to_prepend)} STG Part-2 cases -> {len(merged):,} total")
        else:
            grand_total += len(existing)
            print(f"  {course_id}: {len(existing):,} total (unchanged)")

    print(f"\nDONE: Added {total_added} new Ethiopian STG 4th Ed cases. Grand total: {grand_total:,} questions.")


if __name__ == "__main__":
    main()
