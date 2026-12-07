# Workshop 02 — A mini RGAA audit

> Audit Encore the way an RGAA auditor does, on a small scale: a sample of two
> pages, 18 criteria, a result per criterion and per page, a compliance rate, and
> a list of issues to hand to the developers — you, from workshop 03 on.

**Duration**: 40 min (25 min to test, 15 min for the rate and the issues) · **Chapter**: 02 — WCAG, RGAA and the law

## Goal

Chapter 02 — Run the RGAA method end to end, on a reduced list of criteria:

- **Sample**: the pages you audit, and why those
- **Criterion → test → result**: C (compliant), NC (non-compliant), NA (not applicable)
- **Site result**: a criterion is C only if it is C or NA on **every** page
- **Compliance rate** = C / (C + NC), NA excluded — and the statement it leads to
- **An issue line** a developer can act on: page, WCAG, RGAA, fix

No code, nothing to run `verify` on. RGAA 4.1.2 is based on WCAG 2.1 AA.

## Setup

```bash
cd workshops/02_rgaa_audit
npx serve .
```

Keep at hand: your screen reader (workshop 01), the devtools (*Elements →
Accessibility* pane, the colour picker shows contrast ratios), and the
[RGAA 4.1.2 criteria](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/)
in a tab: each criterion has its tests and lists the WCAG criteria it covers.

The app is the starter of workshop 03: it **looks fine**. Audit it **in the
browser first**; open the source only to confirm what you found.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Fix the sample, copy the grid | this README | 2 pages × 18 criteria, empty |
| 2 | Test each criterion on each page | `index.html`, `create.html` | Every cell is C, NC or NA |
| 3 | Compute the site result and the rate | the grid | One rate, one statement level |
| 4 | Write the issues table | a text file | Each NC has at least one issue line |
| 5 | *(Bonus)* Draft the statement | a text file | Status, non-compliances, contact |

## Steps

### 1. The sample and the grid

A real sample holds the home page, contact, legal notice, the accessibility
statement, plus one page per template and per key user journey. Encore has two
pages, one per journey: **My tickets** (`index.html`) and **Book a ticket**
(`create.html`). Both are in the sample.

Copy this grid — or fill it in right here, on the workshops site: it stays in
your browser.

:::worksheet[grid]
| RGAA | What you test | WCAG | Tickets | Book | Site |
|---|---|---|---|---|---|
| 1.1 | Each informative image has a text alternative | 1.1.1 | | | |
| 3.1 | Information is not given by colour alone | 1.4.1 | | | |
| 3.2 | Text / background contrast is enough (4.5:1, 3:1 large) | 1.4.3 | | | |
| 5.6 | In each data table, column and row headers are declared (`th`) | 1.3.1 | | | |
| 6.1 | Each link is explicit (its text, or its context) | 2.4.4 | | | |
| 6.2 | Each link has a name | 2.4.4, 4.1.2 | | | |
| 7.3 | Each script-driven control works with the keyboard | 2.1.1 | | | |
| 7.5 | Status messages are rendered to assistive tech | 4.1.3 | | | |
| 8.3 | The default language is declared | 3.1.1 | | | |
| 8.5 | The page has a title | 2.4.2 | | | |
| 8.6 | The title is relevant (says which page) | 2.4.2 | | | |
| 9.1 | Information is structured by relevant headings | 1.3.1 | | | |
| 9.2 | The document structure is coherent (header, nav, main, footer) | 1.3.1 | | | |
| 10.7 | The focus is visible on each focusable element | 2.4.7 | | | |
| 10.11 | No horizontal scroll at 320 px wide | 1.4.10 | | | |
| 11.1 | Each form field has a label | 1.3.1, 3.3.2, 4.1.2 | | | |
| 11.5 | Related fields are grouped (`fieldset`) | 1.3.1 | | | |
| 12.7 | A skip link to the main content exists | 2.4.1 | | | |
:::

→ **Done when** the grid is in your notes, the two page columns empty.

### 2. Test each criterion

Go theme by theme, both pages each time. How to test, fast:

- **1.1** — devtools Accessibility pane on each `<img>` (and each image-only link
  or button): is there a name? An image alone in a link must say where it goes.
- **3.1** — is anything understood only by its colour (a dot, a red border)? Turn
  on *Rendering → Emulate vision deficiencies → Achromatopsia*.
- **3.2** — colour picker on the grey texts, the header links, the footer.
- **5.6** — is there a table, visually? Is it a `<table>`? Are its headers `<th>`?
  On a page with no data table: NA.
- **6.1, 6.2** — list the links (NVDA + F7, VO + U). A link with no name at all
  fails 6.2. A link is explicit (6.1) by its text, **or** by its context (its
  sentence, paragraph, list item). Debate *"Read more"*.
- **7.3** — mouse aside: Tab to every control and activate it with Enter / Space.
- **7.5** — type in the search, submit the form: is the message that appears
  announced, without the focus moving to it?
- **8.3, 8.5, 8.6** — the `<html>` tag, and the browser tab title.
- **9.1** — the headings list of your screen reader, or the devtools.
- **9.2** — the landmarks list (D in NVDA, M in Orca, the rotor).
- **10.7** — Tab through the page: can you always see where the focus is?
- **10.11** — devtools device toolbar, 320 px wide (or zoom to 400 %).
- **11.1** — Accessibility pane on each field: a name, from a `<label>` (or
  `aria-label`, `aria-labelledby`, `title`)? A `placeholder` is not a label in the RGAA.
- **11.5** — radio buttons, a set of checkboxes, a postal address: in a `fieldset`?
- **12.7** — the first Tab of the page: a *"Skip to content"* link?

**Check it**: for each NC, write one sentence of evidence — what, where. An NC
you cannot justify is not an NC.

→ **Done when** each of the 36 cells holds C, NC or NA.

### 3. The site result and the rate

1. **Site** column: C if the criterion is C or NA on both pages, NC if it is NC on
   at least one, NA if NA on both.
2. Count the C and the NC of the **Site** column.
3. Rate = C / (C + NC). NA are left out.
4. The statement: 100 % *totalement conforme*, ≥ 50 % *partiellement conforme*,
   < 50 % *non conforme*.

→ **Done when** you have one percentage and one of the three words.

### 4. The issues table

The grid says **what** fails; developers need **how to fix it**. One line per
issue (an issue on both pages is one line):

:::worksheet[issues]
| # | Issue | Page | WCAG | RGAA | Fix |
|---|---|---|---|---|---|
| 1 | The page language is not declared | both | 3.1.1 (A) | 8.3 | `<html lang="en">` |
:::

Aim for 10 lines. Then sort them: what **blocks** a task first (a control you
cannot reach, a form you cannot fill), then what slows it down.

→ **Done when** every NC of the grid is covered by at least one line, each with a
fix concrete enough to apply without asking you.

### 5. *(Bonus)* The accessibility statement

Draft the statement Encore would publish today: the status (step 3), the
standard (RGAA 4.1.2), the audited pages, the list of non-compliances, a contact
to report a problem, and the recourse (the Défenseur des droits).

## Definition of Done

**It works**

- [ ] The grid: 18 criteria × 2 pages, every cell C, NC or NA
- [ ] A site column, a rate, a statement level
- [ ] An issues table, at least 10 lines, each with WCAG, RGAA and a fix

**By hand, mouse aside**

- [ ] You tested 7.3, 10.7 and 12.7 with the keyboard only
- [ ] You tested 9.1, 9.2 and 11.1 with a screen reader or the Accessibility pane

**You can explain**

- [ ] Why NA is left out of the rate, and what counting it as C would hide
- [ ] Why one NC page makes the criterion NC for the whole site
- [ ] Why *"Read more"* can be C under 6.1 and still worth fixing
- [ ] Why a `placeholder` is not a label

## Going further

- Compute the **average rate per page** too (the mean of each page's
  C / (C + NC)): the RGAA statement can show it beside the global rate. Why is it higher?
- Open the full list of 106 criteria: which ones would be NA on Encore? (Theme
  4, multimedia, is a good start.)
- Sort your issues by **impact** rather than by level: an A failure that is
  cosmetic vs an AA one that blocks the form.

## Useful links

- [RGAA 4.1.2 — criteria and tests](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/)
- [RGAA — audit method and sample](https://accessibilite.numerique.gouv.fr/methode/echantillon/)
- [RGAA — accessibility statement template](https://accessibilite.numerique.gouv.fr/obligations/declaration-accessibilite/)
- [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/)
