// PTCB AI Tutor lessons. Simple markdown: "## " headings, "- " bullets, "| " tables, **bold**.
export default [
{
id:"rx", n:1, title:"Prescriptions and sig abbreviations", level:"Basics", quiz:"O",
body:`## What a prescription must contain
- Patient's full name, date written, drug name, strength, dosage form, quantity, directions (sig), refills, and the prescriber's name and signature.
- For **controlled substances**, federal law also requires the **patient's address** and the prescriber's **DEA number**.

## What the pharmacy label shows
- Pharmacy name and address, **Rx number**, **date filled**, patient name, prescriber, drug and strength, directions, quantity, refills left, and an expiration or beyond-use date.
- **C-II to C-IV** labels also carry the federal transfer warning: "Caution: Federal law prohibits the transfer of this drug to any person other than the patient for whom it was prescribed."

## Sig abbreviations
| Abbreviation | Meaning |
| po | by mouth |
| SL | under the tongue |
| bid / tid / qid | 2 / 3 / 4 times a day |
| q4h, q6h, q8h | every 4, 6, 8 hours |
| prn | as needed |
| ac / pc | **before** meals / **after** meals |
| hs | at bedtime |
| NPO | nothing by mouth |
| gtt | drop |
| ss | one-half |

## Eyes and ears
| | Right (D) | Left (S) | Both (U) |
| Eye (O) | OD | OS | OU |
| Ear (A) | AD | AS | AU |
- The **first letter** tells you where: **O = eye** (optic), **A = ear** (audio).
- The **second letter** tells you which side: **D = right, S = left, U = both**.

## Writing directions on the label
- Match the verb to the route: **Take** (by mouth), **Instill** (eye or ear drops), **Inhale**, **Insert** (rectal or vaginal), **Apply** (skin), **Inject**, **Dissolve** (under the tongue).
- Example: "i tab po bid pc" becomes "Take 1 tablet by mouth twice daily after meals."

## The Joint Commission "Do Not Use" list
- **U** and **IU**: write "units".
- **QD** and **QOD**: write "daily" and "every other day".
- **Trailing zero** (5.0 mg can be read as 50 mg) and **missing leading zero** (.5 mg can be read as 5 mg). Both cause a **10 times overdose**.
- **MS, MSO4, MgSO4**: write the full drug name.

## ISMP error-prone abbreviations (longer list)
- **µg** can be misread as mg, so write **mcg**. Note that mcg is the **safe** version.
- **cc** can be misread as U, so write **mL**.
- **HS** can mean half-strength or bedtime, so write it out.
- **SC/SQ**: write "subcut". **D/C**: write "discharge" or "discontinue".

## Remember for the exam
- ac = before, pc = after.
- mcg, mL and "units" are the **safe** replacements, not the dangerous ones.
- Always a zero **before** the decimal, never a zero **after** it.`},
{
id:"conv", n:2, title:"Conversions and storage temperatures", level:"Basics", quiz:"calc",
body:`## Conversions to memorize
| From | To |
| 1 kg | 2.2 lb |
| 1 tsp | 5 mL |
| 1 tbsp | 15 mL |
| 1 fl oz | 30 mL |
| 1 pint | 480 mL (473 exact) |
| 1 gallon | 3,840 mL (3,785 exact) |
| 1 grain | 65 mg |
| 1 g | 1,000 mg |
| 1 mg | 1,000 mcg |
| 1 L | 1,000 mL |

## How to convert
- Pounds to kilograms: **divide by 2.2**. Example: 66 lb ÷ 2.2 = 30 kg. Don't divide by 2.
- Grams to milligrams: **multiply by 1,000**. Milligrams to micrograms: multiply by 1,000.
- Going to a **smaller** unit, the number gets **bigger**.

## Temperature
- °F = (°C × 1.8) + 32
- °C = (°F − 32) ÷ 1.8
- Example: 25 °C × 1.8 = 45, plus 32 = 77 °F.

## Storage temperatures
| Storage | Celsius | Fahrenheit |
| Freezer | −25 to −10 °C | −13 to 14 °F |
| Refrigerator | **2 to 8 °C** | 36 to 46 °F |
| Cool | 8 to 15 °C | 46 to 59 °F |
| Controlled room temperature | **20 to 25 °C** | 68 to 77 °F |

## What goes in the refrigerator
- **Unopened insulin**, many vaccines, latanoprost eye drops before opening, and some reconstituted antibiotic suspensions (for example amoxicillin/clavulanate).
- Once opened, many insulin vials and pens can stay at room temperature for a limited time (often **28 days**). Check the product.

## Roman numerals
- I = 1, V = 5, X = 10, L = 50, C = 100. A smaller numeral before a larger one subtracts: IX = 9, XIV = 14.`},
{
id:"drugs", n:3, title:"Drug name stems and the top drugs", level:"Basics", quiz:"M",
body:`## Stems tell you the class
| Stem | Class | Example |
| -olol | Beta blocker | metoprolol |
| -pril | ACE inhibitor | lisinopril |
| -sartan | ARB | losartan |
| -dipine | Calcium channel blocker | amlodipine |
| -statin | Statin (cholesterol) | atorvastatin |
| -prazole | Proton pump inhibitor | omeprazole |
| -tidine | H2 blocker | famotidine |
| -azepam / -azolam | Benzodiazepine | lorazepam, alprazolam |
| -cillin | Penicillin | amoxicillin |
| cef- / ceph- | Cephalosporin | cephalexin |
| -floxacin | Fluoroquinolone | ciprofloxacin |
| -cycline | Tetracycline | doxycycline |
| -sone / -olone | Corticosteroid | prednisone |
| -gliptin | DPP-4 inhibitor | sitagliptin |
| -gliflozin | SGLT2 inhibitor | empagliflozin |
| -glutide | GLP-1 agonist | semaglutide |
| -terol | Beta-2 agonist | albuterol |
| -triptan | Migraine | sumatriptan |
| -vir | Antiviral | valacyclovir |

## Watch the exceptions
- **Omeprazole** ends in -azole but is a **PPI**, not an antifungal.
- **Buspirone**, **hydroxyzine** and **zolpidem** are **not** benzodiazepines.

## Pairs that get confused
- **Glucophage** = metformin. **Glucotrol** = glipizide.
- **Neurontin** = gabapentin. **Lyrica** = pregabalin (C-V).
- **Amoxil** = amoxicillin. **Augmentin** = amoxicillin + clavulanate.
- **Lasix** (furosemide, loop) **lowers** potassium. **Aldactone** (spironolactone, potassium-sparing) **raises** it.
- **Albuterol** (ProAir, Ventolin) is the **rescue** inhaler. **Advair** and **Symbicort** are **controllers**.
- Insulin **lispro and aspart** are rapid-acting. **Glargine and degludec** are long-acting.

## Classic side effects
- ACE inhibitors: **dry cough**. Statins: **muscle pain**. Fluoroquinolones: **tendon rupture**. Metronidazole: **no alcohol**. Cyclobenzaprine: **drowsiness**.

## How to study the top 200
- Use the **Drugs** tab. Learn each drug as a set of four: **generic, brand, class, use**.
- Do 20 cards a day. Mark "Got it" only when you can say all four.`},
{
id:"fed", n:4, title:"Controlled substances and federal law", level:"Intermediate", quiz:"F",
body:`## Controlled substance schedules
| Schedule | Examples | Refills |
| C-I | heroin, LSD | Not prescribed |
| C-II | oxycodone, hydrocodone, morphine, fentanyl, methadone, Adderall, Ritalin | **None** |
| C-III | buprenorphine, ketamine, testosterone, Tylenol with codeine | Up to 5 in 6 months |
| C-IV | alprazolam, lorazepam, zolpidem, tramadol, carisoprodol | Up to 5 in 6 months |
| C-V | pregabalin, lacosamide, codeine cough syrup, Lomotil | As authorized |

## C-II rules
- Written or electronic prescription. An **emergency oral** order must be followed by a written prescription **within 7 days**.
- **Partial fills** at patient or prescriber request: the rest must be filled within **30 days** of the date written. For long-term care or terminally ill patients: up to **60 days**.
- C-III to C-V prescriptions expire **6 months** after they are written.

## DEA forms
| Form | Purpose | Memory trick |
| 222 (or CSOS) | **Order** C-I and C-II | 2-2-2 = order |
| 224 | **Register** the pharmacy | |
| 106 | **Theft or significant loss** | |
| 41 | **Destruction** | |
- Inventory of controlled substances: **every 2 years**. C-II needs an exact count.
- Keep records at least **2 years** (federal).

## Checking a DEA number
- Example: **AS1234563** for Dr. Smith. The second letter matches the prescriber's last name.
- Add digits 1, 3, 5: 1 + 3 + 5 = 9.
- Add digits 2, 4, 6, then double: (2 + 4 + 6) × 2 = 24.
- 9 + 24 = 33. The last digit, **3**, must match the 7th digit. It does, so it's valid.

## Other federal laws
- **Combat Methamphetamine Epidemic Act**: pseudoephedrine behind the counter, ID, logbook kept **2 years**, limits **3.6 g per day** and **9 g per 30 days**.
- **Poison Prevention Packaging Act**: child-resistant containers. Exceptions include patient request and **sublingual nitroglycerin**.
- **HIPAA**: protects patient health information.
- **OBRA '90**: pharmacist must **offer counseling** to Medicaid patients. Techs refer questions to the pharmacist.
- **FDA recalls**: Class I = serious harm or death. Class II = temporary harm. Class III = unlikely to cause harm.
- **REMS**: FDA safety programs, for example **iPLEDGE** for isotretinoin. **Medication Guides** are required for certain drugs.
- **Orange Book**: an **AB** rating means the generic can be substituted.`},
{
id:"safety", n:5, title:"Patient safety and quality assurance", level:"Intermediate", quiz:"S",
body:`## Look-alike, sound-alike drugs
- Examples: hydroxyzine / hydralazine, Celebrex / Celexa / Cerebyx, clonidine / clonazepam.
- **Tall Man lettering** highlights the difference: hydrOXYzine vs. hydrALAZINE.
- **Separate** look-alike drugs on the shelf.

## High-alert medications
- Insulin, anticoagulants (warfarin, heparin), opioids, concentrated potassium chloride, chemotherapy.
- **Oral methotrexate** for arthritis is taken **weekly**. Daily dosing by mistake can be fatal.

## Preventing errors
- Use **2 patient identifiers** (for example name and date of birth).
- **Scan barcodes** and compare the NDC with the prescription.
- Clean the counting tray after sulfa drugs and penicillins, because of allergies.
- Techs **refer** clinical questions, such as interactions and side effects, to the **pharmacist**.

## Error types
- **Near miss**: the error was caught **before** it reached the patient.
- **Medication error**: something went wrong in prescribing, dispensing or giving the drug, such as the right drug to the wrong patient.
- **Root cause analysis**: looks for the **system cause**, not someone to blame.

## Reporting programs
| Program | What gets reported |
| ISMP MERP | Medication errors (voluntary) |
| FDA MedWatch | Adverse drug reactions and product problems |
| VAERS | **V**accine adverse events |

## Compounding standards
| USP chapter | Covers |
| 795 | Non-sterile compounding |
| 797 | Sterile compounding |
| 800 | Hazardous drugs |
- Wash hands at least **30 seconds**.
- Garb from dirtiest to cleanest: **shoe covers** first, then hair cover, mask, hand washing, gown, and **sterile gloves last**.
- In a laminar airflow hood, work at least **6 inches** inside.
- Hazardous drugs go in a **biological safety cabinet**. Use a **spill kit** for spills.`},
{
id:"order", n:6, title:"Order entry, insurance and DAW codes", level:"Intermediate", quiz:"O",
body:`## DAW codes
| Code | Meaning |
| DAW 0 | No product selection indicated. Generic is OK. |
| DAW 1 | Substitution **not allowed by the prescriber** (brand only) |
| DAW 2 | Substitution allowed, but the **patient requested brand** |

## The NDC number
- 10 digits in 3 parts: **labeler (manufacturer) - product - package size**.
- Billing uses an 11-digit version (5-4-2).

## Insurance basics
- **BIN**: routes the claim to the right processor. **PCN** and **group number** identify the plan.
- Common rejections: **refill too soon** (submitted before the plan allows), **prior authorization required** (the prescriber must justify the drug), **non-formulary** (ask the prescriber for a covered alternative or a PA), **quantity limit**, **patient not eligible**.

## Days supply
- Days supply = quantity ÷ amount used per day.
- Example: #60 tablets, 1 tablet twice daily = 60 ÷ 2 = **30 days**.
- Every 8 hours = 3 times a day.

## Expiration dates
- "Exp 06/2027" means the **last day of June 2027**.
- Use first expired, first out. Expired drugs go back through a reverse distributor.

## Dosage forms
- **Do not crush** extended-release (ER, XR, SR), enteric-coated (EC) or sublingual products.
- Suspensions: **shake well**. Otic drops never go in the eye.
- **Unit dose** = each dose packaged and labeled individually (common in hospitals and long-term care).`},
{
id:"calc", n:7, title:"Pharmacy calculations", level:"Intermediate to advanced", quiz:"calc",
body:`## 1. Ratio and proportion
- Amoxicillin 250 mg/5 mL. Dose 400 mg. 400 ÷ 250 × 5 = **8 mL**.

## 2. Weight-based dosing
- 15 mg/kg for a child weighing 44 lb. 44 ÷ 2.2 = 20 kg. 20 × 15 = **300 mg**.
- "mg/kg/day divided twice daily": find the daily dose first, then divide by 2.

## 3. Days supply and quantity
- 500 mg three times daily for 10 days, using 250 mg/5 mL. Each dose = 10 mL. 30 mL a day × 10 days = **300 mL**.
- Eye drops: about 20 drops per mL. 1 drop in both eyes twice daily = 4 drops a day.
- Insulin: U-100 = 100 units per mL. A 3 mL pen = 300 units.

## 4. Percent strength
- % w/v = grams per 100 mL. D5W = 5 g dextrose per 100 mL, so 1,000 mL contains **50 g**.
- % w/w = grams per 100 g. 30 g of 1% cream contains **0.3 g**.

## 5. Ratio strength
- 1:1,000 = 1 g in 1,000 mL = **0.1%** = **1 mg/mL**.
- 1:200 = 0.5%.

## 6. Dilution: C1 × V1 = C2 × V2
- 100 mL of 20% diluted to 5%: 20 × 100 = 5 × V2, so V2 = 400 mL. Add **300 mL**.

## 7. Alligation
- Make 30 g of 2% from 1% and 5% creams.
- 5% gets (2 − 1) = 1 part. 1% gets (5 − 2) = 3 parts. Total 4 parts.
- 5%: 1/4 × 30 = **7.5 g**. 1%: 3/4 × 30 = **22.5 g**.

## 8. IV flow rates
- mL per hour = total volume ÷ hours. 1,000 mL over 8 hours = **125 mL/hr**.
- Drops per minute = (volume × drop factor) ÷ minutes. 500 mL over 4 hours with 15 gtt/mL = 7,500 ÷ 240 = **31 gtt/min**.

## 9. Business math
- Markup = selling price − cost. Markup % = markup ÷ cost × 100.
- Cost $40, price $50: markup $10, which is **25%**.

## Exam tips
- Write down your conversions as soon as the exam starts.
- Check that the answer makes sense: a child's dose should be smaller than an adult's.`},
{
id:"clinical", n:8, title:"Interactions, NTI drugs, side effects and exam strategy", level:"Advanced", quiz:"M",
body:`## Drug interactions to know
| Combination | Risk |
| Warfarin + NSAIDs or aspirin | Bleeding |
| Warfarin + some antibiotics (Bactrim, fluconazole, metronidazole) | INR goes up |
| Warfarin + changes in vitamin K foods | INR changes. Vitamin K **reverses** warfarin. |
| SSRIs + tramadol, triptans, MAOIs or linezolid | Serotonin syndrome |
| Nitrates + sildenafil or tadalafil | Severe low blood pressure |
| Tetracyclines or fluoroquinolones + calcium, iron, antacids, dairy | Less antibiotic absorbed |
| Metronidazole + alcohol | Disulfiram-like reaction |
| Simvastatin + grapefruit or clarithromycin | Muscle damage |
| ACE inhibitors or ARBs + potassium or spironolactone | High potassium |
| Opioids + benzodiazepines | Breathing depression |

## Narrow therapeutic index (NTI) drugs
- Small changes can cause toxicity or failure: **warfarin, digoxin, lithium, phenytoin, carbamazepine, levothyroxine**, theophylline.

## Counseling points the exam asks about
- **Levothyroxine**: empty stomach, 30 to 60 minutes before breakfast.
- **Alendronate**: full glass of water, stay upright 30 minutes.
- **Nitroglycerin SL**: keep in the original **glass** bottle.
- **Tetracyclines**: avoid in children under 8 (tooth staining).
- **Metformin**: GI upset. Take with meals.
- Remember: techs don't counsel. They refer to the pharmacist.

## Non-sterile compounding
- **Levigation**: mix a powder with a little liquid before adding it to a base.
- **Geometric dilution**: mix a small amount of drug with an equal amount of base, step by step.

## Exam strategy
- 90 questions in 1 hour 50 minutes is just over 1 minute each.
- **Answer every question**. There's no penalty for guessing.
- Flag long calculations and come back to them.
- The exam asks for the **federal** rule, which may differ from how your pharmacy does things.
- In the last week, only do mock exams and review your mistakes.`}
];
