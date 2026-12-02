---
layout: cover
background: https://cover.sli.dev
---

# 02 - WCAG, RGAA and the law

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Read** a WCAG 2.2 criterion: principle, guideline, number, level
- **List** what WCAG 2.2 adds to 2.1
- **Tell** who must comply in Europe and in France, and what to publish
- **Run** a mini RGAA audit: sample, tests, C / NC / NA, compliance rate
- **Share** the work across a project: design, development, QA, content

---

# WCAG — the technical reference

- Written by the **W3C** / **WAI** (Web Accessibility Initiative)
- **WCAG 2.2** (October 2023): testable **success criteria**
- Also published as **ISO/IEC 40500**
- Next to it: **ARIA** (roles and states, chapter 09), ATAG (authoring
  tools), UAAG (browsers)

```text
2.4.7  Focus Visible  (AA)
│ │ └─ criterion 7
│ └─── guideline 4: Navigable
└───── principle 2: Operable
```

- Open the **Understanding** page of a criterion: intent, examples, failures

---

# Four principles — POUR

| Principle | The content must be… | Examples |
|---|---|---|
| **P**erceivable | perceived by some sense | text alternatives, captions, contrast |
| **O**perable | usable with any input | keyboard, enough time, no flashes |
| **U**nderstandable | readable and predictable | language, consistent navigation, error help |
| **R**obust | read by assistive technologies | valid roles, names, states |

- Each principle holds **guidelines**; each guideline holds **criteria**

---

# Three levels — A, AA, AAA

| Level | Means | Example |
|---|---|---|
| **A** | minimum: without it, some users are **blocked** | 1.1.1 Non-text Content |
| **AA** | the level **the law requires** (includes A) | 1.4.3 Contrast (Minimum), 4.5:1 |
| **AAA** | excellence, not always achievable | 1.4.6 Contrast (Enhanced), 7:1 |

- Conformance is **per page** and all or nothing: one AA failure, the page
  is not AA
- The W3C does not recommend AAA as a requirement for whole sites

---

# WCAG 2.2 — what is new

| Criterion | Level | In short |
|---|---|---|
| **2.4.11** Focus Not Obscured (Minimum) | AA | a sticky header does not hide the focus |
| **2.5.7** Dragging Movements | AA | drag and drop has a click alternative |
| **2.5.8** Target Size (Minimum) | AA | targets at least 24 × 24 CSS px, or spaced |
| **3.2.6** Consistent Help | A | help is at the same place on each page |
| **3.3.7** Redundant Entry | A | do not ask the same data twice |
| **3.3.8** Accessible Authentication (Minimum) | AA | no cognitive test to log in; paste allowed |

- Also new at AAA: 2.4.12, 2.4.13, 3.3.9
- **4.1.1 Parsing** is removed (obsolete)

<style>
table { font-size: 0.8em; }
</style>

---

# Europe — two directives, one standard

<div style="display: flex; gap: 2em;">
<div>

### Directive 2016/2102

- The **public sector**: websites and mobile apps
- Applies since 2019–2021

</div>
<div>

### European Accessibility Act — 2019/882

- The **private sector**: e-commerce, banking, transport, e-books,
  telecoms
- Applies since **28 June 2025**
- Micro-enterprises providing services (< 10 people, ≤ €2M) are exempt

</div>
</div>

- Technical reference for both: **EN 301 549**, which includes WCAG AA for
  the web

---

# France — RGAA 4.1.2

<div style="display: flex; gap: 2em;">
<div>

- *Référentiel général d'amélioration de l'accessibilité*
- The French method to **test WCAG 2.1 AA**
- **106 criteria**, **13 themes**, each criterion split into **tests**
- Not WCAG 2.2 yet: apply the 2.2 additions as good practice —
  **RGAA 5**, based on WCAG 2.2, is announced

</div>
<div>

| # | Theme | # | Theme |
|---|---|---|---|
| 1 | Images | 8 | Mandatory elements |
| 2 | Frames | 9 | Structure |
| 3 | Colours | 10 | Presentation |
| 4 | Multimedia | 11 | Forms |
| 5 | Tables | 12 | Navigation |
| 6 | Links | 13 | Consultation |
| 7 | Scripts | | |

</div>
</div>

<style>
table { font-size: 0.8em; }
</style>

<!--
Check before each session whether RGAA 5 (WCAG 2.2 based) has been
published, and adapt this slide.
-->

---

# France — who, what to publish, sanctions

<div style="display: flex; gap: 2em;">
<div>

### Who (loi 2005-102, art. 47)

- **Public sector** and bodies with a public service mission
- Companies with a turnover above **€250 million**
- EAA products and services (loi 2023-171): controlled by the **DGCCRF**
  and sector authorities

</div>
<div>

### What to publish

1. An **accessibility statement**: *totalement*, *partiellement* or *non
   conforme*, the audit results, the exemptions, a contact
2. A **multi-year plan** (*schéma pluriannuel*, 3 years)
3. **Yearly action plans**

- Controlled by **Arcom**: formal notice, then fines, renewable

</div>
</div>

<!--
Fine amounts changed in 2023 (ordonnance 2023-859): check the current
figures on accessibilite.numerique.gouv.fr before quoting them.
-->

---

# How an RGAA audit works

1. **Sample** of pages: home, contact, legal notice, accessibility
   statement, plus pages for each type and each key user journey
2. For each page, each **criterion**: run its **tests**
3. Result per criterion: **C** (compliant), **NC** (non-compliant),
   **NA** (not applicable)
4. A criterion is **C** for the site only if it is C or NA on **every page**
5. **Compliance rate** = C / (C + NC) — NA excluded
6. Write the **statement**: 100 % *totalement*, ≥ 50 % *partiellement*,
   < 50 % *non conforme*

<!--
Workshop 02 runs this on Encore with a reduced list of criteria.
-->

---

# An audit line — what a finding looks like

```html
<!-- ❌ index.html — the field has no label -->
<input type="search" placeholder="Search by event">

<!-- ✅ -->
<label for="q">Search by event</label>
<input type="search" id="q">
```

| Page | Criterion | Result | Fix |
|---|---|---|---|
| My tickets | RGAA 11.1 — **WCAG 1.3.1, 4.1.2** | NC | add a `<label>` |
| My tickets | RGAA 8.5 — **WCAG 2.4.2** | C | — |
| My tickets | RGAA 4.1 — **WCAG 1.2.x** | NA | no video |

<style>
table { font-size: 0.85em; }
</style>

---

# Everyone's job

| Phase | Who | Examples |
|---|---|---|
| **Design** | UX / UI | contrast, focus style, targets, reading order |
| **Development** | devs | semantics, keyboard, names, ARIA |
| **Recipe / QA** | testers | keyboard pass, screen reader, tools |
| **Content** | editors | headings, alt text, link text, plain language |
| **Product** | PO, PM | in the backlog and the Definition of Done |

- Fixing after release costs **far more**: design, code and tests again
- Lawsuits exist (Robles v. Domino's, 2019), but the lasting argument is
  **quality**

---

# Checklist — standards and audit

| ✅ Do | ❌ Avoid |
|---|---|
| Target **WCAG 2.2 AA** | Stopping at level A |
| Cite the criterion with each finding | "Not accessible" with no reference |
| Audit a **representative sample** | Auditing the home page only |
| Exclude NA from the rate | Counting NA as compliant |
| Publish and update the statement | Claiming "fully compliant" without audit |
| Include accessibility from design | Fixing it at the end |

---

# Quiz — WCAG, RGAA and the law

**An audit gives 40 C, 20 NC and 46 NA. What is the compliance rate?**

- A) 38 %
- B) 50 %
- C) 67 %
- D) 81 %

<v-click>

**Answer: C** — 40 / (40 + 20) ≈ 67 %: NA are excluded. *Partiellement conforme*.

</v-click>

---

# Quiz — WCAG, RGAA and the law

**Which criterion is new in WCAG 2.2?**

- A) 1.1.1 Non-text Content
- B) 2.4.7 Focus Visible
- C) 2.5.8 Target Size (Minimum)
- D) 1.4.3 Contrast (Minimum)

<v-click>

**Answer: C** — 2.5.8 (AA): targets of at least 24 × 24 CSS pixels, or enough spacing.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 02 — A mini RGAA audit

workshops/02_rgaa_audit/

<!--
40 min, no code. Each finding: page, RGAA criterion, WCAG number, C/NC/NA,
fix. The findings feed workshops 03 to 10.
-->
