---
layout: cover
background: https://cover.sli.dev
---

# 07 - Compliance

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Fill** the RGESN grid, criterion by criterion, with **evidence**
- **Re-measure** a service with the protocol of its baseline
- **Read** the gap **honestly**: what improved, what did not, what is not seen
- **Prepare** the technical elements of the **eco-design statement**
- **Build** an action plan sorted by **impact** and **effort**

---

# Three days, now prove it

- Workshop **01**: the criteria that **apply** to Trailhead
- Workshop **02**: the **baseline**, the protocol, the budgets
- Workshops **03 to 06**: the **fixes**, with tests
- Workshop **07**: the **evidence** — and what is left

<br />

> A criterion is **compliant** when **someone else** can check it.

<!--
The whole chapter is about evidence. Ask the room: if an auditor arrived tomorrow, what would you show them for the images?
-->

---

# The grid, per criterion

| Column | What goes in it |
|---|---|
| **Applicable** | yes / no — and **why not** |
| **Status** | compliant, non-compliant, not applicable |
| **Evidence** | a **measure**, a **test**, a **config** line, a **file** path |
| **Action** | what to do next — or how it **stays** compliant |
| **Effort / impact** | S, M, L / low, medium, high |

<style>
table { font-size: 0.8em; }
</style>

<!--
The columns of rgesn-grid.csv in workshop 07. The official RGESN evaluation sheet has the same logic: one line per criterion, a status, a justification.
-->

---

# What counts as evidence

<div style="display: flex; gap: 2em;">
<div>

### Strong — automated

- A **test**: "a list page runs at most two SQL queries"
- A **budget** in the CI: `npm run budget`
- A **lint** rule: creedengo, zero warnings
- A **workflow**: `.github/workflows/eco-budget.yml`

</div>
<div>

### Acceptable — manual

- A **measure** before → after, with its protocol
- A **config** line: `file:line`
- A **screenshot** of a profiler, dated

### Not evidence

- "We did the images"

</div>
</div>

<!--
Automated evidence also keeps the criterion compliant over time: it fails when someone breaks it. That is the link with chapter 06.
-->

---

# Be strict

- **Half done** is **non-compliant** — the remaining half is the action
- **Not applicable** needs a **reason**: "no video" is one, "too hard" is not
- **One page** fixed is not the **service**: check the scope
- A criterion met **by accident** is fragile: add a check

<br />

| Criterion (summary) | Status | Evidence |
|---|---|---|
| Images are in a light format and sized | compliant | test *card images use picture*; `/trails/1` photo 1.1 MB PNG → 28 kB AVIF |
| No autoplay | compliant | test *video has no autoplay*; creedengo `avoid-autoplay` |
| Retention of the data is defined | compliant | `purgeAccessLogs`, 30 days; its test |
| Supported old devices are listed and tested | **non-compliant** | browserslist set, no test on a real old device |

<style>
table { font-size: 0.7em; }
</style>

<!--
The image figures come from the README of workshop 07; your own measures replace them. The deck quotes no criterion number: use the numbers of the official 2024 grid in the workshop.
-->

---

# Re-measure, same protocol

```bash
node scripts/measure-url.mjs http://localhost:3000/ http://localhost:3000/trails/1 http://localhost:3000/about --top 5
node scripts/measure-url.mjs http://localhost:3001/ http://localhost:3001/trails/1 http://localhost:3001/about --top 5
```

- **3000**: after the workshops — **3001**: the baseline, side by side
- **Same** pages, conditions, repeats, tool of reference as workshop 02
- A **changed** protocol makes the comparison **void**

| Page | Baseline | After | Gap | Budget |
|---|---|---|---|---|
| Home — transferred | … | … | … | met / not met |
| Home — requests | … | … | … | met / not met |

<style>
table { font-size: 0.75em; }
</style>

<!--
Left blank on purpose: the group fills it with its own figures. If GreenFrame was run in workshop 02, run the same scenario again.
-->

---

# What the page tools cannot see

Check what you fixed **beyond** the page:

- **Server** — SQL queries per list page (the query counter), response sizes
  with and without `Accept-Encoding`, a **304** on a second visit
- **Data** — rows in `access_logs` before and after the purge
- **Offline** — the trail page and a queued review with the network **off**
- **Device** — CPU time on a throttled profile, requests while **idle**

<br />

> The EcoIndex of the home did not move when we removed the polling — the
> **idle** requests did.

<!--
These checks are the evidence of the Back-end and Architecture families: no page tool gives them. Most are already tests from workshops 04 and 05.
-->

---

# An honest reading

<div style="display: flex; gap: 2em;">
<div>

### Improved

- By **how much**, with the **spread** of the runs
- A gain **smaller** than the spread is **not** a gain

### Not improved, or worse

- A **new** request: the service worker, the manifest
- A page nobody **touched**

</div>
<div>

### Not seen

- The **manufacturing** of the devices, the **hosting**
- The **traffic**: how often each page is used
- The **rebound**: a faster app, used **more**

</div>
</div>

<br />

> Never "**x % of CO₂ saved**" from an EcoIndex: it is an indicator of a page,
> not the footprint of a service.

<!--
The three lists of workshop 07, step 3. The rebound question for Trailhead: a lighter app used more by hikers is probably fine — the service is useful. The question is whether the extra use replaces something heavier or adds to it.
-->

---

# The eco-design statement

What an organisation publishes about a service, like the accessibility statement.

<div style="display: flex; gap: 2em;">
<div>

### The technical elements — the team

- The **scope** and the **functional unit**
- The criteria: **compliant**, **non-compliant**, **not applicable** — the **score**
- The **measures**, with their **protocol**
- The **plan** for what is not met

</div>
<div>

### The rest — the organisation

- The **strategy**, the governance
- The **person** in charge, the **date**
- The **update** frequency

</div>
</div>

<br />

> The online tool of the RGESN helps fill it in, and exports it.

<!--
The value is not the score: it is the plan. A low score with a credible plan beats a high score nobody maintains.
-->

---

# The score

```text
score = compliant criteria ÷ applicable criteria
```

- **Not applicable** criteria are **excluded** — so each exclusion must be argued
- A score is a **snapshot**: it goes down when the service grows without care
- Compare a service with **itself** over time, not with another one

<!--
Check the exact scoring rule of the official 2024 evaluation sheet before quoting it: the principle (compliant over applicable) is the one to remember.
-->

---

# The action plan: impact × effort

| | **Low effort** | **High effort** |
|---|---|---|
| **High impact** | **do now** | **plan it**: owner, deadline |
| **Low impact** | when passing by | **say so — and do not do it** |

<br />

For each action:

- an **owner** — dev, ops, product
- a **deadline**
- **how you will know** it is done — a test, a budget line, a measure

<style>
table { font-size: 0.85em; }
</style>

<!--
Impact is judged on the functional unit times the traffic: a small gain on the home page beats a big one on a page nobody visits.
-->

---

# Trailhead — what is left

| Action | Impact | Effort | Owner | Proof |
|---|---|---|---|---|
| Test on a 6-year-old Android phone | high | S | dev | a dated test report |
| Prerender the About page | medium | S | dev | EcoIndex static vs client |
| Carbon intensity of the hosting region | medium | M | ops | the region and its grid figure |
| Shut down staging at night | medium | S | ops | scheduler config |
| Remove the video from the trail page? | high | S | **product** | analytics: play rate |

<style>
table { font-size: 0.75em; }
</style>

<!--
An example plan: the solution of workshop 07 has its own. The last line is a product decision: eco-design ends up questioning features, which is the most effective lever.
-->

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 07 — The RGESN grid and the action plan

workshops/07_compliance/

`workshops/07_compliance`

<!--
2 h. 45 min of grid, 30 min of re-measure, 20 min of honest reading, 25 min of plan and statement. Run the solution of 06 on port 3000 and the baseline on port 3001. Debrief: each group reads its three honest lists, then its first two actions.
-->
