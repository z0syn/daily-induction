// Label definitions. Rules match against lower-cased title / abstract / keywords.
// Title matches weigh more than abstract matches (see labels.ts).

export interface Rule {
  name: string;
  /** Short hue key used for chip colour in the UI. */
  hue: number;
  patterns: RegExp[];
  /** Journals (NLM abbreviation, lower case) that imply this label on their own. */
  journals?: string[];
}

export const SUBSPECIALTIES: Rule[] = [
  {
    name: "Critical Care",
    hue: 200,
    patterns: [
      /\bintensive care\b/, /\bicu\b/, /\bcritically ill\b/, /\bcritical illness\b/, /\bsepsis\b/, /\bseptic\b/,
      /\bards\b/, /acute respiratory distress/, /\bmechanical(ly)? ventilat/, /\bvasopressor/, /\becmo\b/,
      /extracorporeal membrane/, /\bpicu\b/, /\bnicu\b/, /\bcritical care\b/, /\bshock\b/, /\brespiratory failure\b/,
    ],
    journals: [
      "crit care med", "intensive care med", "am j respir crit care med", "crit care", "ann intensive care",
      "j crit care", "pediatr crit care med", "lancet respir med", "chest",
    ],
  },
  {
    name: "Cardiothoracic & Vascular",
    hue: 350,
    patterns: [
      /\bcardiac surg/, /\bcardiopulmonary bypass\b/, /\bcoronary artery bypass\b/, /\bcabg\b/, /\bvalve (replacement|repair|surgery)\b/,
      /\btavi\b/, /\btavr\b/, /\btransc?atheter aortic/, /\btransesophageal echo/, /\btee\b/, /\bthoracic surg/,
      /\bone-lung ventilation\b/, /\blung resection\b/, /\bthoracotomy\b/, /\baortic (surgery|aneurysm|dissection)\b/,
      /\bvascular surg/, /\bcarotid endarterectomy\b/, /\bheart surgery\b/, /\bcardiothoracic\b/,
    ],
    journals: ["j cardiothorac vasc anesth"],
  },
  {
    name: "Pediatric",
    hue: 45,
    patterns: [
      /\bchild(ren)?\b/, /\bpaediatric/, /\bpediatric/, /\binfants?\b/, /\bneonat/, /\bpreterm\b/, /\badolescents?\b/,
      /\bpicu\b/, /\bnicu\b/, /\btonsillectomy\b/, /\bcongenital heart/,
    ],
    journals: ["paediatr anaesth", "pediatr crit care med"],
  },
  {
    name: "Obstetric Anesthesia",
    hue: 320,
    patterns: [
      /\bobstetric/, /\bc(a)?esarean\b/, /\bc(a)?esarean (section|delivery)\b/, /\blabou?r analgesia\b/, /\blabou?r epidural/,
      /\bparturients?\b/, /\bpregnan/, /\bpostpartum\b/, /\bpre-?eclampsia\b/, /\bpuerper/, /\bmaternal\b/,
    ],
    journals: ["int j obstet anesth"],
  },
  {
    name: "Regional & Acute Pain",
    hue: 140,
    patterns: [
      /\bnerve block/, /\bplane block/, /\bregional an(a)?esthesia\b/, /\bperipheral nerve\b/, /\bspinal an(a)?esthesia\b/,
      /\bepidural\b/, /\bneuraxial\b/, /\binterscalene\b/, /\bfemoral nerve\b/, /\badductor canal\b/, /\berector spinae\b/,
      /\bquadratus lumborum\b/, /\btransversus abdominis\b/, /\bpostoperative pain\b/, /\bacute pain\b/,
      /\bparavertebral\b/, /\bintertransverse\b/, /\bbrachial[- ]plexus\b/, /\bfascial plane\b/, /\bperineural\b/,
      /\b(pecs|serratus|rectus sheath|ilioinguinal|popliteal|sciatic|genicular|ipack|supraclavicular|infraclavicular|axillary|saphenous|pericapsular|pengo?) (nerve )?blocks?\b/,
      /\bpostoperative analgesia\b/, /\bmultimodal analgesia\b/,
      /\bopioid consumption\b/, /\bopioid-sparing\b/, /\blocal an(a)?esthetic/, /\bliposomal bupivacaine\b/,
    ],
    journals: ["reg anesth pain med"],
  },
  {
    name: "Chronic Pain Medicine",
    hue: 100,
    patterns: [
      /\bchronic pain\b/, /\bneuropathic pain\b/, /\bspinal cord stimulat/, /\blow back pain\b/, /\bradiofrequency ablation\b/,
      /\bfibromyalgia\b/, /\b(persistent|chronic) post-?surgical pain\b/, /\bcomplex regional pain\b/,
      /\bmigraine\b/, /\bopioid use disorder\b/,
    ],
    journals: ["pain", "pain med", "j pain"],
  },
  {
    name: "Neuroanesthesia & Neurocritical Care",
    hue: 265,
    patterns: [
      /\bcraniotomy\b/, /\btraumatic brain injury\b/, /\btbi\b/, /\bintracranial (pressure|hypertension|hemorrhage|haemorrhage)\b/,
      /\bsubarachnoid\b/, /\bstroke\b/, /\bthrombectomy\b/, /\bspine surgery\b/, /\bspinal surgery\b/, /\bneurosurg/,
      /\bcerebral (oxygenation|perfusion|blood flow|autoregulation)\b/, /\bneuromonitoring\b/, /\bstatus epilepticus\b/,
      /\bbrain death\b/, /\bneurocritical\b/,
    ],
    journals: ["j neurosurg anesthesiol", "neurocrit care"],
  },
  {
    name: "Airway Management",
    hue: 180,
    patterns: [
      /\bintubation\b/, /\blaryngoscop/, /\bvideolaryngoscop/, /\bairway\b/, /\bextubation\b/, /\btracheal tube\b/,
      /\bendotracheal\b/, /\bsupraglottic\b/, /\blaryngeal mask\b/, /\bpreoxygenation\b/, /\bapneic oxygenation\b/,
      /\bhigh-flow nasal\b/, /\btracheostomy\b/, /\bfront-of-neck\b/, /\bhypoxaemia during\b/,
    ],
  },
  {
    name: "Perioperative Medicine",
    hue: 25,
    patterns: [
      /\bperioperative\b/, /\bpostoperative (complications?|outcomes?|mortality|delirium|acute kidney|myocardial)\b/,
      /\bpreoperative\b/, /\bnoncardiac surgery\b/, /\bnon-cardiac surgery\b/, /\bmyocardial injury after\b/,
      /\benhanced recovery\b/, /\beras\b/, /\bprehabilitation\b/, /\bfrailty\b/, /\bpostoperative nausea\b/, /\bponv\b/,
      /\bsurgical patients\b/, /\bmajor surgery\b/, /\bhip fracture\b/, /\bafter surgery\b/, /\bpostoperative\b/,
      /\bsurgical (mortality|outcomes?|risk)\b/,
    ],
  },
  {
    name: "Resuscitation & Trauma",
    hue: 5,
    patterns: [
      /\bcardiac arrest\b/, /\bcardiopulmonary resuscitation\b/, /\bcpr\b/, /\bresuscitation\b/, /\bdefibrillat/,
      /\bout-of-hospital\b/, /\bin-hospital cardiac\b/, /\btrauma\b/, /\bhemorrhagic shock\b/, /\bhaemorrhagic shock\b/,
      /\bmassive transfusion\b/, /\bpost-cardiac arrest\b/, /\btargeted temperature\b/,
    ],
    journals: ["resuscitation"],
  },
  {
    name: "Ambulatory Anesthesia",
    hue: 60,
    patterns: [/\bambulatory\b/, /\bday-case\b/, /\bday surgery\b/, /\boutpatient surg/, /\bsame-day discharge\b/, /\boffice-based\b/],
  },
  {
    name: "Transplant",
    hue: 290,
    patterns: [/\btransplant/, /\borgan donor/, /\bgraft (failure|function|dysfunction)\b/],
  },
];

export const GENERAL_ANESTHESIA = "General Anesthesia";

export const TOPICS: Rule[] = [
  { name: "Sepsis & Shock", hue: 0, patterns: [/\bsepsis\b/, /\bseptic\b/, /\bshock\b/, /\bvasopressor/, /\bnorepinephrine\b/, /\bvasopressin\b/] },
  {
    name: "Ventilation & ARDS",
    hue: 200,
    patterns: [/\bards\b/, /acute respiratory distress/, /\bmechanical(ly)? ventilat/, /\bpeep\b/, /\btidal volume\b/, /\bweaning\b/, /\bprone position/, /\bdriving pressure\b/, /\bhigh-flow nasal\b/, /\bnoninvasive ventilation\b/],
  },
  { name: "Delirium & Cognition", hue: 270, patterns: [/\bdelirium\b/, /\bcognitive (dysfunction|decline|impairment)\b/, /\bneurocognitive\b/, /\bdementia\b/] },
  { name: "Hemodynamics & Fluids", hue: 350, patterns: [/\bhypotension\b/, /\bhemodynamic/, /\bhaemodynamic/, /\bfluid (therapy|resuscitation|balance|responsiveness)\b/, /\bcrystalloid/, /\balbumin\b/, /\bblood pressure\b/, /\bcardiac output\b/] },
  { name: "Transfusion & Coagulation", hue: 10, patterns: [/\btransfusion\b/, /\bred blood cell/, /\bcoagul/, /\btranexamic\b/, /\bbleeding\b/, /\bblood loss\b/, /\bpostpartum ha?emorrhage\b/, /\bviscoelastic\b/, /\banticoagul/, /\bplatelet/, /\bprothrombin complex\b/, /\bfibrinogen\b/] },
  { name: "Acute Kidney Injury", hue: 30, patterns: [/\bacute kidney injury\b/, /\baki\b/, /\brenal replacement\b/, /\bdialysis\b/, /\bcrrt\b/] },
  { name: "Opioids & Analgesia", hue: 120, patterns: [/\bopioid/, /\bmorphine\b/, /\bfentanyl\b/, /\bhydromorphone\b/, /\boxycodone\b/, /\bremifentanil\b/, /\bmethadone\b/, /\bbuprenorphine\b/, /\banalges/] },
  { name: "PONV", hue: 80, patterns: [/\bpostoperative nausea\b/, /\bponv\b/, /\bantiemetic/] },
  { name: "Neuromuscular Blockade", hue: 220, patterns: [/\bneuromuscular block/, /\bsugammadex\b/, /\bneostigmine\b/, /\brocuronium\b/, /\bresidual (paralysis|neuromuscular)\b/, /\bsuccinylcholine\b/] },
  { name: "Sedation", hue: 250, patterns: [/\bsedation\b/, /\bsedative/, /\bdexmedetomidine\b/, /\bpropofol\b/, /\bremimazolam\b/, /\bmidazolam\b/] },
  { name: "Ultrasound & POCUS", hue: 190, patterns: [/\bultrasound\b/, /\bultrasonograph/, /\bpocus\b/, /\bechocardiograph/, /\bpoint-of-care\b/] },
  { name: "AI & Prediction", hue: 280, patterns: [/\bmachine learning\b/, /\bartificial intelligence\b/, /\bdeep learning\b/, /\bprediction model\b/, /\bpredictive model\b/, /\blarge language model/, /\bneural network\b/, /\brisk score\b/] },
  { name: "Safety & Quality", hue: 40, patterns: [/\bpatient safety\b/, /\bmedication error/, /\bquality improvement\b/, /\badverse event/, /\bhandover\b/, /\bhandoff\b/, /\bchecklist\b/, /\bnear miss/] },
  { name: "Education & Wellbeing", hue: 160, patterns: [/\bresidents?\b/, /\btrainees?\b/, /\bresidency\b/, /\bsimulation\b/, /\bburnout\b/, /\bwell-?being\b/, /\bworkforce\b/, /\bcurricul/, /\beducation\b/] },
  { name: "Infection", hue: 100, patterns: [/\binfection\b/, /\bantibiotic/, /\bantimicrobial/, /\bpneumonia\b/, /\bsurgical site infection\b/, /\bbacteremia\b/, /\bcovid/, /\binfluenza\b/] },
  { name: "Nutrition & Metabolism", hue: 50, patterns: [/\bnutrition\b/, /\benteral\b/, /\bparenteral\b/, /\bglucose\b/, /\bglycemic\b/, /\bhyperglyc/, /\binsulin\b/] },
  { name: "Equity & Outcomes Research", hue: 300, patterns: [/\bdisparit/, /\bequity\b/, /\brace and ethnicity\b/, /\bsocioeconomic\b/, /\bsex differences\b/, /\bgender\b/] },
  { name: "Environmental Sustainability", hue: 130, patterns: [/\bcarbon footprint\b/, /\bgreenhouse\b/, /\bsustainab/, /\benvironmental impact\b/, /\bdesflurane\b.*\benvironment/] },
];

/** Drugs worth surfacing as their own chips, matched case-insensitively. */
export const DRUGS: string[] = [
  "propofol", "ketamine", "esketamine", "dexmedetomidine", "remimazolam", "midazolam", "etomidate", "sevoflurane",
  "desflurane", "isoflurane", "nitrous oxide", "xenon", "lidocaine", "bupivacaine", "ropivacaine", "chloroprocaine",
  "fentanyl", "remifentanil", "sufentanil", "morphine", "hydromorphone", "methadone", "buprenorphine", "oxycodone",
  "sugammadex", "neostigmine", "rocuronium", "succinylcholine", "cisatracurium", "tranexamic acid", "norepinephrine",
  "vasopressin", "epinephrine", "phenylephrine", "angiotensin ii", "dobutamine", "milrinone", "levosimendan",
  "hydrocortisone", "dexamethasone", "methylprednisolone", "ondansetron", "magnesium", "acetaminophen", "paracetamol",
  "ibuprofen", "ketorolac", "gabapentin", "pregabalin", "heparin", "albumin", "vitamin c", "thiamine", "esmolol",
  "landiolol", "clonidine", "haloperidol", "melatonin", "nitric oxide", "oxytocin", "carbetocin", "glp-1",
  "semaglutide", "tirzepatide",
];

export const SUBSPECIALTY_NAMES = [...SUBSPECIALTIES.map((r) => r.name), GENERAL_ANESTHESIA];

export function hueFor(label: string): number {
  const rule = [...SUBSPECIALTIES, ...TOPICS].find((r) => r.name === label);
  if (rule) return rule.hue;
  if (label === GENERAL_ANESTHESIA) return 170;
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

/** Journals that get a small bump when choosing the article of the day. */
export const HIGH_IMPACT_JOURNALS = new Set([
  "n engl j med", "jama", "lancet", "bmj", "jama surg", "jama intern med", "lancet respir med",
  "anesthesiology", "br j anaesth", "anaesthesia", "intensive care med", "am j respir crit care med", "crit care med",
]);

export const ANESTHESIA_JOURNALS = [
  "Anesthesiology", "Br J Anaesth", "Anesth Analg", "Anaesthesia", "Reg Anesth Pain Med", "J Clin Anesth",
  "Eur J Anaesthesiol", "Can J Anaesth", "Paediatr Anaesth", "Int J Obstet Anesth", "J Cardiothorac Vasc Anesth",
  "J Neurosurg Anesthesiol", "Acta Anaesthesiol Scand", "Anaesth Crit Care Pain Med", "Minerva Anestesiol",
];

/** Every article from these journals is a candidate. */
export const CRITICAL_CARE_JOURNALS = [
  "Crit Care Med", "Intensive Care Med", "Crit Care", "Ann Intensive Care", "J Crit Care", "Resuscitation",
  "Pediatr Crit Care Med", "Neurocrit Care",
];

/**
 * Only articles that mention an anesthesia / ICU topic are candidates from these journals:
 * general medical journals, and respiratory journals that also publish a lot of
 * outpatient pulmonology and oncology.
 */
export const TOPIC_FILTERED_JOURNALS = [
  "N Engl J Med", "JAMA", "Lancet", "BMJ", "JAMA Surg", "JAMA Intern Med", "Chest", "Lancet Respir Med",
  "Am J Respir Crit Care Med",
];

/** Terms (title/abstract) that make an article in a topic-filtered journal relevant. */
export const TOPIC_FILTER_TERMS = [
  "anesthesia", "anaesthesia", "anesthetic", "anaesthetic", "intensive care", "ICU", "critically ill", "critical illness",
  "sepsis", "septic shock", "mechanical ventilation", "mechanically ventilated", "respiratory distress syndrome",
  "acute respiratory failure", "extracorporeal membrane oxygenation", "cardiac arrest", "resuscitation", "intubation",
  "extubation", "noninvasive ventilation", "high-flow nasal", "vasopressor", "perioperative", "postoperative",
];

/** Journals whose name alone signals critical care (used for labeling). */
export const CRITICAL_CARE_LABEL_JOURNALS = [...CRITICAL_CARE_JOURNALS, "Chest", "Lancet Respir Med", "Am J Respir Crit Care Med"];

/** Titles that mark non-research items PubMed hasn't typed yet. */
export const NON_RESEARCH_TITLE =
  /\b(case report|a case of|erratum|corrigendum|correction to|retraction|retracted|declaration|editorial|commentary|in reply|reply to|response to|letter to the editor|in memoriam|obituary|viewpoint)\b/i;
