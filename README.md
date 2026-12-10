# Daily Induction

One new anesthesiology or critical care research article a day: found on PubMed, summarized, labeled by subspecialty, with a reading streak and an archive of past days.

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

**Summaries.** Every article gets *key points* pulled directly from the abstract (question, design, strongest result sentences, conclusion): no API key, nothing invented. Optionally, add your own Anthropic API key in Settings and Claude (`claude-opus-5-5`) writes a structured summary of today's article (question, design, findings, why it matters, limitations); past days get a button to generate one. The key is stored only in your browser and sent only to api.anthropic.com. Expect a few cents per summary.

**Labels.** Rules in `src/lib/taxonomy.ts` and `src/lib/labels.ts` assign:

- subspecialties (primary first): Critical Care, Cardiothoracic & Vascular, Pediatric, Obstetric, Regional & Acute Pain, Chronic Pain, Neuroanesthesia & Neurocritical Care, Airway, Perioperative Medicine, Resuscitation & Trauma, Ambulatory, Transplant, or General Anesthesia
- study design and a 1–5 evidence tier (meta-analysis → RCT → prospective → observational → review/preclinical)
- population (adult, pediatric, neonatal, obstetric, older adults, animal/lab)
- topics (sepsis, ventilation/ARDS, delirium, transfusion, AKI, PONV, AI…) and drugs mentioned
- sample size, when the abstract states it clearly

The archive groups by date, subspecialty, design, topic or population, and filters by subspecialty, read state or saved.

**Streak.** A day counts when its article is marked read *on that day*. Reading an older day still counts toward your total ("read late") but not the streak. Every 7 days in a row earns a streak freeze (max 2), which automatically covers one missed day. Today never breaks a streak until it's over. Logic and tests: `src/lib/streak.ts`.

## Data

Everything (history, streak, notes, saved articles, settings) is stored in the browser's `localStorage`. Use **Settings → Export backup / Import backup** to move it between browsers or devices; backups never include the API key.

## Caveats

- Labels and key points are rule-based and sometimes wrong, especially for unusual abstracts.
- AI summaries are generated from the abstract only and can contain errors.
- Nothing here is medical advice; read the paper.
