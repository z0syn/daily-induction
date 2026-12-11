# Daily Induction

One anesthesiology or critical care article a day, either a **Recent** paper from the past week on PubMed or a **Historical** landmark trial worth knowing. Each one is summarized, labeled by subspecialty and comes with practice implications. Landmark trials also say how they have stood the test of time. There's a reading streak and an archive of past days.

**Live:** https://z0syn.github.io/daily-induction/

**On your phone:** open the link, then on iPhone tap Share → *Add to Home Screen*, or on Android tap ⋮ → *Add to Home screen* / *Install app*. It opens full-screen like an app.

Every push to `main` rebuilds and redeploys the site through GitHub Actions (`.github/workflows/deploy.yml`).

## Run it

```powershell
npm install
npm run dev        # http://localhost:5173
```

Other scripts: `npm test` (unit tests), `npm run build` (static site in `dist/`), `npm run preview` (serve the build).

The build is a static site with relative paths, so `dist/` can be hosted anywhere (GitHub Pages, Netlify, a folder on a server). Once hosted, it can be installed to a phone or desktop home screen as an app (it ships a web manifest).

## How it works

**Finding the article.** On first open each day the app queries PubMed (NCBI E-utilities, free, no key) for records added in the previous 7 days from:

- anesthesia journals: Anesthesiology, BJA, A&A, Anaesthesia, RAPM, J Clin Anesth, EJA, CJA, Paediatr Anaesth, IJOA, JCVA, J Neurosurg Anesthesiol, AAS, ACCPM, Minerva Anestesiol
- critical care journals: CCM, ICM, Crit Care, Ann Intensive Care, J Crit Care, Resuscitation, PCCM, Neurocrit Care
- NEJM, JAMA, Lancet, BMJ, JAMA Surg, JAMA Intern Med, Chest, Lancet Respir Med and AJRCCM, only when the title/abstract mentions an anesthesia or ICU topic

Editorials, letters, comments, errata, case reports and retractions are excluded. Each candidate is scored (stronger study design, major journal, your subspecialty focus, plus a stable per-day tie-break) and the best unused one becomes that day's article. An article is never shown twice. If you skip days, the missed days (up to 30) are filled in the next time you open the app so the archive has no gaps.

The query lives in `src/lib/pubmed.ts` and the journal lists in `src/lib/taxonomy.ts`.

**Historical days.** By default, Wednesdays and Sundays feature a landmark trial instead of a recent paper. Settings can change this to weekly, every other day, or off. The 48 trials, from ARMA and TRICC to PROSEVA, CRASH-2, POISE, GAS and REGAIN, are curated in `src/lib/landmarks.ts`. Each comes with:

- *why it's a landmark*
- *practice implications* as of today
- a *test of time* verdict: Held up, Refined, Mixed or Overturned. A short account of what later trials found comes with it, with PubMed links to those trials.

Every PubMed ID in that file was checked against PubMed. Historical days take the next trial not yet shown, with your subspecialty focus first. Once all 48 have been shown, every day is a recent paper.

**Summaries.** Every article gets *key points* pulled directly from the abstract (question, design, strongest result sentences, conclusion): no API key, nothing invented. Optionally, add your own Anthropic API key in Settings and Claude (`claude-opus-5-5`) writes a structured summary of today's article (question, design, findings, why it matters, limitations, practice implications). Past days get a button to generate one. The key is stored only in your browser and sent only to api.anthropic.com.

Cost: each summary sends roughly 1,000 input tokens and gets back roughly 600–2,000 output tokens (including thinking), about 2–5¢ at Opus 5.5 prices ($4 / $20 per million tokens). At one article a day that is about $1 a month. Summaries are saved, so reopening one is free.

**Practice implications.** Historical days use the curated notes. For recent papers with a Claude summary, Claude writes them from the abstract. Without one, the app quotes the authors' own sentence about practice, if the abstract has one. It adds a rule of thumb for how much weight that kind of study can carry (`src/lib/practice.ts`).

**Labels.** Rules in `src/lib/taxonomy.ts` and `src/lib/labels.ts` assign:

- subspecialties (primary first): Critical Care, Cardiothoracic & Vascular, Pediatric, Obstetric, Regional & Acute Pain, Chronic Pain, Neuroanesthesia & Neurocritical Care, Airway, Perioperative Medicine, Resuscitation & Trauma, Ambulatory, Transplant, or General Anesthesia
- study design and a 1–5 evidence tier (meta-analysis → RCT → prospective → observational → review/preclinical)
- population (adult, pediatric, neonatal, obstetric, older adults, animal/lab)
- topics (sepsis, ventilation/ARDS, delirium, transfusion, AKI, PONV, AI…) and drugs mentioned
- sample size, when the abstract states it clearly

The archive groups by date, subspecialty, design, topic or population, and filters by Recent/Historical, subspecialty, read state or saved.

**Streak.** A day counts when its article is marked read *on that day*. Reading an older day still counts toward your total ("read late") but not the streak. Every 7 days in a row earns a streak freeze (max 2), which automatically covers one missed day. Today never breaks a streak until it's over. Logic and tests: `src/lib/streak.ts`.

## Data

Everything (history, streak, notes, saved articles, settings) is stored in the browser's `localStorage`. Use **Settings → Export backup / Import backup** to move it between browsers or devices; backups never include the API key.

## Caveats

- Labels and key points are rule-based and sometimes wrong, especially for unusual abstracts.
- The landmark notes reflect the evidence as of 2026; guidelines change.
- AI summaries are generated from the abstract only and can contain errors.
- Nothing here is medical advice; read the paper.
