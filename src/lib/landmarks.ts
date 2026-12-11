import type { StudyDesign } from "./types";

// Curated landmark trials for "Historical" days. Each entry adds what the abstract
// can't: why it mattered, what it means for practice now, and how it has held up
// against later research. Every PMID (the trial's and each later study's) was checked
// against PubMed. Content reflects the evidence as of 2026.

export type Verdict = "Held up" | "Refined" | "Mixed" | "Overturned";

export const VERDICT_TEXT: Record<Verdict, string> = {
  "Held up": "Later evidence and guidelines support the main finding.",
  Refined: "The core idea stands, but later trials changed how or when it applies.",
  Mixed: "Later trials disagree; the question is not settled.",
  Overturned: "Later, larger trials did not reproduce the finding; practice has moved on.",
};

export interface LaterStudy {
  name: string;
  year: number;
  pmid: string;
  finding: string;
}

export interface Landmark {
  id: string;
  /** Short trial name as clinicians know it. */
  name: string;
  pmid: string;
  year: number;
  /** Primary first; names from SUBSPECIALTY_NAMES. */
  subspecialties: string[];
  design?: StudyDesign;
  /** Patients analyzed (or randomized where that is the figure usually quoted). */
  n?: number;
  /** One line: why it's a landmark. */
  why: string;
  implications: string[];
  verdict: Verdict;
  testOfTime: string;
  later: LaterStudy[];
}

// Order matters: historical days take the next unused trial, so the list
// alternates between critical care, anesthesia, obstetric and pediatric topics.
export const LANDMARKS: Landmark[] = [
  {
    id: "arma",
    name: "ARMA (ARDS Network low tidal volume)",
    pmid: "10793162",
    year: 2000,
    subspecialties: ["Critical Care"],
    n: 861,
    why: "Established 6 mL/kg predicted-body-weight ventilation for ARDS: the trial behind \"lung-protective ventilation\".",
    implications: [
      "Ventilate patients with ARDS at about 6 mL/kg predicted body weight (range 4–8), calculated from height and sex, not actual weight.",
      "Keep plateau pressure at or below 30 cmH₂O and accept moderate hypercapnia to get there.",
      "The same principle now guides ventilation in the operating room and in ventilated patients without ARDS.",
    ],
    verdict: "Held up",
    testOfTime:
      "Stopped early for benefit with an absolute mortality reduction of about 9 percentage points (31.0% vs 39.8%), ARMA has never been seriously challenged and anchors every major ARDS guideline. Later work refined the details rather than the principle: higher-PEEP strategies did not improve survival, aggressive recruitment was harmful, and pooled analyses suggest driving pressure (plateau minus PEEP) tracks risk better than tidal volume alone.",
    later: [
      { name: "ALVEOLI", year: 2004, pmid: "15269312", finding: "Higher vs lower PEEP with low tidal volumes: no difference in mortality." },
      { name: "Driving pressure analysis", year: 2015, pmid: "25693014", finding: "Across nine trials, driving pressure was the ventilation variable most strongly associated with survival." },
      { name: "ART", year: 2017, pmid: "28973363", finding: "Lung recruitment with titrated PEEP increased 28-day mortality compared with low PEEP." },
    ],
  },
  {
    id: "impact-ponv",
    name: "IMPACT (PONV factorial trial)",
    pmid: "15190136",
    year: 2004,
    subspecialties: ["General Anesthesia", "Ambulatory Anesthesia"],
    n: 5199,
    why: "Showed that antiemetic interventions work independently and add up: the basis of risk-based, multimodal PONV prophylaxis.",
    implications: [
      "Assess PONV risk (female sex, nonsmoker, prior PONV or motion sickness, postoperative opioids) and add prophylactic interventions as risk rises.",
      "Ondansetron, dexamethasone and droperidol each cut relative risk by about a quarter; combine drugs with different mechanisms.",
      "Propofol-based anesthesia instead of volatile agents lowers risk further.",
    ],
    verdict: "Held up",
    testOfTime:
      "With a 2×2×2×2×2×2 factorial design in 5,199 patients, IMPACT found that ondansetron, dexamethasone and droperidol each reduced PONV by about 26%, propofol by about 19%, and that their effects multiplied when combined. It underpins the consensus guidelines on PONV. Later trials added reassurance about dexamethasone: it reduced PONV after bowel surgery and did not increase surgical-site infection.",
    later: [
      { name: "DREAMS", year: 2017, pmid: "28420629", finding: "Dexamethasone 8 mg reduced PONV after gastrointestinal surgery." },
      { name: "PADDI", year: 2021, pmid: "33951362", finding: "Dexamethasone 8 mg was non-inferior to placebo for surgical-site infection." },
    ],
  },
  {
    id: "egdt",
    name: "Early goal-directed therapy (Rivers)",
    pmid: "11794169",
    year: 2001,
    subspecialties: ["Critical Care", "Resuscitation & Trauma"],
    n: 263,
    why: "A single-centre trial that reorganized sepsis care around early, protocolized resuscitation.",
    implications: [
      "Recognize sepsis early and give antibiotics and initial fluids promptly: that part of EGDT's legacy remains.",
      "Septic shock does not need a central line, ScvO₂ targets or protocolized transfusion and dobutamine in every patient.",
      "Guide ongoing resuscitation with repeated bedside assessment: perfusion, lactate, fluid responsiveness.",
    ],
    verdict: "Overturned",
    testOfTime:
      "Rivers reported in-hospital mortality of 30.5% vs 46.5%, and EGDT became the core of the early Surviving Sepsis bundles. Three large multicentre trials in the US (ProCESS), Australasia (ARISE) and the UK (ProMISe) each found no survival benefit from the protocol over usual care, by which time usual care itself had improved. The protocol is no longer recommended, but its emphasis on early recognition and treatment endures.",
    later: [
      { name: "ProCESS", year: 2014, pmid: "24635773", finding: "Protocolized EGDT or protocolized standard care vs usual care: no difference in 60-day mortality." },
      { name: "ARISE", year: 2014, pmid: "25272316", finding: "EGDT vs usual care: no difference in 90-day mortality." },
      { name: "ProMISe", year: 2015, pmid: "25776532", finding: "EGDT vs usual care: no difference in 90-day mortality, at higher cost." },
    ],
  },
  {
    id: "early-neuraxial",
    name: "Early vs late neuraxial labor analgesia (Wong)",
    pmid: "15716559",
    year: 2005,
    subspecialties: ["Obstetric Anesthesia"],
    n: 750,
    why: "Showed that early neuraxial labor analgesia does not increase the cesarean delivery rate.",
    implications: [
      "Don't make patients wait for a set cervical dilation before neuraxial labor analgesia: maternal request is a sufficient indication.",
      "Early neuraxial analgesia gives better pain relief and did not lengthen labor.",
    ],
    verdict: "Held up",
    testOfTime:
      "Wong's trial (cesarean rate 17.8% early vs 20.7% late) and Ohel's trial a year later found no increase in cesarean delivery with early neuraxial analgesia, and ACOG and ASA guidance now says a patient's request is enough. A 2018 Cochrane review confirmed that epidurals do not increase cesarean rates; the extra instrumental deliveries seen in older trials did not appear in trials from 2005 onward that used low-concentration regimens.",
    later: [
      { name: "Ohel trial", year: 2006, pmid: "16522386", finding: "Early vs late epidural: no difference in cesarean rate." },
      { name: "Cochrane review", year: 2018, pmid: "29781504", finding: "Epidural vs non-epidural analgesia: no increase in cesarean; more instrumental birth only in older trials." },
    ],
  },
  {
    id: "crash-2",
    name: "CRASH-2 (tranexamic acid in trauma)",
    pmid: "20554319",
    year: 2010,
    subspecialties: ["Resuscitation & Trauma"],
    n: 20211,
    why: "Showed that tranexamic acid, a cheap generic drug, reduces death in bleeding trauma patients.",
    implications: [
      "Give tranexamic acid (1 g over 10 minutes, then 1 g over 8 hours) to bleeding trauma patients as early as possible and within 3 hours of injury.",
      "Do not start it more than 3 hours after injury, when it appeared to increase deaths from bleeding.",
    ],
    verdict: "Held up",
    testOfTime:
      "CRASH-2 reduced all-cause mortality (14.5% vs 16.0%), and a follow-up analysis showed the benefit was confined to treatment within 3 hours. CRASH-3 found early TXA reduced head-injury deaths in mild-to-moderate TBI, and PATCH-Trauma found prehospital TXA lowered mortality without increasing the share of survivors with a good functional outcome. TXA is on the WHO essential medicines list and in trauma guidelines worldwide.",
    later: [
      { name: "CRASH-2 timing analysis", year: 2011, pmid: "21439633", finding: "Benefit only when given within 3 hours; later treatment increased deaths from bleeding." },
      { name: "CRASH-3", year: 2019, pmid: "31623894", finding: "TXA within 3 h of TBI reduced head-injury death in mild-to-moderate injury, not in severe injury." },
      { name: "PATCH-Trauma", year: 2023, pmid: "37314244", finding: "Prehospital TXA: no difference in favorable functional outcome at 6 months; lower mortality." },
    ],
  },
  {
    id: "improve",
    name: "IMPROVE (intraoperative protective ventilation)",
    pmid: "23902482",
    year: 2013,
    subspecialties: ["Perioperative Medicine", "General Anesthesia"],
    n: 400,
    why: "Brought lung-protective ventilation into the operating room.",
    implications: [
      "Ventilate anesthetized patients at 6–8 mL/kg predicted body weight with moderate PEEP (around 5 cmH₂O).",
      "High PEEP with routine recruitment maneuvers adds hypotension without reducing pulmonary complications.",
    ],
    verdict: "Refined",
    testOfTime:
      "IMPROVE cut major pulmonary and extrapulmonary complications (10.5% vs 27.5%) compared with non-protective ventilation at 10–12 mL/kg without PEEP. Because it changed tidal volume, PEEP and recruitment together, later trials pulled them apart: PROVHILO and PROBESE found that high PEEP with recruitment did not reduce pulmonary complications and caused more intraoperative hypotension. Low tidal volume with moderate PEEP is the accepted standard.",
    later: [
      { name: "PROVHILO", year: 2014, pmid: "24894577", finding: "High (12 cmH₂O) vs low PEEP with low tidal volume: no fewer pulmonary complications; more hypotension." },
      { name: "PROBESE", year: 2019, pmid: "31157366", finding: "In obese patients, high PEEP with recruitment did not reduce pulmonary complications." },
    ],
  },
  {
    id: "tricc",
    name: "TRICC (restrictive transfusion in the ICU)",
    pmid: "9971864",
    year: 1999,
    subspecialties: ["Critical Care"],
    n: 838,
    why: "Showed that a hemoglobin threshold of 7 g/dL is at least as safe as 10 g/dL in critically ill patients.",
    implications: [
      "Use a hemoglobin threshold of 7 g/dL for most critically ill adults, including septic shock.",
      "Use 7.5–8 g/dL after cardiac surgery and in orthopedic patients with cardiovascular disease.",
      "Be more cautious in acute myocardial infarction, where a liberal threshold may be better.",
    ],
    verdict: "Held up",
    testOfTime:
      "TRICC found similar 30-day mortality (18.7% vs 23.3%) and lower mortality with restriction in less sick and younger patients. Its principle has been confirmed in children, septic shock, hip fracture surgery and cardiac surgery. The main exception is acute MI: MINT found a non-significant trend favoring a liberal threshold, and many clinicians now transfuse more liberally in that setting.",
    later: [
      { name: "TRIPICU", year: 2007, pmid: "17442904", finding: "Children in the PICU: a 7 g/dL threshold was non-inferior to 9.5 g/dL." },
      { name: "FOCUS", year: 2011, pmid: "22168590", finding: "Hip fracture with cardiovascular risk: symptoms or Hb < 8 vs < 10 g/dL, no difference in death or inability to walk." },
      { name: "TRISS", year: 2014, pmid: "25270275", finding: "Septic shock: 7 vs 9 g/dL, no difference in 90-day mortality." },
      { name: "TRICS-III", year: 2017, pmid: "29130845", finding: "Cardiac surgery: a restrictive threshold (7.5 g/dL) was non-inferior." },
      { name: "MINT", year: 2023, pmid: "37952133", finding: "MI with anemia: death or reinfarction 16.9% restrictive vs 14.5% liberal, not significant." },
    ],
  },
  {
    id: "gas",
    name: "GAS (general vs awake-regional anesthesia in infancy)",
    pmid: "26507180",
    year: 2016,
    subspecialties: ["Pediatric"],
    n: 722,
    why: "The first randomized trial of anesthetic neurotoxicity in infants found no harm from a single, short general anesthetic.",
    implications: [
      "Don't delay necessary surgery in infants and young children over neurotoxicity concerns about a single short anesthetic.",
      "For long or repeated anesthetics in children under 3, discuss the remaining uncertainty with families (the subject of a 2016 FDA warning).",
    ],
    verdict: "Held up",
    testOfTime:
      "GAS randomized infants having hernia repair to under an hour of sevoflurane or awake-regional anesthesia and found equivalent neurodevelopment at 2 years and equivalent full-scale IQ at 5 years. The PANDA sibling study found the same for a single exposure before age 3. Long or repeated exposures, which these studies did not test, remain an open question.",
    later: [
      { name: "GAS 5-year outcome", year: 2019, pmid: "30782342", finding: "No difference in full-scale IQ at age 5." },
      { name: "PANDA", year: 2016, pmid: "27272582", finding: "A single anesthetic before age 3: no difference in IQ compared with unexposed siblings." },
    ],
  },
  {
    id: "proseva",
    name: "PROSEVA (prone positioning in ARDS)",
    pmid: "23688302",
    year: 2013,
    subspecialties: ["Critical Care"],
    n: 466,
    why: "Showed that early, prolonged prone positioning halves mortality in severe ARDS.",
    implications: [
      "In moderate-to-severe ARDS (PaO₂/FiO₂ < 150 mmHg on FiO₂ ≥ 0.6 and PEEP ≥ 5), start prone positioning early, within the first 36 hours, after a short stabilization period.",
      "Use long sessions, at least 16 hours a day, and repeat daily until oxygenation improves.",
      "Plan for pressure injuries, tube displacement and staffing; experienced centres had few complications.",
    ],
    verdict: "Held up",
    testOfTime:
      "PROSEVA's 28-day mortality fell from 32.8% to 16.0%, a larger effect than earlier proning trials that used shorter sessions and less sick patients; meta-analyses that account for session length agree. Prone positioning is a strong recommendation in ARDS guidelines, became routine during COVID-19, and was extended to awake, non-intubated patients, in whom it lowered the risk of intubation.",
    later: [
      { name: "Prone positioning meta-analysis", year: 2017, pmid: "29068269", finding: "Mortality benefit concentrated in trials using sessions of at least 12 hours a day." },
      { name: "Awake prone meta-trial (COVID-19)", year: 2021, pmid: "34425070", finding: "Awake proning reduced treatment failure, mainly intubation, in COVID-19 hypoxaemic respiratory failure." },
    ],
  },
  {
    id: "poise",
    name: "POISE (perioperative metoprolol)",
    pmid: "18479744",
    year: 2008,
    subspecialties: ["Perioperative Medicine", "Cardiothoracic & Vascular"],
    n: 8351,
    why: "Showed that starting high-dose beta-blockade just before noncardiac surgery prevents MI but increases death and stroke.",
    implications: [
      "Do not start a beta-blocker on the day of surgery, especially a high-dose, long-acting regimen.",
      "Continue beta-blockers in patients who already take them.",
      "If one is started for a strong indication, start it well before surgery and titrate carefully to avoid hypotension and bradycardia.",
    ],
    verdict: "Held up",
    testOfTime:
      "POISE reduced MI (4.2% vs 5.7%) but increased total mortality (3.1% vs 2.3%) and stroke (1.0% vs 0.5%), largely through hypotension. Earlier enthusiasm had rested partly on the DECREASE trials, later discredited for scientific misconduct. Guidelines now advise against starting beta-blockers on the day of surgery, and POISE-2 found that clonidine likewise failed to prevent cardiovascular events and caused hypotension.",
    later: [
      { name: "POISE-2 (clonidine)", year: 2014, pmid: "24679061", finding: "Low-dose clonidine: no reduction in death or MI; more hypotension and nonfatal cardiac arrest." },
    ],
  },
  {
    id: "haca",
    name: "HACA (hypothermia after cardiac arrest)",
    pmid: "11856793",
    year: 2002,
    subspecialties: ["Resuscitation & Trauma", "Critical Care"],
    n: 275,
    why: "With a companion Australian trial, made cooling to 32–34 °C standard care after cardiac arrest.",
    implications: [
      "After cardiac arrest, actively prevent fever (above about 37.7 °C) in comatose patients for at least 72 hours.",
      "Routine cooling to 32–34 °C is no longer required; guidelines differ on whether a deliberate lower target is still worthwhile.",
    ],
    verdict: "Overturned",
    testOfTime:
      "HACA (good neurologic outcome 55% vs 39%) and Bernard's trial were small, and fever was not controlled in their control groups. TTM found 33 °C no better than 36 °C, and TTM2 found 33 °C no better than normothermia with active fever prevention. HYPERION reported better neurologic outcomes with 33 °C after non-shockable arrest, so debate continues: European guidance focuses on fever prevention, while the AHA still recommends a deliberate target of 32–37.5 °C.",
    later: [
      { name: "Bernard trial", year: 2002, pmid: "11856794", finding: "Induced hypothermia (33 °C for 12 h) after VF arrest improved good neurologic outcome." },
      { name: "TTM", year: 2013, pmid: "24237006", finding: "33 °C vs 36 °C: no difference in mortality or neurologic function." },
      { name: "HYPERION", year: 2019, pmid: "31577396", finding: "33 °C vs 37 °C after non-shockable arrest: more patients with favorable neurologic outcome at 90 days." },
      { name: "TTM2", year: 2021, pmid: "34133859", finding: "33 °C vs normothermia with fever prevention: no difference in 6-month mortality." },
    ],
  },
  {
    id: "b-aware",
    name: "B-Aware (BIS to prevent awareness)",
    pmid: "15172773",
    year: 2004,
    subspecialties: ["General Anesthesia"],
    n: 2463,
    why: "Showed that BIS monitoring reduces awareness in high-risk patients compared with routine care.",
    implications: [
      "Use processed EEG when anesthetic depth is hard to judge, especially with total intravenous anesthesia and neuromuscular blockade.",
      "With volatile anesthesia, an end-tidal anesthetic concentration protocol with alarms is about as effective as BIS.",
    ],
    verdict: "Refined",
    testOfTime:
      "B-Aware compared BIS with routine care (2 vs 11 cases of awareness). When B-Unaware and BAG-RECALL instead compared BIS with a structured end-tidal anesthetic gas protocol, BIS was not superior. The lesson is that systematic attention to anesthetic delivery prevents awareness; processed EEG matters most when there is no end-tidal measure, as with TIVA.",
    later: [
      { name: "B-Unaware", year: 2008, pmid: "18337600", finding: "BIS vs an end-tidal gas protocol: no difference in awareness." },
      { name: "BAG-RECALL", year: 2011, pmid: "21848460", finding: "In about 6,000 high-risk patients, BIS-guided anesthesia was not superior to an end-tidal gas protocol." },
    ],
  },
  {
    id: "safe",
    name: "SAFE (albumin vs saline)",
    pmid: "15163774",
    year: 2004,
    subspecialties: ["Critical Care"],
    n: 6997,
    why: "Showed that 4% albumin and saline are equivalent for ICU resuscitation, settling a safety scare about albumin.",
    implications: [
      "Albumin is safe in most ICU patients but no better than crystalloid; crystalloids remain the first-line resuscitation fluid.",
      "Avoid albumin in traumatic brain injury.",
      "Albumin can be considered in sepsis when large crystalloid volumes are needed.",
    ],
    verdict: "Held up",
    testOfTime:
      "SAFE's 28-day mortality was almost identical (20.9% vs 21.1%), answering a 1998 meta-analysis that had suggested albumin was harmful. A follow-up of its TBI subgroup found higher mortality with albumin, a warning that still shapes practice. ALBIOS found no survival benefit from replacing albumin in severe sepsis, so albumin remains an option rather than a default.",
    later: [
      { name: "SAFE-TBI", year: 2007, pmid: "17761591", finding: "In traumatic brain injury, albumin was associated with higher 24-month mortality than saline." },
      { name: "ALBIOS", year: 2014, pmid: "24635772", finding: "Albumin to a target of 30 g/L in severe sepsis: no difference in 90-day mortality." },
    ],
  },
  {
    id: "prevent",
    name: "PreVent (bag-mask ventilation during ICU intubation)",
    pmid: "30779528",
    year: 2019,
    subspecialties: ["Airway Management", "Critical Care"],
    n: 401,
    why: "Showed that bag-mask ventilation between induction and laryngoscopy prevents severe hypoxemia during ICU intubation.",
    implications: [
      "During rapid sequence intubation of critically ill adults, give gentle bag-mask ventilation between induction and laryngoscopy.",
      "Aspiration did not increase, challenging the classic \"no bagging\" rule of rapid sequence induction.",
    ],
    verdict: "Held up",
    testOfTime:
      "PreVent halved severe hypoxemia (10.9% vs 22.8%) without more aspiration. The same research network went on to show that noninvasive ventilation for preoxygenation and video laryngoscopy also make emergency intubation safer, building an evidence-based approach to ICU airway management.",
    later: [
      { name: "DEVICE", year: 2023, pmid: "37326325", finding: "Video vs direct laryngoscopy: higher first-attempt success (85% vs 71%)." },
      { name: "PREOXI", year: 2024, pmid: "38869091", finding: "Noninvasive ventilation vs oxygen mask for preoxygenation: less hypoxemia during intubation." },
    ],
  },
  {
    id: "leuven-insulin",
    name: "Leuven intensive insulin trial",
    pmid: "11794168",
    year: 2001,
    subspecialties: ["Critical Care", "Perioperative Medicine"],
    n: 1548,
    why: "Started a decade of tight glucose control in ICUs after showing lower mortality in surgical ICU patients.",
    implications: [
      "Target blood glucose of about 140–180 mg/dL (7.8–10 mmol/L) in critically ill adults; avoid tight 80–110 mg/dL targets.",
      "Avoid hypoglycemia, which is independently associated with death.",
    ],
    verdict: "Overturned",
    testOfTime:
      "The Leuven trial, in mostly cardiac surgical patients given early parenteral nutrition, found ICU mortality fell from 8.0% to 4.6%. The multicentre NICE-SUGAR trial then found higher 90-day mortality with tight control (27.5% vs 24.9%) and far more severe hypoglycemia. TGC-fast, run by the Leuven group without early parenteral nutrition, found no benefit, suggesting the original effect depended on its context.",
    later: [
      { name: "NICE-SUGAR", year: 2009, pmid: "19318384", finding: "Intensive (81–108 mg/dL) vs conventional (≤ 180 mg/dL) control: higher 90-day mortality, more severe hypoglycemia." },
      { name: "TGC-fast", year: 2023, pmid: "37754283", finding: "Tight control without early parenteral nutrition: no effect on ICU stay or mortality." },
    ],
  },
  {
    id: "magpie",
    name: "Magpie (magnesium sulfate in pre-eclampsia)",
    pmid: "12057549",
    year: 2002,
    subspecialties: ["Obstetric Anesthesia"],
    n: 10141,
    why: "Showed that magnesium sulfate halves the risk of eclampsia in women with pre-eclampsia.",
    implications: [
      "Give magnesium sulfate for seizure prophylaxis in pre-eclampsia with severe features and to treat eclampsia.",
      "Monitor reflexes, breathing and urine output; magnesium potentiates neuromuscular blockers, so dose and monitor them carefully.",
    ],
    verdict: "Held up",
    testOfTime:
      "Magpie, in more than 10,000 women in 33 countries, found magnesium cut the risk of eclampsia by more than half (relative risk about 0.42), with a non-significant reduction in maternal death and no short-term harm to babies. Follow-up found no long-term harm to mothers or children. Magnesium sulfate is on the WHO essential medicines list and in every major obstetric guideline.",
    later: [],
  },
  {
    id: "regain",
    name: "REGAIN (spinal vs general anesthesia for hip fracture)",
    pmid: "34623788",
    year: 2021,
    subspecialties: ["Regional & Acute Pain", "Perioperative Medicine"],
    n: 1600,
    why: "Showed that spinal anesthesia is not superior to general anesthesia for hip fracture surgery in older adults.",
    implications: [
      "Choose spinal or general anesthesia for hip fracture surgery on patient preference and clinical context; neither improves walking or survival at 60 days.",
      "Spinal anesthesia did not reduce postoperative delirium.",
    ],
    verdict: "Held up",
    testOfTime:
      "REGAIN found no difference in death or inability to walk at 60 days (18.5% vs 18.0%) and similar delirium, contradicting decades of observational data that favored regional anesthesia. RAGA, in China, likewise found no difference in delirium. The choice of technique now rests on individual factors rather than an expected outcome benefit.",
    later: [
      { name: "RAGA", year: 2022, pmid: "34928310", finding: "Regional vs general anesthesia for hip fracture: no difference in postoperative delirium." },
    ],
  },
  {
    id: "sedation-interruption",
    name: "Daily sedation interruption (Kress)",
    pmid: "10816184",
    year: 2000,
    subspecialties: ["Critical Care"],
    n: 128,
    why: "Showed that stopping sedative infusions once a day shortens mechanical ventilation and ICU stay.",
    implications: [
      "Aim for light sedation, using either daily interruption or a nurse-led sedation protocol; both beat deep continuous sedation.",
      "Pair the daily awakening with a spontaneous breathing trial.",
    ],
    verdict: "Refined",
    testOfTime:
      "Kress's single-centre trial cut the median duration of ventilation from 7.3 to 4.9 days. The Awakening and Breathing Controlled trial then paired awakening with breathing trials and found lower 1-year mortality, while SLEAP found that daily interruption added nothing to a good sedation protocol and increased nurse workload. The lasting lesson is light sedation; how you achieve it matters less.",
    later: [
      { name: "ABC trial", year: 2008, pmid: "18191684", finding: "Paired daily awakening and breathing trials: more ventilator-free days and lower 1-year mortality." },
      { name: "SLEAP", year: 2012, pmid: "23180503", finding: "Daily interruption added to protocolized sedation: no shorter time to extubation." },
    ],
  },
  {
    id: "interact2",
    name: "INTERACT2 (blood pressure lowering in ICH)",
    pmid: "23713578",
    year: 2013,
    subspecialties: ["Neuroanesthesia & Neurocritical Care"],
    n: 2839,
    why: "Tested intensive early blood pressure lowering (systolic < 140 mmHg) in acute intracerebral hemorrhage.",
    implications: [
      "In acute ICH with systolic pressure 150–220 mmHg, lowering it to about 140 mmHg is safe and may improve function.",
      "Avoid driving systolic pressure much lower or causing large swings.",
      "Treat blood pressure as part of a bundle with glucose, temperature and anticoagulation reversal.",
    ],
    verdict: "Refined",
    testOfTime:
      "INTERACT2's primary outcome narrowly missed significance (death or major disability 52.0% vs 55.6%), though an ordinal analysis favored intensive lowering. ATACH-2, which lowered systolic pressure further (110–139 mmHg), found no benefit and more renal adverse events. INTERACT3 then showed that a bundle of early BP lowering with glucose, temperature and anticoagulation-reversal targets improved functional outcome.",
    later: [
      { name: "ATACH-2", year: 2016, pmid: "27276234", finding: "Systolic 110–139 vs 140–179 mmHg: no less death or disability; more renal adverse events." },
      { name: "INTERACT3", year: 2023, pmid: "37245517", finding: "Care bundle (BP, glucose, temperature, anticoagulation reversal): better functional outcome at 6 months." },
    ],
  },
  {
    id: "atacas-txa",
    name: "ATACAS (tranexamic acid in coronary surgery)",
    pmid: "27774838",
    year: 2017,
    subspecialties: ["Cardiothoracic & Vascular"],
    n: 4631,
    why: "Showed that tranexamic acid reduces bleeding in coronary surgery without more thrombosis, but that high doses cause seizures.",
    implications: [
      "Use tranexamic acid routinely in cardiac surgery to reduce bleeding and transfusion.",
      "Avoid high doses: seizure risk rises with dose (ATACAS lowered its dose to 50 mg/kg partway through).",
    ],
    verdict: "Held up",
    testOfTime:
      "ATACAS found no increase in death or thrombotic complications (16.7% vs 18.1%), fewer transfusions and less reoperation for bleeding, but more seizures (0.7% vs 0.1%). OPTIMAL then compared high and low doses in cardiac surgery: the high dose modestly reduced transfusion and was non-inferior on a composite safety outcome. In noncardiac surgery, POISE-3 found TXA reduced bleeding.",
    later: [
      { name: "OPTIMAL", year: 2022, pmid: "35881121", finding: "High vs low dose TXA in cardiac surgery: fewer transfusions with high dose; non-inferior on safety." },
      { name: "POISE-3", year: 2022, pmid: "35363452", finding: "TXA in noncardiac surgery: fewer bleeding events; non-inferiority for cardiovascular events not established." },
    ],
  },
  {
    id: "acurasys",
    name: "ACURASYS (neuromuscular blockade in ARDS)",
    pmid: "20843245",
    year: 2010,
    subspecialties: ["Critical Care"],
    n: 340,
    why: "Suggested that 48 hours of cisatracurium early in severe ARDS improves survival; a larger trial did not reproduce it.",
    implications: [
      "Do not use routine neuromuscular blockade in early moderate-to-severe ARDS.",
      "Reserve it for refractory hypoxemia or ventilator dyssynchrony that persists despite sedation and ventilator adjustment, for a limited period.",
    ],
    verdict: "Overturned",
    testOfTime:
      "ACURASYS's survival benefit came from an adjusted analysis (crude 90-day mortality 31.6% vs 40.7%, not significant) in a modest French trial whose control group was deeply sedated. ROSE, about three times larger and with lighter sedation in the control arm, was stopped for futility with no mortality difference. Guidelines now advise against routine early paralysis while allowing it for selected patients.",
    later: [
      { name: "ROSE", year: 2019, pmid: "31112383", finding: "Early 48-h cisatracurium vs usual care with lighter sedation: no difference in 90-day mortality." },
    ],
  },
  {
    id: "relief",
    name: "RELIEF (restrictive vs liberal fluids in abdominal surgery)",
    pmid: "29742967",
    year: 2018,
    subspecialties: ["Perioperative Medicine"],
    n: 3000,
    why: "Showed that overly restrictive perioperative fluids increase acute kidney injury after major abdominal surgery.",
    implications: [
      "Avoid strict fluid restriction around major abdominal surgery; a moderately liberal approach, like RELIEF's liberal arm, is safer for the kidneys.",
      "Give extra fluid for documented hypovolemia rather than by formula, and watch for AKI and wound infection.",
    ],
    verdict: "Held up",
    testOfTime:
      "RELIEF found no difference in disability-free survival at 1 year, but more acute kidney injury (8.6% vs 5.0%) and surgical-site infection with the restrictive regimen. As the largest perioperative fluid trial, it moved enhanced-recovery guidance away from \"as dry as possible\" toward a moderate, balanced approach, and no later trial has challenged it.",
    later: [],
  },
  {
    id: "soap2",
    name: "SOAP II (dopamine vs norepinephrine)",
    pmid: "20200382",
    year: 2010,
    subspecialties: ["Critical Care"],
    n: 1679,
    why: "Established norepinephrine over dopamine as the first-line vasopressor in shock.",
    implications: [
      "Use norepinephrine, not dopamine, as the first-line vasopressor in septic shock.",
      "Dopamine causes more arrhythmias and may increase mortality in cardiogenic shock.",
    ],
    verdict: "Held up",
    testOfTime:
      "SOAP II found no overall mortality difference (52.5% vs 48.5%) but more arrhythmias with dopamine (24% vs 12%) and higher mortality in the cardiogenic shock subgroup. A meta-analysis two years later linked dopamine with higher mortality and more arrhythmias in septic shock. Norepinephrine has been the recommended first-line agent ever since.",
    later: [
      { name: "Dopamine vs norepinephrine meta-analysis", year: 2012, pmid: "22036860", finding: "In septic shock, dopamine was associated with higher mortality and more arrhythmias." },
    ],
  },
  {
    id: "woman",
    name: "WOMAN (tranexamic acid for postpartum hemorrhage)",
    pmid: "28456509",
    year: 2017,
    subspecialties: ["Obstetric Anesthesia", "Resuscitation & Trauma"],
    n: 20060,
    why: "Showed that tranexamic acid given early reduces death from bleeding in postpartum hemorrhage.",
    implications: [
      "Give tranexamic acid 1 g IV as soon as postpartum hemorrhage is diagnosed and within 3 hours of birth, with a second dose if bleeding continues.",
      "Routine prophylactic TXA at every birth is not supported by current evidence.",
    ],
    verdict: "Held up",
    testOfTime:
      "WOMAN reduced death from bleeding (1.5% vs 1.9%), mostly in women treated within 3 hours, with no increase in thromboembolism; WHO now recommends TXA for all postpartum hemorrhage. Prophylaxis is a different question with weaker results: TRAAP and TRAAP2 reduced measured blood loss but not clinically important outcomes, and WOMAN-2 found no reduction in hemorrhage in anemic women giving birth vaginally.",
    later: [
      { name: "TRAAP", year: 2018, pmid: "30134136", finding: "Prophylactic TXA after vaginal birth: no reduction in hemorrhage of 500 mL or more." },
      { name: "TRAAP2", year: 2021, pmid: "33913639", finding: "Prophylactic TXA at cesarean: less calculated blood loss; no fewer hemorrhage-related interventions." },
      { name: "WOMAN-2", year: 2024, pmid: "39461792", finding: "Prophylactic TXA in women with moderate or severe anemia: no reduction in clinical postpartum hemorrhage." },
    ],
  },
  {
    id: "recovery-dex",
    name: "RECOVERY (dexamethasone in COVID-19)",
    pmid: "32678530",
    year: 2020,
    subspecialties: ["Critical Care"],
    n: 6425,
    why: "The first therapy shown to reduce COVID-19 deaths, and a model of fast, pragmatic platform trials.",
    implications: [
      "Give dexamethasone 6 mg daily for up to 10 days to hospitalized COVID-19 patients who need oxygen or ventilation.",
      "Do not give it to patients who don't need oxygen.",
      "Large, simple platform trials can answer urgent questions within months.",
    ],
    verdict: "Held up",
    testOfTime:
      "Dexamethasone reduced 28-day mortality in ventilated patients (29.3% vs 41.4%) and in those on oxygen (23.3% vs 26.2%), with no benefit, and possible harm, in those not needing oxygen. A WHO prospective meta-analysis of seven corticosteroid trials confirmed lower mortality in critically ill patients, and dexamethasone became standard care worldwide within weeks of the result.",
    later: [
      { name: "WHO REACT meta-analysis", year: 2020, pmid: "32876694", finding: "Corticosteroids lowered 28-day mortality in critically ill COVID-19 patients." },
    ],
  },
  {
    id: "enigma-ii",
    name: "ENIGMA-II (nitrous oxide in major surgery)",
    pmid: "25142708",
    year: 2014,
    subspecialties: ["General Anesthesia", "Perioperative Medicine"],
    n: 7112,
    why: "Showed that nitrous oxide does not increase cardiovascular complications in at-risk patients having major surgery.",
    implications: [
      "Nitrous oxide is safe in major noncardiac surgery as far as cardiovascular risk goes.",
      "It increases PONV, so avoid it or add prophylaxis in PONV-prone patients.",
    ],
    verdict: "Held up",
    testOfTime:
      "The first ENIGMA trial had linked 70% nitrous oxide with more complications, and N₂O-induced hyperhomocysteinemia had been proposed as a cause of myocardial ischemia. ENIGMA-II, in more than 7,000 patients, found no difference in death and cardiovascular complications at 30 days and no increase in wound infection, settling the safety question. Falling N₂O use now reflects environmental concerns rather than patient safety.",
    later: [
      { name: "ENIGMA", year: 2007, pmid: "17667565", finding: "Avoiding N₂O (with 80% oxygen) reduced major complications after major surgery." },
    ],
  },
  {
    id: "factt",
    name: "FACTT (conservative vs liberal fluids in lung injury)",
    pmid: "16714767",
    year: 2006,
    subspecialties: ["Critical Care"],
    n: 1000,
    why: "Showed that a conservative fluid strategy in acute lung injury shortens ventilation without harming the kidneys.",
    implications: [
      "Once patients with ARDS are out of shock, aim for an even or negative fluid balance with diuretics and fluid restriction.",
      "Expect more ventilator-free and ICU-free days rather than lower mortality.",
    ],
    verdict: "Held up",
    testOfTime:
      "FACTT's conservative arm had no mortality benefit (25.5% vs 28.4%) but gained about 2.5 ventilator-free days without more dialysis. \"De-resuscitation\" after the initial shock phase is now part of routine ICU care, and later sepsis trials of restricted fluids found neither harm nor benefit on mortality, supporting a cautious default.",
    later: [
      { name: "CLASSIC", year: 2022, pmid: "35709019", finding: "Restricted IV fluids in septic shock: no difference in 90-day mortality." },
      { name: "CLOVERS", year: 2023, pmid: "36688507", finding: "Restrictive (early vasopressor) vs liberal fluids for sepsis-induced hypotension: no difference in 90-day mortality." },
    ],
  },
  {
    id: "proppr",
    name: "PROPPR (1:1:1 vs 1:1:2 transfusion in trauma)",
    pmid: "25647203",
    year: 2015,
    subspecialties: ["Resuscitation & Trauma"],
    n: 680,
    why: "Compared 1:1:1 with 1:1:2 plasma:platelet:red cell transfusion in massive trauma hemorrhage.",
    implications: [
      "In massive hemorrhage, give plasma and platelets early in a high ratio to red cells (aim for 1:1:1).",
      "Balanced early transfusion is the basis of modern massive transfusion protocols.",
    ],
    verdict: "Held up",
    testOfTime:
      "PROPPR found no significant difference in 24-hour or 30-day mortality, but more patients achieved hemostasis and fewer died from exsanguination in the first 24 hours with 1:1:1. Practice moved toward earlier plasma: PAMPer found prehospital plasma during air transport reduced 30-day mortality, while COMBAT, with short urban ground transport, found no benefit.",
    later: [
      { name: "PAMPer", year: 2018, pmid: "30044935", finding: "Prehospital plasma during air medical transport: lower 30-day mortality (23% vs 33%)." },
      { name: "COMBAT", year: 2018, pmid: "30032977", finding: "Plasma-first resuscitation during short urban ground transport: no survival benefit." },
    ],
  },
  {
    id: "annane-steroids",
    name: "Annane trial (hydrocortisone + fludrocortisone in septic shock)",
    pmid: "12186604",
    year: 2002,
    subspecialties: ["Critical Care"],
    n: 300,
    why: "Brought low-dose corticosteroids back to septic shock care.",
    implications: [
      "Consider hydrocortisone (about 200 mg/day) for adults with septic shock who need ongoing vasopressors.",
      "Expect faster shock reversal; a survival benefit is uncertain and may depend on severity and on adding fludrocortisone.",
      "An ACTH stimulation test is no longer used to decide who gets steroids.",
    ],
    verdict: "Mixed",
    testOfTime:
      "Twenty years of trials have split. CORTICUS and ADRENAL (3,800 patients) found faster shock resolution but no mortality benefit, whereas APROCCHSS, which like the original trial added fludrocortisone, found lower 90-day mortality. Guidelines now suggest hydrocortisone for septic shock with ongoing vasopressor needs, mainly for shock reversal; the role of fludrocortisone is still debated.",
    later: [
      { name: "CORTICUS", year: 2008, pmid: "18184957", finding: "Hydrocortisone: faster shock reversal, no mortality benefit, more superinfection." },
      { name: "ADRENAL", year: 2018, pmid: "29347874", finding: "Hydrocortisone infusion in ventilated septic shock: no difference in 90-day mortality; faster shock resolution." },
      { name: "APROCCHSS", year: 2018, pmid: "29490185", finding: "Hydrocortisone plus fludrocortisone: lower 90-day mortality (43% vs 49%)." },
    ],
  },
  {
    id: "master",
    name: "MASTER (epidural for major abdominal surgery)",
    pmid: "11965272",
    year: 2002,
    subspecialties: ["Regional & Acute Pain", "Perioperative Medicine"],
    n: 915,
    why: "Tested whether epidural anesthesia and analgesia reduce major complications after major abdominal surgery.",
    implications: [
      "Epidural analgesia gives better pain control and less respiratory failure after open abdominal surgery, but does not reduce overall mortality or major morbidity.",
      "In laparoscopic surgery on enhanced-recovery pathways, alternatives such as truncal blocks and multimodal analgesia are often preferred.",
    ],
    verdict: "Refined",
    testOfTime:
      "MASTER found no difference in death or major morbidity overall, but less respiratory failure and better pain scores with epidurals. A 2014 meta-analysis of randomized trials suggested epidurals may reduce mortality and pulmonary complications, at the cost of more hypotension. As surgery became less invasive, epidurals moved from routine to selective use, chiefly for open thoracic and abdominal surgery.",
    later: [
      { name: "Epidural meta-analysis", year: 2014, pmid: "24096762", finding: "Epidural analgesia was associated with lower mortality and fewer pulmonary complications, and more hypotension." },
    ],
  },
  {
    id: "esteban-weaning",
    name: "Spanish Lung Failure weaning trial (Esteban)",
    pmid: "7823995",
    year: 1995,
    subspecialties: ["Critical Care"],
    n: 130,
    why: "Showed that a once-daily spontaneous breathing trial weans patients faster than gradually reducing ventilator support.",
    implications: [
      "Screen ventilated patients every day and run a spontaneous breathing trial (T-piece or low pressure support) when they qualify.",
      "Gradually tapering intermittent mandatory ventilation is the slowest way to wean; avoid it.",
      "Pair the breathing trial with a daily sedation interruption.",
    ],
    verdict: "Held up",
    testOfTime:
      "Esteban's group found that once-daily breathing trials led to successful weaning at about three times the rate of IMV weaning and about twice the rate of pressure-support weaning, with multiple daily trials no better than one. Daily screening plus a breathing trial became the backbone of weaning protocols, and the Awakening and Breathing Controlled trial later showed that pairing it with daily sedation interruption improved survival.",
    later: [
      { name: "ABC trial", year: 2008, pmid: "18191684", finding: "Paired daily awakening and breathing trials: more ventilator-free days and lower 1-year mortality." },
    ],
  },
  {
    id: "poise-2-aspirin",
    name: "POISE-2 (perioperative aspirin)",
    pmid: "24679062",
    year: 2014,
    subspecialties: ["Perioperative Medicine"],
    n: 10010,
    why: "Showed that perioperative aspirin doesn't prevent death or MI after noncardiac surgery and increases bleeding.",
    implications: [
      "Do not start aspirin before noncardiac surgery for cardiovascular protection.",
      "In patients already taking it, weigh thrombotic against bleeding risk; continue it after coronary stenting unless bleeding risk is prohibitive.",
    ],
    verdict: "Held up",
    testOfTime:
      "POISE-2 found no difference in death or nonfatal MI (7.0% vs 7.1%) and more major bleeding (4.6% vs 3.8%). A later analysis suggested benefit in patients with a previous PCI, supporting continuation in that group. Perioperative research has since turned to other targets, such as bleeding: POISE-3 found tranexamic acid reduced it.",
    later: [
      { name: "Prior-PCI subgroup", year: 2018, pmid: "29132159", finding: "In patients with a previous PCI, aspirin was associated with fewer deaths or MIs." },
      { name: "POISE-3", year: 2022, pmid: "35363452", finding: "TXA in noncardiac surgery: fewer bleeding events; non-inferiority for cardiovascular events not established." },
    ],
  },
  {
    id: "6s",
    name: "6S (hydroxyethyl starch in severe sepsis)",
    pmid: "22738085",
    year: 2012,
    subspecialties: ["Critical Care"],
    n: 798,
    why: "Showed that modern hydroxyethyl starch increases death and kidney failure in severe sepsis.",
    implications: [
      "Do not use hydroxyethyl starch for resuscitation in sepsis or in critically ill patients.",
      "Use crystalloids, and albumin selectively, instead.",
    ],
    verdict: "Held up",
    testOfTime:
      "6S found higher 90-day mortality (51% vs 43%) and more renal replacement therapy with HES 130/0.42. CHEST, in 7,000 ICU patients the same year, found no mortality difference but more renal replacement therapy. Regulators in Europe and the US restricted HES, and sepsis guidelines recommend against it.",
    later: [
      { name: "CHEST", year: 2012, pmid: "23075127", finding: "HES 130/0.4 vs saline in ICU patients: no difference in 90-day mortality; more renal replacement therapy." },
    ],
  },
  {
    id: "feast",
    name: "FEAST (fluid boluses in African children)",
    pmid: "21615299",
    year: 2011,
    subspecialties: ["Pediatric", "Critical Care"],
    n: 3141,
    why: "Showed that fluid boluses increased mortality in African children with severe febrile illness and impaired perfusion.",
    implications: [
      "Where intensive care isn't available, avoid routine fluid boluses in children with severe febrile illness unless they have hypotensive shock.",
      "In any setting, give fluid in smaller aliquots with frequent reassessment rather than a fixed large volume.",
    ],
    verdict: "Held up",
    testOfTime:
      "FEAST was stopped early when 48-hour mortality was higher with boluses (10.5–10.6% vs 7.3%), overturning a long-held assumption. How far it applies where ventilators and intensive care are available is still debated, but it shifted pediatric and adult guidance toward smaller, reassessed boluses, and later adult trials of restricted fluids found no harm from giving less.",
    later: [
      { name: "CLASSIC", year: 2022, pmid: "35709019", finding: "Restricted IV fluids in adult septic shock: no difference in 90-day mortality." },
      { name: "CLOVERS", year: 2023, pmid: "36688507", finding: "Restrictive vs liberal fluids for sepsis-induced hypotension in adults: no difference in 90-day mortality." },
    ],
  },
  {
    id: "paramedic2",
    name: "PARAMEDIC2 (adrenaline in cardiac arrest)",
    pmid: "30021076",
    year: 2018,
    subspecialties: ["Resuscitation & Trauma"],
    n: 8014,
    why: "The first large placebo-controlled trial of adrenaline (epinephrine) in out-of-hospital cardiac arrest.",
    implications: [
      "Epinephrine remains recommended in cardiac arrest: early for non-shockable rhythms, and after initial defibrillation attempts for shockable ones.",
      "It improves return of circulation and survival, but the gain in survival with a good neurologic outcome is small and uncertain.",
    ],
    verdict: "Held up",
    testOfTime:
      "PARAMEDIC2 found higher 30-day survival with epinephrine (3.2% vs 2.4%) but no significant difference in favorable neurologic outcome (2.2% vs 1.9%), echoing an earlier, smaller Australian placebo-controlled trial. Guidelines kept epinephrine, and attention shifted to timing and to interventions with larger effects, such as bystander CPR and early defibrillation.",
    later: [
      { name: "PACA", year: 2011, pmid: "21745533", finding: "Adrenaline vs placebo: more return of circulation; too small to assess survival to discharge." },
    ],
  },
  {
    id: "inpress",
    name: "INPRESS (individualized intraoperative blood pressure)",
    pmid: "28973220",
    year: 2017,
    subspecialties: ["Perioperative Medicine"],
    n: 298,
    why: "Suggested that keeping intraoperative blood pressure near each patient's own baseline reduces postoperative organ dysfunction.",
    implications: [
      "Avoid prolonged or profound intraoperative hypotension, particularly in high-risk patients.",
      "Individualized targets (such as within 10% of baseline systolic pressure) are reasonable, but no single best target has been proven.",
    ],
    verdict: "Mixed",
    testOfTime:
      "INPRESS found less systemic inflammatory response and organ dysfunction with individualized targets (38% vs 52%) in a small French trial. The much larger POISE-3 blood pressure comparison, which held antihypertensives and used a higher pressure target, found no reduction in major vascular complications. Observational links between hypotension and harm remain strong, but trials have not yet shown that any particular target improves outcomes.",
    later: [
      { name: "POISE-3 blood pressure strategies", year: 2023, pmid: "37094336", finding: "Hypotension-avoidance vs hypertension-avoidance strategy: no difference in major vascular complications." },
    ],
  },
  {
    id: "mind-usa",
    name: "MIND-USA (antipsychotics for ICU delirium)",
    pmid: "30346242",
    year: 2018,
    subspecialties: ["Critical Care"],
    n: 566,
    why: "Showed that haloperidol and ziprasidone don't shorten delirium in the ICU.",
    implications: [
      "Do not use antipsychotics routinely to treat or shorten ICU delirium.",
      "Short-term use for distressing agitation or psychosis is still reasonable.",
      "Focus on prevention: lighter sedation, sleep, early mobilization and family presence.",
    ],
    verdict: "Held up",
    testOfTime:
      "MIND-USA found no difference in days alive without delirium or coma. AID-ICU, a larger placebo-controlled trial of haloperidol, found no significant difference in its primary outcome (days alive and out of hospital at 90 days), although mortality, a secondary outcome, was lower with haloperidol. Guidelines advise against routine antipsychotic treatment of delirium.",
    later: [
      { name: "AID-ICU", year: 2022, pmid: "36286254", finding: "Haloperidol vs placebo for ICU delirium: no significant difference in days alive and out of hospital." },
    ],
  },
  {
    id: "decra",
    name: "DECRA (decompressive craniectomy in TBI)",
    pmid: "21434843",
    year: 2011,
    subspecialties: ["Neuroanesthesia & Neurocritical Care", "Resuscitation & Trauma"],
    n: 155,
    why: "Tested early bifrontal decompressive craniectomy for diffuse TBI with moderately raised intracranial pressure.",
    implications: [
      "Do not use early decompressive craniectomy for moderate, early ICP elevation in diffuse TBI.",
      "As a last-tier option for refractory ICP, craniectomy reduces death but leaves more survivors with severe disability: discuss likely outcomes and the patient's values first.",
    ],
    verdict: "Refined",
    testOfTime:
      "DECRA found craniectomy lowered ICP but led to worse functional outcomes at 6 months. RESCUEicp tested it as last-tier therapy for refractory ICP above 25 mmHg and found much lower mortality (27% vs 49%) but more vegetative state and severe disability. Together they define craniectomy as a salvage option with trade-offs rather than a routine one.",
    later: [
      { name: "RESCUEicp", year: 2016, pmid: "27602507", finding: "Last-tier craniectomy for refractory ICP: lower mortality, more survivors with severe disability." },
    ],
  },
  {
    id: "vasst",
    name: "VASST (vasopressin in septic shock)",
    pmid: "18305265",
    year: 2008,
    subspecialties: ["Critical Care"],
    n: 778,
    why: "Tested whether adding low-dose vasopressin to norepinephrine saves lives in septic shock.",
    implications: [
      "Norepinephrine is first line; vasopressin (up to 0.03 U/min) is a reasonable second agent to reduce the norepinephrine dose.",
      "Do not expect a mortality benefit from vasopressin.",
    ],
    verdict: "Held up",
    testOfTime:
      "VASST found no difference in 28-day mortality (35.4% vs 39.3%), with a hypothesis-generating signal of benefit in less severe shock. VANISH tested early vasopressin as the first agent and found no reduction in kidney failure, although fewer patients received renal replacement therapy (a secondary outcome). Vasopressin is now used as an adjunct to spare norepinephrine, not as a survival therapy.",
    later: [
      { name: "VANISH", year: 2016, pmid: "27483065", finding: "Early vasopressin vs norepinephrine: no difference in kidney-failure-free days." },
    ],
  },
  {
    id: "cesar",
    name: "CESAR (referral for ECMO)",
    pmid: "19762075",
    year: 2009,
    subspecialties: ["Critical Care", "Cardiothoracic & Vascular"],
    n: 180,
    why: "The first modern trial to support transferring adults with severe respiratory failure to an ECMO centre.",
    implications: [
      "Optimize conventional care first: low tidal volume, PEEP, prone positioning and, where indicated, neuromuscular blockade.",
      "If severe hypoxemia or hypercapnia persists, contact an ECMO-capable centre early; some of the benefit may come from specialist centre care rather than ECMO itself.",
    ],
    verdict: "Mixed",
    testOfTime:
      "CESAR randomized referral, not ECMO: only about three-quarters of referred patients actually received ECMO, and control care was not protocolized. EOLIA tested ECMO directly and found lower 60-day mortality (35% vs 46%) that missed statistical significance, partly because many control patients crossed over to rescue ECMO; a Bayesian reanalysis suggested a high probability of benefit. ECMO is now a recommended rescue for selected patients with severe ARDS in experienced centres.",
    later: [
      { name: "EOLIA", year: 2018, pmid: "29791822", finding: "Early ECMO in very severe ARDS: 60-day mortality 35% vs 46% (not significant), with 28% crossover." },
      { name: "EOLIA Bayesian reanalysis", year: 2018, pmid: "30347031", finding: "High posterior probability that ECMO lowered mortality." },
    ],
  },
  {
    id: "crash-steroids",
    name: "MRC CRASH (corticosteroids after head injury)",
    pmid: "15474134",
    year: 2004,
    subspecialties: ["Neuroanesthesia & Neurocritical Care", "Resuscitation & Trauma"],
    n: 10008,
    why: "Showed that corticosteroids increase mortality after significant head injury.",
    implications: ["Do not give corticosteroids to treat traumatic brain injury."],
    verdict: "Held up",
    testOfTime:
      "CRASH was stopped early when 2-week mortality was higher with methylprednisolone (21.1% vs 17.9%); 6-month follow-up confirmed more deaths and no less disability. Steroids for TBI, once widely used, disappeared from practice, and guidelines recommend against them.",
    later: [
      { name: "CRASH 6-month results", year: 2005, pmid: "15936423", finding: "The excess mortality with corticosteroids persisted at 6 months." },
    ],
  },
  {
    id: "smart",
    name: "SMART (balanced crystalloids vs saline)",
    pmid: "29485925",
    year: 2018,
    subspecialties: ["Critical Care"],
    n: 15802,
    why: "A 15,802-patient pragmatic trial that made balanced crystalloids the default ICU fluid.",
    implications: [
      "Balanced crystalloids (lactated Ringer's, Plasma-Lyte) are a reasonable default for ICU resuscitation.",
      "Any benefit is small; saline remains acceptable and may be preferred in traumatic brain injury.",
    ],
    verdict: "Refined",
    testOfTime:
      "SMART found a small reduction in the composite of death, new dialysis or persistent kidney dysfunction (14.3% vs 15.4%) in a single-centre cluster-crossover design. Two large blinded trials, BaSICS and PLUS, found no significant mortality difference, and a 2022 meta-analysis estimated a modest relative reduction with a high probability of some benefit. Balanced fluids are a sensible default, but the effect is small.",
    later: [
      { name: "BaSICS", year: 2021, pmid: "34375394", finding: "Balanced solution vs saline: no difference in 90-day mortality." },
      { name: "PLUS", year: 2022, pmid: "35041780", finding: "Plasma-Lyte 148 vs saline: no difference in 90-day mortality." },
      { name: "Meta-analysis", year: 2022, pmid: "38319180", finding: "Across trials, balanced crystalloids probably reduce mortality slightly." },
    ],
  },
  {
    id: "epanic",
    name: "EPaNIC (early vs late parenteral nutrition)",
    pmid: "21714640",
    year: 2011,
    subspecialties: ["Critical Care"],
    n: 4640,
    why: "Showed that withholding parenteral nutrition for the first week of critical illness speeds recovery.",
    implications: [
      "Don't start supplemental parenteral nutrition early just to meet calorie targets when enteral feeding falls short; in well-nourished patients it can wait about a week.",
      "Earlier parenteral nutrition is still considered for severely malnourished patients.",
    ],
    verdict: "Held up",
    testOfTime:
      "Late parenteral nutrition led to faster discharge from the ICU and fewer infections. PEPaNIC found the same in critically ill children, and trials of higher early calorie delivery found no benefit. Together they moved ICU nutrition toward modest early feeding rather than full early calorie targets.",
    later: [
      { name: "PEPaNIC", year: 2016, pmid: "26975590", finding: "Withholding parenteral nutrition for a week in critically ill children: fewer new infections, shorter ICU stay." },
    ],
  },
  {
    id: "florali",
    name: "FLORALI (high-flow nasal oxygen)",
    pmid: "25981908",
    year: 2015,
    subspecialties: ["Critical Care"],
    n: 310,
    why: "Put high-flow nasal oxygen on the map for acute hypoxemic respiratory failure.",
    implications: [
      "High-flow nasal oxygen is a reasonable first-line support for non-hypercapnic acute hypoxemic respiratory failure.",
      "Watch closely for failure: delaying intubation is a risk with any noninvasive support.",
    ],
    verdict: "Refined",
    testOfTime:
      "FLORALI's primary outcome, intubation, was not significantly different (38% vs 47% vs 50%), and its mortality benefit was a secondary finding, yet high-flow oxygen was quickly adopted. COVID-19 trials then tested it at scale: it reduced intubation compared with conventional oxygen, and helmet NIV did not beat it on days free of respiratory support, though it reduced intubation. Guidelines now suggest high-flow over conventional oxygen for acute hypoxemic failure.",
    later: [
      { name: "HENIVOT", year: 2021, pmid: "33764378", finding: "Helmet NIV vs high-flow in COVID-19: no difference in respiratory-support-free days; fewer intubations with helmet." },
      { name: "HiFlo-COVID", year: 2021, pmid: "34874419", finding: "High-flow vs conventional oxygen in severe COVID-19: less intubation, faster recovery." },
    ],
  },
  {
    id: "prowess",
    name: "PROWESS (activated protein C in sepsis)",
    pmid: "11236773",
    year: 2001,
    subspecialties: ["Critical Care"],
    n: 1690,
    why: "Led to approval of the first drug for sepsis, which was withdrawn when its benefit could not be reproduced.",
    implications: [
      "Activated protein C is no longer available; there is no approved anti-inflammatory drug for sepsis.",
      "A single trial stopped early for benefit, with a protocol amended partway through, should not be treated as definitive.",
    ],
    verdict: "Overturned",
    testOfTime:
      "PROWESS reported 28-day mortality of 24.7% vs 30.8% and drotrecogin alfa was approved in 2001. Later trials in less severe sepsis and in children showed no benefit and more bleeding, and PROWESS-SHOCK found no benefit in septic shock. The drug was withdrawn worldwide in 2011 when those results came in.",
    later: [
      { name: "PROWESS-SHOCK", year: 2012, pmid: "22616830", finding: "Drotrecogin alfa in septic shock: no reduction in 28-day mortality (26.4% vs 24.2%)." },
    ],
  },
  {
    id: "early-mobility",
    name: "Early physical and occupational therapy (Schweickert)",
    pmid: "19446324",
    year: 2009,
    subspecialties: ["Critical Care"],
    n: 104,
    why: "Showed that physical and occupational therapy from the first days of mechanical ventilation improves functional recovery.",
    implications: [
      "Combine sedation interruption with early, progressive physical and occupational therapy in ventilated patients.",
      "Increase intensity gradually and individually rather than pushing maximal early mobilization for everyone.",
    ],
    verdict: "Refined",
    testOfTime:
      "In Schweickert's trial, 59% vs 35% of patients returned to independent function by hospital discharge, and early mobility became part of the ICU \"ABCDEF\" bundle. TEAM, a much larger trial, found that pushing early active mobilization beyond usual care did not increase days alive and out of hospital and caused more adverse events. Early rehabilitation remains standard; very intensive early mobilization is not proven.",
    later: [
      { name: "TEAM", year: 2022, pmid: "36286256", finding: "Increased early active mobilization vs usual care: no difference in days alive and out of hospital; more adverse events." },
    ],
  },
  {
    id: "oscillate",
    name: "OSCILLATE (high-frequency oscillation in ARDS)",
    pmid: "23339639",
    year: 2013,
    subspecialties: ["Critical Care"],
    n: 548,
    why: "Ended the use of early high-frequency oscillatory ventilation in adults with ARDS.",
    implications: [
      "Do not use high-frequency oscillation as a routine or early strategy in adults with ARDS.",
      "Conventional lung-protective ventilation with adequate PEEP and prone positioning remains the standard.",
    ],
    verdict: "Held up",
    testOfTime:
      "OSCILLATE was stopped early when in-hospital mortality was higher with oscillation (47% vs 35%), and OSCAR, published alongside it, found no benefit. Together they moved high-frequency oscillation in adults from rescue therapy to rarely used, and guidelines recommend against routine use.",
    later: [
      { name: "OSCAR", year: 2013, pmid: "23339638", finding: "High-frequency oscillation vs usual ventilation in UK adults: no difference in 30-day mortality." },
    ],
  },
  {
    id: "sup-icu",
    name: "SUP-ICU (stress ulcer prophylaxis)",
    pmid: "30354950",
    year: 2018,
    subspecialties: ["Critical Care"],
    n: 3298,
    why: "Questioned routine stress ulcer prophylaxis for everyone in the ICU.",
    implications: [
      "Give stress ulcer prophylaxis to patients at high risk of bleeding, particularly those on invasive mechanical ventilation.",
      "It does not reduce mortality; stop it when the risk factors resolve.",
    ],
    verdict: "Refined",
    testOfTime:
      "SUP-ICU found pantoprazole did not change 90-day mortality (31.1% vs 30.4%), with fewer clinically important GI bleeds as a secondary finding. REVISE, in 4,821 ventilated patients, found a clear reduction in clinically important upper GI bleeding (1.0% vs 3.5%) with no effect on mortality or pneumonia. The result is a targeted rather than universal approach.",
    later: [
      { name: "REVISE", year: 2024, pmid: "38875111", finding: "Pantoprazole in ventilated patients: less clinically important upper GI bleeding; no difference in mortality." },
    ],
  },
];

export const LANDMARKS_BY_ID: Record<string, Landmark> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
