#!/usr/bin/env python3
"""
ReviseRx — Ethiopian STG (4th Ed / FMOH), Syndromic STI/STD & EFDA (Proclamation 1112/2019 + ES 7084:2024)
High-Yield Seed Case Injector.

Prepends 30 verified Ethiopian clinical pharmacy & regulatory cases across the 5 AAU courses
into both data/<course>.json and offline-ready data/<course>.js without removing existing questions.
"""
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

ETHIOPIAN_SEEDS = {
    "therapeutics": [
        {
            "id": "seed_eth_ther_1", "course": "therapeutics", "topic": "Ethiopian STG: Malaria", "type": "Clinical Vignette",
            "stem": "A 26-year-old woman who is 9 weeks pregnant presents to a health center in Hawassa with fever, chills, and headache. Microscopy confirms uncomplicated Plasmodium falciparum malaria. According to the Ethiopian National Malaria Guidelines (FMOH, 2022), what is the recommended first-line treatment?",
            "options": [
                "Artemether-lumefantrine (AL) orally for 3 days",
                "Oral quinine plus clindamycin for 7 days",
                "Chloroquine orally for 3 days plus primaquine for 14 days",
                "Intravenous artesunate followed by oral doxycycline"
            ],
            "correct": 0,
            "explanation": "Per the revised Ethiopian National Malaria Guidelines (August 2022), Artemether-lumefantrine (AL) is the first-line treatment for uncomplicated P. falciparum malaria, including pregnant women in their first trimester.",
            "clincher": "Ethiopia 2022 Malaria Guideline: Artemether-lumefantrine (AL) is first-line for uncomplicated P. falciparum — including 1st trimester pregnancy.",
            "source_title": "Ethiopia National Malaria Guidelines (FMOH, 2022)",
            "source_url": "https://www.scribd.com/document/820319267/Final-NATIONAL-MALARIA-GUIDELINE-August-12-2022"
        },
        {
            "id": "seed_eth_ther_2", "course": "therapeutics", "topic": "Ethiopian STG: Malaria", "type": "Clinical Vignette",
            "stem": "A 3-year-old child weighing 13 kg is brought to a rural Ethiopian health post with high fever, prostration, and repeated convulsions. Rapid diagnostic test (RDT) is positive for P. falciparum, and the nearest hospital is 2 hours away. What is the recommended pre-referral intervention at the health post?",
            "options": [
                "Oral artemether-lumefantrine crushed with water before referral",
                "Single-dose rectal artesunate suppository followed by immediate hospital referral",
                "Oral chloroquine syrup and observation for 24 hours",
                "Intramuscular quinine loading dose at the health post"
            ],
            "correct": 1,
            "explanation": "At a health post, children under 6 years with severe malaria must receive pre-referral rectal artesunate and immediate referral to a hospital for parenteral IV artesunate.",
            "clincher": "Severe malaria in children <6 yrs at a health post -> pre-referral rectal artesunate + urgent hospital referral.",
            "source_title": "Ethiopia National Malaria Guidelines (FMOH, 2022)",
            "source_url": "https://www.scribd.com/document/820319267/Final-NATIONAL-MALARIA-GUIDELINE-August-12-2022"
        },
        {
            "id": "seed_eth_ther_3", "course": "therapeutics", "topic": "Ethiopian STG: Malaria", "type": "Clinical Vignette",
            "stem": "A 31-year-old male from Adama presents with cyclical fever and rigors. Blood film confirms Plasmodium vivax monoinfection. What is the recommended Ethiopian guideline regimen for both blood-stage clearance and radical cure?",
            "options": [
                "Chloroquine for 3 days plus Primaquine for 14 days",
                "Artemether-lumefantrine alone for 3 days",
                "Intravenous artesunate for 24 hours only",
                "Mefloquine single dose plus doxycycline for 7 days"
            ],
            "correct": 0,
            "explanation": "Chloroquine clears the asexual blood stages of P. vivax in Ethiopia, while a 14-day course of primaquine eliminates dormant hepatic hypnozoites to achieve radical cure and prevent relapse.",
            "clincher": "P. vivax in Ethiopia = Chloroquine (blood stages) + Primaquine (radical cure of liver hypnozoites).",
            "source_title": "Ethiopia National Malaria Guidelines (FMOH, 2022)",
            "source_url": "https://www.scribd.com/document/820319267/Final-NATIONAL-MALARIA-GUIDELINE-August-12-2022"
        },
        {
            "id": "seed_eth_ther_4", "course": "therapeutics", "topic": "Ethiopian STG: Syndromic STI/STD", "type": "Clinical Vignette",
            "stem": "A 24-year-old man presents to an Addis Ababa clinic with purulent urethral discharge and dysuria for 4 days. Under the Ethiopian National Syndromic Management of STIs guideline, what is the preferred first-line regimen?",
            "options": [
                "Ceftriaxone 250 mg IM stat plus Azithromycin 1 g PO stat",
                "Ciprofloxacin 500 mg PO stat alone",
                "Metronidazole 2 g PO stat plus Clotrimazole cream",
                "Benzathine penicillin 2.4 million units IM stat"
            ],
            "correct": 0,
            "explanation": "Ethiopian STI guidelines recommend Ceftriaxone 250 mg IM stat (covering Neisseria gonorrhoeae) plus Azithromycin 1 g PO stat (covering Chlamydia trachomatis) as preferred first-line therapy for urethral discharge syndrome.",
            "clincher": "Ethiopian STI Urethral Discharge (1st line): Ceftriaxone 250 mg IM stat + Azithromycin 1 g PO stat.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        },
        {
            "id": "seed_eth_ther_5", "course": "therapeutics", "topic": "Ethiopian STG: Syndromic STI/STD", "type": "Clinical Vignette",
            "stem": "A 29-year-old male returns 10 days after completing first-line urethral discharge therapy with persistent mucoid urethral discharge. He reports full adherence and no sexual re-exposure. According to Ethiopian STI guidelines, what is the recommended next regimen?",
            "options": [
                "Metronidazole 2 g PO stat (or Tinidazole 1 g daily for 3 days) with alcohol avoidance counseling",
                "Repeat Ceftriaxone 250 mg IM stat only",
                "Acyclovir 400 mg PO TID for 10 days",
                "Benzathine penicillin 2.4 MU IM weekly for 3 weeks"
            ],
            "correct": 0,
            "explanation": "For persistent or recurrent urethral discharge in a compliant patient without re-exposure, Ethiopian guidelines target Trichomonas vaginalis using Metronidazole 2 g PO stat (or Tinidazole 1 g daily x 3 days, advising strict alcohol avoidance), plus Azithromycin 1 g stat if not used initially.",
            "clincher": "Persistent urethral discharge (compliant, no re-exposure) -> Metronidazole 2 g PO stat (avoid alcohol) for T. vaginalis.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        },
        {
            "id": "seed_eth_ther_6", "course": "therapeutics", "topic": "Ethiopian STG: Syndromic STI/STD", "type": "Clinical Vignette",
            "stem": "A 23-year-old woman presents with malodorous, frothy vaginal discharge and a positive STI risk assessment. Under the Ethiopian Syndromic STI guideline, what is the preferred empiric pharmacologic regimen?",
            "options": [
                "Ceftriaxone 250 mg IM stat + Azithromycin 1 g PO stat + Metronidazole 500 mg PO BID for 7 days",
                "Clotrimazole 200 mg vaginal pessary for 3 nights alone",
                "Doxycycline 100 mg PO BID for 7 days alone",
                "Acyclovir 400 mg PO TID for 7 days + Ceftriaxone 250 mg IM stat"
            ],
            "correct": 0,
            "explanation": "When STI risk assessment is positive in vaginal discharge syndrome, Ethiopian guidelines treat cervicitis (N. gonorrhoeae + C. trachomatis) and vaginitis (T. vaginalis / BV) with Ceftriaxone 250 mg IM stat + Azithromycin 1 g PO stat + Metronidazole 500 mg BID x 7 days (adding Clotrimazole 200 mg pessary x 3 nights if white curd-like discharge is present).",
            "clincher": "Vaginal discharge + positive risk assessment -> Ceftriaxone 250 mg IM + Azithromycin 1 g + Metronidazole 500 mg BID x 7d.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        },
        {
            "id": "seed_eth_ther_7", "course": "therapeutics", "topic": "Ethiopian STG: Syndromic STI/STD", "type": "Clinical Vignette",
            "stem": "A 27-year-old woman with lower abdominal pain, cervical motion tenderness, and fever is managed as an outpatient for Pelvic Inflammatory Disease (PID) per Ethiopian STG. After initiating Ceftriaxone 250 mg IM stat + Azithromycin 1 g PO stat (or Doxycycline 100 mg BID x 14d) + Metronidazole 500 mg BID x 14 days, when should she be admitted for inpatient IV therapy if symptoms fail to improve?",
            "options": [
                "Within 72 hours of starting outpatient therapy",
                "After completing the full 14-day oral course",
                "Only after 7 days of persistent fever",
                "Immediate admission is never required for PID"
            ],
            "correct": 0,
            "explanation": "Ethiopian STG recommends reassessing outpatient PID patients and admitting for inpatient parenteral therapy if there is no clinical improvement within 72 hours.",
            "clincher": "Outpatient PID (Ceftriaxone + Doxycycline/Azithromycin + Metronidazole 14d): admit if no improvement within 72 hours.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        },
        {
            "id": "seed_eth_ther_8", "course": "therapeutics", "topic": "Ethiopian STG: TB & HIV", "type": "Clinical Vignette",
            "stem": "A 34-year-old newly diagnosed adult with drug-susceptible pulmonary tuberculosis (AFB smear positive, GeneXpert RIF-sensitive) is initiated on anti-TB therapy at Tikur Anbessa Specialized Hospital (TASH). What is the standard Ethiopian FMOH 6-month regimen?",
            "options": [
                "2RHZE / 4RH (2 months intensive Rifampicin, Isoniazid, Pyrazinamide, Ethambutol; 4 months continuation Rifampicin, Isoniazid)",
                "3RHZES / 5RHE",
                "2RHZ / 6HE",
                "4RHZE / 2RH"
            ],
            "correct": 0,
            "explanation": "Under Ethiopia's National Consolidated TB Guidelines, new drug-susceptible TB (DS-TB) patients receive a 6-month daily regimen of 2RHZE (intensive phase) followed by 4RH (continuation phase).",
            "clincher": "Ethiopian DS-TB standard regimen = 2RHZE / 4RH (daily for 6 months).",
            "source_title": "Ethiopian FMOH Consolidated TB/Leprosy Guidelines",
            "source_url": "https://swerhb.gov.et/fileadmin/user_upload/V5_Consol_Guidnes_for_Mgt_of_TB_Leprosy_other_lung_diseases_07_June.pdf"
        },
        {
            "id": "seed_eth_ther_9", "course": "therapeutics", "topic": "Ethiopian STG: TB & HIV", "type": "Clinical Vignette",
            "stem": "A 30-year-old adult newly diagnosed with HIV at an Ethiopian ART clinic has normal renal function (CrCl 98 mL/min) and no active TB. What is the preferred first-line antiretroviral therapy (ART) regimen under Ethiopia's National Consolidated Guidelines?",
            "options": [
                "TDF + 3TC + DTG (Tenofovir DF + Lamivudine + Dolutegravir)",
                "AZT + 3TC + NVP (Zidovudine + Lamivudine + Nevirapine)",
                "ABC + 3TC + LPV/r",
                "TDF + FTC + ATV/r"
            ],
            "correct": 0,
            "explanation": "TDF + 3TC + DTG (TLD fixed-dose combination once daily) is the preferred first-line ART regimen for adults and adolescents in Ethiopia due to high barrier to resistance, potent viral suppression, and favorable tolerability.",
            "clincher": "Ethiopia preferred 1st-line adult ART = TDF + 3TC + DTG (TLD).",
            "source_title": "Ethiopian FMOH Consolidated TB & HIV Guidelines",
            "source_url": "https://swerhb.gov.et/fileadmin/user_upload/V5_Consol_Guidnes_for_Mgt_of_TB_Leprosy_other_lung_diseases_07_June.pdf"
        },
        {
            "id": "seed_eth_ther_10", "course": "therapeutics", "topic": "Ethiopian STG: Syndromic STI/STD", "type": "Clinical Vignette",
            "stem": "A 28-year-old patient with a documented severe penicillin allergy (anaphylaxis) presents with a painless indurated genital ulcer consistent with primary syphilis. Under Ethiopian STI guidelines, which oral alternative replaces Benzathine penicillin 2.4 MU IM stat?",
            "options": [
                "Doxycycline 100 mg PO BID for 14 days",
                "Ciprofloxacin 500 mg PO BID for 3 days",
                "Metronidazole 500 mg PO BID for 7 days",
                "Amoxicillin 500 mg PO TID for 7 days"
            ],
            "correct": 0,
            "explanation": "In non-pregnant patients with penicillin allergy, Ethiopian STG specifies Doxycycline 100 mg PO twice daily for 14 days as the alternative to Benzathine penicillin 2.4 MU IM stat (plus Acyclovir 400 mg TID x 10d if herpetic vesicles/ulcers are suspected).",
            "clincher": "Syphilis in penicillin-allergic non-pregnant adult (Ethiopian STG) -> Doxycycline 100 mg PO BID x 14 days.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        }
    ],
    "law_ethics": [
        {
            "id": "seed_eth_law_1", "course": "law_ethics", "topic": "EFDA ES 7084:2024 — NPS Prescriptions", "type": "Regulatory Law",
            "stem": "Under Ethiopian Standard ES 7084:2024 and EFDA controlled-substance dispensing rules, which prescription paper colors are legally mandated for narcotic drugs versus psychotropic substances?",
            "options": [
                "Red prescription paper for narcotic drugs; Blue prescription paper for psychotropic substances",
                "Blue prescription paper for narcotic drugs; Green prescription paper for psychotropic substances",
                "Yellow prescription paper for both narcotics and psychotropics",
                "White standard prescription paper stamped twice by the hospital director"
            ],
            "correct": 0,
            "explanation": "ES 7084:2024 Clause 5.1.1.7 explicitly mandates red special prescription paper for narcotic drugs and blue special prescription paper for psychotropic substances.",
            "clincher": "EFDA / ES 7084:2024: Red paper = Narcotic drugs; Blue paper = Psychotropic substances.",
            "source_title": "Ethiopian Standard ES 7084:2024 (Pharmacy Requirements)",
            "source_url": "https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf"
        },
        {
            "id": "seed_eth_law_2", "course": "law_ethics", "topic": "EFDA ES 7084:2024 — Prescription Validity", "type": "Regulatory Law",
            "stem": "A patient brings a blue psychotropic prescription for diazepam dated 18 days ago, alongside a regular prescription for amlodipine dated 25 days ago, to a community pharmacy in Addis Ababa. Under Ethiopian Standard ES 7084:2024, how should the pharmacist proceed?",
            "options": [
                "Dispense the amlodipine (valid up to 30 days) but refuse the expired diazepam prescription (valid only 15 days)",
                "Dispense both prescriptions because all Ethiopian prescriptions remain valid for 30 days",
                "Refuse both prescriptions because prescriptions expire after 14 days",
                "Dispense both after calling EFDA for verbal clearance"
            ],
            "correct": 0,
            "explanation": "Per ES 7084:2024 Clause 5.1.1.9, regular prescription paper is valid for 30 days from the date prescribed, whereas narcotic and psychotropic prescriptions are valid for only 15 days.",
            "clincher": "Prescription validity in Ethiopia (ES 7084:2024): 30 days regular; 15 days narcotics/psychotropics.",
            "source_title": "Ethiopian Standard ES 7084:2024 (Pharmacy Requirements)",
            "source_url": "https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf"
        },
        {
            "id": "seed_eth_law_3", "course": "law_ethics", "topic": "EFDA ES 7084:2024 — NPS Limits", "type": "Professional Dilemma",
            "stem": "A prescriber writes both morphine sulfate 10 mg tablets and pethidine 50 mg injection on a single red narcotic prescription paper for an oncology patient. Under Ethiopian Standard ES 7084:2024, what is the legal rule?",
            "options": [
                "It is prohibited to prescribe more than one narcotic drug or psychotropic substance on a single prescription paper",
                "Up to two narcotics may be written on one red paper if both are for palliative care",
                "The pharmacist may dispense both as long as the total supply is under 7 days",
                "Multiple narcotics are allowed if the prescriber signs next to each drug"
            ],
            "correct": 0,
            "explanation": "ES 7084:2024 Clause 5.1.1.8 explicitly prohibits prescribing more than one narcotic drug or psychotropic substance on a single special prescription paper.",
            "clincher": "ES 7084:2024: Strictly ONE narcotic or psychotropic substance per special prescription paper.",
            "source_title": "Ethiopian Standard ES 7084:2024 (Pharmacy Requirements)",
            "source_url": "https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf"
        },
        {
            "id": "seed_eth_law_4", "course": "law_ethics", "topic": "EFDA ES 7084:2024 — Minor Dispensing", "type": "Professional Dilemma",
            "stem": "A 16-year-old adolescent with epilepsy arrives alone at a community pharmacy with a valid blue prescription for phenobarbital. According to Ethiopian Standard ES 7084:2024, what must the dispensing pharmacist do?",
            "options": [
                "Do not dispense directly to the patient under 18 years; dispense only to their parent or caregiver",
                "Dispense a 3-day emergency supply directly to the 16-year-old",
                "Dispense the full quantity directly because the patient is over 15 years old",
                "Confiscate the prescription and cancel it permanently"
            ],
            "correct": 0,
            "explanation": "ES 7084:2024 Clause 5.1.2.17 mandates that pharmacy professionals shall not dispense narcotic drugs or psychotropic substances directly to patients below 18 years of age, but instead to their caregivers.",
            "clincher": "ES 7084:2024: Never dispense narcotics/psychotropics directly to patients <18 years — dispense to caregivers.",
            "source_title": "Ethiopian Standard ES 7084:2024 (Pharmacy Requirements)",
            "source_url": "https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf"
        },
        {
            "id": "seed_eth_law_5", "course": "law_ethics", "topic": "EFDA Proclamation 1112/2019 — Registration", "type": "Regulatory Law",
            "stem": "Under Ethiopia's Food and Medicine Administration Proclamation No. 1112/2019, how often must a medicine's marketing authorization (registration) be renewed with EFDA?",
            "options": [
                "Every 5 years (with annual retention fees)",
                "Every 1 year",
                "Every 2 years",
                "Every 10 years"
            ],
            "correct": 0,
            "explanation": "Proclamation No. 1112/2019 requires medicines to obtain marketing authorization based on quality, safety, and efficacy, renewed every 5 years with annual retention fees.",
            "clincher": "EFDA Proclamation 1112/2019: Medicine registration is renewed every 5 years (with annual retention fees).",
            "source_title": "Food and Medicine Administration Proclamation No. 1112/2019",
            "source_url": "https://ethiodata.et/food-and-medicine-administration-proclamation-no-1112-2019/"
        },
        {
            "id": "seed_eth_law_6", "course": "law_ethics", "topic": "EFDA Proclamation 1112/2019 — Labeling", "type": "Regulatory Law",
            "stem": "A foreign manufacturer applies to register an essential antibiotic included in Ethiopia's National Essential Medicine List. Under Proclamation No. 1112/2019, what language requirement applies to the Patient Information Leaflet (insert)?",
            "options": [
                "It must be provided in at least Amharic and English",
                "English alone is legally sufficient for all essential medicines",
                "French and English are mandatory for imported medicines",
                "No leaflet is required if the outer carton has a barcode"
            ],
            "correct": 0,
            "explanation": "Proclamation No. 1112/2019 requires that patient information leaflets for medicines on Ethiopia's National Essential Medicine List (or widely circulated in the market) be written in at least Amharic and English, alongside barcode and retail price in Ethiopian currency.",
            "clincher": "EFDA Proclamation 1112/2019: Essential medicine leaflets must be in at least Amharic AND English.",
            "source_title": "EFDA Guideline & Proclamation No. 1112/2019",
            "source_url": "https://www.eris.efda.gov.et/assets/pdf/Guideline-for-Registration-of-Low-risk-Medicines.pdf"
        },
        {
            "id": "seed_eth_law_7", "course": "law_ethics", "topic": "EFDA Proclamation 1112/2019 — NPS Import", "type": "Regulatory Law",
            "stem": "A licensed Ethiopian pharmaceutical importer receives a special EFDA permit to import a consignment of morphine sulfate. Under Proclamation No. 1112/2019, how long is the special import permit valid, and which transport methods are strictly prohibited?",
            "options": [
                "Valid for 90 days; prohibited to import via post office or by ship",
                "Valid for 30 days; prohibited to import by air cargo",
                "Valid for 180 days; permitted via sea freight with customs escort",
                "Valid for 1 year; permitted via registered postal courier"
            ],
            "correct": 0,
            "explanation": "Under Proclamation No. 1112/2019, special import/export permits for narcotic and psychotropic substances are valid for 90 days for specific consignments and may NOT be imported through the post office or by ship.",
            "clincher": "EFDA NPS import permit = valid 90 days; strictly prohibited via post office or by ship.",
            "source_title": "Food and Medicine Administration Proclamation No. 1112/2019",
            "source_url": "https://ethiodata.et/food-and-medicine-administration-proclamation-no-1112-2019/"
        },
        {
            "id": "seed_eth_law_8", "course": "law_ethics", "topic": "EFDA Proclamation 1112/2019 — Clinical Trials", "type": "Regulatory Law",
            "stem": "Which of the following populations is explicitly prohibited from being enrolled as subjects in clinical trials under Ethiopia's Proclamation No. 1112/2019?",
            "options": [
                "Prisoners, minors, pregnant or nursing women, and mentally ill persons",
                "Healthy adult volunteers aged 18–45 who give written informed consent",
                "Outpatient adults over 18 with chronic hypertension who consent in writing",
                "Healthcare workers over 21 years old"
            ],
            "correct": 0,
            "explanation": "Proclamation No. 1112/2019 mandates EFDA authorization, ethics committee review, and written consent from adults over 18, while prohibiting trials on pregnant/nursing women, prisoners, minors, and mentally ill persons.",
            "clincher": "Proclamation 1112/2019: Clinical trials require EFDA + ethics approval + written consent (>18 yrs); vulnerable groups protected.",
            "source_title": "Food and Medicine Administration Proclamation No. 1112/2019",
            "source_url": "https://ethiodata.et/food-and-medicine-administration-proclamation-no-1112-2019/"
        },
        {
            "id": "seed_eth_law_9", "course": "law_ethics", "topic": "EFDA ES 7084:2024 — Ethics & Prescriber Consult", "type": "Professional Dilemma",
            "stem": "While reviewing a prescription for an elderly patient, a community pharmacist notices an unusually high dose of digoxin that appears to be a prescribing error. Per Ethiopian Standard ES 7084:2024, how must the pharmacist handle communication?",
            "options": [
                "Consult the prescriber privately to clarify the suspected error without arousing fear or doubt in the patient",
                "Inform the patient immediately that the doctor made a dangerous mistake and send them back",
                "Halve the dose unilaterally and dispense without contacting the prescriber",
                "Dispense as written because the prescriber bears sole legal responsibility"
            ],
            "correct": 0,
            "explanation": "ES 7084:2024 Clause 5.1.2.7 requires pharmacy professionals to consult the prescriber whenever there is doubt or suspicion of error, while doing so professionally without arousing doubts or fears in the patient.",
            "clincher": "ES 7084:2024: Contact prescriber to resolve suspected errors without undermining patient trust or causing alarm.",
            "source_title": "Ethiopian Standard ES 7084:2024 (Pharmacy Requirements)",
            "source_url": "https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf"
        },
        {
            "id": "seed_eth_law_10", "course": "law_ethics", "topic": "EFDA Proclamation 1112/2019 — Legal History", "type": "Regulatory Law",
            "stem": "Ethiopia's Food and Medicine Administration Proclamation No. 1112/2019 established the modern EFDA regulatory framework by repealing which earlier proclamation?",
            "options": [
                "Proclamation No. 661/2009 (Food, Medicine and Health Care Administration and Control Proclamation)",
                "Proclamation No. 176/1999 (DACA Proclamation)",
                "Proclamation No. 200/2000",
                "Proclamation No. 916/2015"
            ],
            "correct": 0,
            "explanation": "Proclamation No. 1112/2019 repealed Proclamation No. 661/2009 (FMHACA) and established EFDA to regulate food, medicines, medical devices, cosmetics, and tobacco products.",
            "clincher": "Proclamation No. 1112/2019 (EFDA) repealed Proclamation No. 661/2009 (FMHACA).",
            "source_title": "Food and Medicine Administration Proclamation No. 1112/2019",
            "source_url": "https://ethiodata.et/food-and-medicine-administration-proclamation-no-1112-2019/"
        }
    ],
    "pharmacology": [
        {
            "id": "seed_eth_pharm_1", "course": "pharmacology", "topic": "Ethiopian TB/HIV Drug Interactions", "type": "Clinical Vignette",
            "stem": "An HIV-positive adult maintained on TDF + 3TC + Dolutegravir (DTG 50 mg once daily) is diagnosed with pulmonary tuberculosis and started on 2RHZE/4RH. How must Dolutegravir dosing be adjusted during rifampicin co-administration?",
            "options": [
                "Increase Dolutegravir to 50 mg twice daily (BID) while on rifampicin",
                "Reduce Dolutegravir to 25 mg once daily",
                "Stop Dolutegravir completely and leave the patient on TDF + 3TC alone",
                "No adjustment is required because DTG is exclusively renally cleared"
            ],
            "correct": 0,
            "explanation": "Rifampicin potently induces UGT1A1 and CYP3A4, cutting Dolutegravir trough concentrations by over 50%. Guidelines require doubling DTG to 50 mg BID throughout rifampicin therapy (and for 2 weeks after stopping rifampicin).",
            "clincher": "Rifampicin + Dolutegravir (TLD) -> double DTG to 50 mg BID to overcome UGT1A1/CYP3A4 induction.",
            "source_title": "Ethiopian FMOH Consolidated TB & HIV Guidelines",
            "source_url": "https://swerhb.gov.et/fileadmin/user_upload/V5_Consol_Guidnes_for_Mgt_of_TB_Leprosy_other_lung_diseases_07_June.pdf"
        },
        {
            "id": "seed_eth_pharm_2", "course": "pharmacology", "topic": "Antimalarial Pharmacology", "type": "Clinical Vignette",
            "stem": "A pharmacist counsels a patient starting Artemether-lumefantrine (AL) for uncomplicated P. falciparum malaria. Why should the patient take each dose with a fatty meal or milk?",
            "options": [
                "Dietary fat dramatically increases the oral absorption and bioavailability of lipophilic lumefantrine",
                "Milk prevents artemether-induced metabolic acidosis",
                "Fat chelates free iron to prevent hemolysis",
                "Lumefantrine is inactivated by gastric acid unless buffered by milk"
            ],
            "correct": 0,
            "explanation": "Lumefantrine is highly lipophilic with poor fasting bioavailability; co-administration with a fatty meal or milk increases lumefantrine absorption up to 16-fold, preventing recrudescence and resistance.",
            "clincher": "Always counsel patients to take Artemether-lumefantrine (Coartem) with food or milk to maximize lumefantrine absorption.",
            "source_title": "Ethiopia National Malaria Guidelines (FMOH, 2022)",
            "source_url": "https://www.scribd.com/document/820319267/Final-NATIONAL-MALARIA-GUIDELINE-August-12-2022"
        },
        {
            "id": "seed_eth_pharm_3", "course": "pharmacology", "topic": "Anti-TB Adverse Effects", "type": "Clinical Vignette",
            "stem": "A patient on the intensive phase of 2RHZE anti-TB therapy at an Addis Ababa health center develops tingling, numbness, and burning pain in both feet. Which drug is the most likely culprit and what is the appropriate preventive/therapeutic agent?",
            "options": [
                "Isoniazid; administer Pyridoxine (Vitamin B6)",
                "Ethambutol; administer Vitamin B12",
                "Pyrazinamide; administer Allopurinol",
                "Rifampicin; administer Folic acid"
            ],
            "correct": 0,
            "explanation": "Isoniazid interferes with pyridoxal-5-phosphate (Vitamin B6) metabolism, causing peripheral neuropathy (especially in HIV, diabetes, pregnancy, or malnutrition). Pyridoxine supplementation prevents and treats INH-induced neuropathy.",
            "clincher": "INH -> peripheral neuropathy (treat/prevent with Vitamin B6); Ethambutol -> optic neuritis; Pyrazinamide -> hyperuricemia/gout.",
            "source_title": "Ethiopian FMOH Consolidated TB/Leprosy Guidelines",
            "source_url": "https://swerhb.gov.et/fileadmin/user_upload/V5_Consol_Guidnes_for_Mgt_of_TB_Leprosy_other_lung_diseases_07_June.pdf"
        },
        {
            "id": "seed_eth_pharm_4", "course": "pharmacology", "topic": "STI Pharmacology — Disulfiram Reaction", "type": "Clinical Vignette",
            "stem": "A patient prescribed Metronidazole 2 g PO stat for persistent urethral discharge asks why the pharmacist strongly warned against drinking tella, tej, or beer during and after treatment. What is the pharmacological mechanism?",
            "options": [
                "Inhibition of aldehyde dehydrogenase causing acetaldehyde accumulation (disulfiram-like reaction)",
                "CYP2E1 induction causing acute acetaminophen-like hepatotoxicity",
                "Competitive antagonism of GABA-A receptors causing seizures",
                "Chelation of metronidazole in the gut reducing bioavailability"
            ],
            "correct": 0,
            "explanation": "Metronidazole and tinidazole can precipitate a disulfiram-like reaction (flushing, throbbing headache, nausea, vomiting, tachycardia) when combined with ethanol; Ethiopian STI guidelines mandate alcohol avoidance during therapy and for 48–72 hours after.",
            "clincher": "Metronidazole / Tinidazole + alcohol -> disulfiram-like reaction; counsel strict alcohol avoidance.",
            "source_title": "Ethiopian STG — Syndromic STI Management",
            "source_url": "https://www.scribd.com/document/928191439/STG-Dec-2020-939-969"
        }
    ],
    "ipp": [
        {
            "id": "seed_eth_ipp_1", "course": "ipp", "topic": "EFDA GDP & FEFO Storage", "type": "Core Concept",
            "stem": "During an EFDA Good Distribution Practice (GDP) inspection of a hospital pharmacy store in Addis Ababa, two batches of Ceftriaxone 1 g injection are found: Batch A expires in 4 months (received last month) and Batch B expires in 18 months (received 6 months ago). Under EFDA compliance rules, which batch must be issued first?",
            "options": [
                "Batch A, following FEFO (First-Expired, First-Out) inventory rotation",
                "Batch B, following FIFO (First-In, First-Out) strictly by receipt date",
                "Either batch, as long as both are unexpired",
                "Quarantine Batch A immediately because shelf life is under 6 months"
            ],
            "correct": 0,
            "explanation": "EFDA Good Distribution & Dispensing Practice mandates FEFO (First-Expired, First-Out) rotation so stock with the earliest expiration date is dispensed first, minimizing medicine wastage and expired dispensing.",
            "clincher": "EFDA GDP/GPP mandates FEFO (First-Expired, First-Out) over FIFO to prevent expiry waste.",
            "source_title": "EFDA Regulatory Compliance & GDP Framework",
            "source_url": "https://pharmapos.et/compliance"
        },
        {
            "id": "seed_eth_ipp_2", "course": "ipp", "topic": "EFDA Climatic Zone IV Stability", "type": "Core Concept",
            "stem": "A pharmaceutical manufacturer is conducting accelerated stability testing to support an EFDA dossier for a tablet formulation destined for the Ethiopian market (Climatic Zone IVb). Which accelerated storage condition is standard under ICH Q1A / EFDA stability guidelines?",
            "options": [
                "40°C ± 2°C / 75% ± 5% RH for 6 months",
                "25°C ± 2°C / 60% ± 5% RH for 6 months",
                "30°C ± 2°C / 65% ± 5% RH for 3 months",
                "5°C ± 3°C for 12 months"
            ],
            "correct": 0,
            "explanation": "While long-term Zone IVb stability for Ethiopia is 30°C/75% RH, the universal ICH/WHO/EFDA accelerated stability testing condition for solid oral dosage forms is 40°C ± 2°C / 75% ± 5% RH for 6 months.",
            "clincher": "Ethiopia (Zone IVb): Long-term = 30°C/75% RH; Accelerated = 40°C/75% RH (6 months).",
            "source_title": "Ethiopian 2026 COC Pharmacy Model Questions & EFDA Stability",
            "source_url": "https://www.scribd.com/document/1028034962/For-2026-Coc-Pharmay-Examiner-25-Sample-Model-Question"
        },
        {
            "id": "seed_eth_ipp_3", "course": "ipp", "topic": "Cold-Chain Pharmaceutics", "type": "Clinical Vignette",
            "stem": "A power outage at a district health center causes the vaccine/insulin refrigerator temperature to drop to -3°C overnight when the thermostat malfunctions, freezing vials of NPH insulin suspension. What is the correct pharmaceutical decision?",
            "options": [
                "Quarantine and discard the frozen insulin vials because freezing causes irreversible protein aggregation and loss of potency",
                "Thaw the vials slowly at room temperature and shake vigorously before dispensing",
                "Re-refrigerate at 2°C–8°C and dispense with a shortened 14-day expiry",
                "Test clarity visually; if clear, dispense normally"
            ],
            "correct": 0,
            "explanation": "Insulin formulations (especially suspensions like NPH) must be stored at 2°C–8°C and NEVER frozen. Freezing denatures and aggregates the peptide, causing unpredictable potency loss and clumping; affected stock must be quarantined and decommissioned per EFDA waste rules.",
            "clincher": "Frozen insulin or adsorbed vaccines = irreversible potency loss -> quarantine and discard (never thaw and use).",
            "source_title": "EFDA Regulatory Compliance & Cold-Chain GDP",
            "source_url": "https://pharmapos.et/compliance"
        }
    ],
    "analysis": [
        {
            "id": "seed_eth_ana_1", "course": "analysis", "topic": "EFDA Quality Control & Serialization", "type": "Regulatory Analysis",
            "stem": "Under EFDA pharmaceutical serialization and anti-counterfeiting directives for human prescription medicines marketed in Ethiopia, which barcode standard is mandated on secondary packaging for batch traceability?",
            "options": [
                "GS1-compliant 2D DataMatrix barcode encoding GTIN, serial number, batch/lot, and expiry date",
                "Linear UPC-A retail grocery barcode encoding price only",
                "QR code linking to the manufacturer's marketing website",
                "Handwritten batch number stamped with indelible ink"
            ],
            "correct": 0,
            "explanation": "EFDA serialization directives mandate GS1-compliant 2D DataMatrix barcodes on secondary packaging containing GTIN, serial number, batch/lot identifier, and expiration date to combat falsified and substandard medicines.",
            "clincher": "EFDA serialization standard = GS1 2D DataMatrix barcode (GTIN + Serial + Batch + Expiry).",
            "source_title": "EFDA Regulatory Compliance Framework",
            "source_url": "https://pharmapos.et/compliance"
        },
        {
            "id": "seed_eth_ana_2", "course": "analysis", "topic": "Compendial QC of Antimalarials", "type": "Clinical Vignette",
            "stem": "An EFDA quality control laboratory tests a suspected substandard batch of Artemether-Lumefantrine 20/120 mg tablets collected during post-marketing surveillance. Because Artemether lacks a strong UV chromophore while Lumefantrine absorbs strongly in the UV region, which analytical strategy is used in pharmacopeial HPLC assay?",
            "options": [
                "Dual-wavelength UV detection (e.g., low UV ~210 nm for artemether and ~303–380 nm for lumefantrine) or RP-HPLC with evaporative light scattering / MS detection",
                "Direct visible colorimetry at 540 nm without separation",
                "Acid-base titration with 0.1 N NaOH using phenolphthalein",
                "Karl Fischer titration to quantify both active ingredients"
            ],
            "correct": 0,
            "explanation": "Artemether is an artemisinin derivative with no conjugated aromatic ring, requiring low-wavelength UV (~210 nm) or ELSD/MS detection, whereas lumefantrine has strong UV absorbance. Pharmacopeial RP-HPLC methods use dual-wavelength UV or separate validated chromatographic runs.",
            "clincher": "Artemether lacks a strong UV chromophore -> requires low-UV (~210 nm) or ELSD/MS in QC HPLC assays.",
            "source_title": "EFDA Post-Marketing Quality Control & International Pharmacopoeia",
            "source_url": "https://ragupathyrenganathan.com/pharma-mcq/pharmaceutical-analysis"
        },
        {
            "id": "seed_eth_ana_3", "course": "analysis", "topic": "Moisture Assay (Karl Fischer)", "type": "Core Concept",
            "stem": "A batch of hygroscopic Amoxicillin/Clavulanate tablets stored in a humid lowland region of Ethiopia shows rapid potency loss of clavulanic acid. Which compendial analytical method selectively determines water content without interference from volatile excipients?",
            "options": [
                "Karl Fischer (KF) titrimetry",
                "Loss on Drying (LOD) in a 105°C oven",
                "Flame atomic absorption spectroscopy",
                "Complexometric EDTA titration"
            ],
            "correct": 0,
            "explanation": "Karl Fischer titration chemically reacts specifically with water (I2 + SO2 + H2O in alcohol/base medium), making it selective for water content in moisture-sensitive beta-lactams like clavulanate, whereas Loss on Drying measures all volatile matter and can thermally degrade the drug.",
            "clincher": "Karl Fischer = water-specific titration (ideal for hygroscopic/heat-labile drugs like clavulanate); LOD = all volatiles.",
            "source_title": "Pharma Hub — Pharmaceutical Analysis",
            "source_url": "https://ragupathyrenganathan.com/pharma-mcq/pharmaceutical-analysis"
        }
    ]
}


def main():
    total_added = 0
    grand_total = 0
    for course_id, new_items in ETHIOPIAN_SEEDS.items():
        json_path = DATA_DIR / f"{course_id}.json"
        js_path = DATA_DIR / f"{course_id}.js"
        existing = json.loads(json_path.read_text(encoding="utf-8")) if json_path.exists() else []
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
        print(f"  {course_id}: +{len(to_prepend)} Ethiopian STG/EFDA cases -> {len(merged):,} total")

    print(f"\nDONE: Added {total_added} new Ethiopian STG/STI/EFDA seed cases. Grand total: {grand_total:,} questions.")


if __name__ == "__main__":
    main()
