---
layout: cover
background: https://cover.sli.dev
---

# 00 - Introduction

---

# Round table

<div style="display: flex; gap: 2em;">
<div>

### Tell us

- **Who** you are, your **role**: front-end, back-end, mobile, full-stack, architect…
- Your **stack**: languages, frameworks, hosting
- What you **already do** for the environment in your code, if anything
- What you **expect** from these three days

</div>
<div>

### And two questions

- How old is the **phone** in your pocket? The **laptop** in front of you?
- What is the **heaviest page** — or the slowest endpoint — of your current project?

</div>
</div>

<!--
Two minutes each, no more. Write the ages of the devices on the board: chapter 01 comes back to them. Write down the heaviest pages and endpoints: they make good examples during chapters 03 and 04. Write down the expectations: come back to them in the retro of day 3.
-->

---

# Objectives of the training

At the end of the three days, you will be able to:

- **Explain** where the footprint of a digital service comes from — mostly
  **making the devices** — and how code drives it
- **Apply** the **RGESN** 2024 to a project: pick the criteria, gather the evidence
- **Measure** a page, a journey, a service: devtools, **EcoIndex**, **GreenFrame**,
  and read the scores critically
- **Fix** the front-end, the back-end and the mobile side of an app, and
  prove each fix with a test and a measure
- **Industrialise** it: linter, budgets and measures in the **CI**, a Definition of Done
- **Assess** the compliance of a service and prepare its **eco-design statement**

<!--
Six verbs, one per day-part. The final questionnaire mirrors them.
-->

---

# Three days

| | Chapter | Workshop |
|---|---|---|
| **Day 1** | **00** — Introduction | — |
| | **01** — Stakes, RGESN and SCI | **01** — The RGESN scope of Trailhead |
| | **02** — Measuring | **02** — A baseline of Trailhead |
| | **03** — Front-end (first part) | — |
| **Day 2** | **03** — Front-end (end) | **03** — A sober front-end |
| | **04** — Back-end, data and infrastructure | **04** — A sober API |
| | **05** — Mobile | **05** — An offline-first PWA, and profiling |
| **Day 3** | **06** — Industrialising | **06** — Eco-design in the CI |
| | **07** — Compliance | **07** — The RGESN grid and the action plan |
| | **08** — Conclusion · retro | — |

<style>
table { font-size: 0.75em; }
td, th { padding-top: 0.2em !important; padding-bottom: 0.2em !important; }
</style>

<!--
9:00 to 17:30 each day. Day 1 ends in the middle of chapter 03: stop after the JavaScript part, the morning of day 2 finishes the chapter and starts workshop 03. Workshops 03 and 04 are the longest (about 2 h 30 each): protect them. If time runs out, shorten the guided profiling of workshop 05, never 03 or 04.
-->

---

# Prerequisites

<div style="display: flex; gap: 2em;">
<div>

### Required

- A **developer** background: JavaScript / TypeScript, HTTP, SQL basics
- **Node.js 24** and **npm** — `node -v`, `npm -v`
- A recent **Chrome** (or Chromium): devtools, Lighthouse
- **Git**, and a code editor

</div>
<div>

### Optional

- **Docker** — to run **SonarQube** with the creedengo plugins, or **GreenFrame**
- **Android Studio** and/or **Xcode** — for the guided profiling of workshop 05
- The **GreenIT-Analysis** browser extension — EcoIndex in the devtools
- An **old phone**: the best test device there is

</div>
</div>

<!--
Check the setup at the first break, not at workshop 03: `node -v` must print v24, and `npm ci` in workshops/03_frontend must work. No Docker? Nothing blocks: SonarQube and GreenFrame are shown, not required.
-->

---

# How the training runs — and how it is evaluated

<div style="display: flex; gap: 2em;">
<div>

### Teaching methods

- Short **theory** blocks, always with figures and their **source**
- **Seven workshops**: two guided ones on day 1, code on day 2 and 3
- **One app** all along: **Trailhead**, fixed layer by layer
- Each code workshop: **tests** go from **red to green**, and a **measure** before/after
- Digital course materials: slides, workshops, solutions

</div>
<div>

### Evaluation

- **Before** — a self-assessment questionnaire, to calibrate the session
- **During** — the workshops: `npm test` from **red to green**, the grids
  and measures of the guided ones
- **After** — a **final questionnaire** mirroring the self-assessment

</div>
</div>

<!--
Make sure everyone filled in the self-assessment. Every figure of the deck has its source: when a participant quotes another one, compare the scopes before arguing.
-->

---

# Trailhead, the red-thread app

A catalogue of **hiking trails** — and **deliberately not eco-designed**.

<div style="display: flex; gap: 2em;">
<div>

### What it does

- A **list** of trails, with a search
- A **trail page**: photo, map, video, reviews
- An **About** page with an FAQ
- "**Near me**": the trails around you

</div>
<div>

### How it is built

- **Vue** + **Vite** for the front-end
- **Fastify** + **node:sqlite** for the API
- **TypeScript** run natively by Node 24
- **Vitest** + Testing Library for the tests
- ~2,000 trails, ~40,000 reviews, a year of access logs

</div>
</div>

<br />

> Every workshop fixes **one layer**: front-end (03), back-end (04), mobile (05), CI (06).

<!--
The starter of each workshop is the solution of the previous one: nobody is left behind if a workshop is not finished. The anti-patterns are realistic: each one has been seen in real projects.
-->

---

# The workshops, chained

| Workshop | Starts from | Fixes |
|---|---|---|
| **03** — Front-end | the baseline | images, fonts, `moment`/`lodash`, iframes, polling, FAQ |
| **04** — Back-end | solution of 03 | pagination, N+1, index, compression, cache, purge |
| **05** — Mobile | solution of 04 | PWA, offline, batch sync, geolocation, code splitting |
| **06** — CI | solution of 05 + a few traps | linter, bundle budget, EcoIndex in GitHub Actions |

<br />

```bash
cd workshops/03_frontend
npm ci
npm test
```

<style>
table { font-size: 0.8em; }
</style>

<!--
`npm test` is red in every starter: that is the goal of the workshop. The solutions folder has the worked answer, with the same tests, green.
-->

---

# A word on figures

The footprint of digital technology is **estimated**, not measured.

- Every study has a **scope**: which devices, which networks, which data
  centres — in the country or abroad?
- Every study has **impact categories**: carbon only, or also metals, water,
  energy?
- Figures **move** as methods improve: the ADEME–Arcep study went from 2.5 %
  to 4.4 % of France's carbon footprint between its 2022 and 2025 editions,
  mostly by counting the data centres abroad that serve French users

<br />

> Quote the **order of magnitude** and the **source**, never a figure alone.
> The same holds for **your** measures: tool, conditions, date.

<!--
This slide saves the three days from sterile debates. The two editions are not contradictory: the second one widens the scope. Developers love precise numbers: insist that the protocol of a measure matters as much as the number (chapter 02).
-->
