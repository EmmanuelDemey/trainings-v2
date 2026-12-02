# Workshop 02 — A mini RGAA audit — the solution

> The expected audit of `workshops/02_rgaa_audit/` (the starter of workshop 03):
> the grid, the rate, and the issues each later workshop fixes.

No code to diff. The audit was done on the source and in Chrome with the
keyboard, NVDA and the devtools. Contrast ratios are computed with the WCAG
formula on the colours of `style.css`.

## Sample

`index.html` (*My tickets*: search, filters, list of bookings, statistics, details)
and `create.html` (*Book a ticket*: the form). One page per user journey.

## The grid

| RGAA | Criterion (short) | Tickets | Book | Site | Evidence |
|---|---|---|---|---|---|
| 1.1 | Informative images have an alternative | NC | NC | **NC** | The logo `<img>`, sole content of the home link, has no `alt` (both pages); the cancel icons, sole content of the cancel controls, have none either |
| 3.1 | Not by colour alone | NC | NC | **NC** | Tickets: confirmed / waiting list is a green / amber dot, nothing else. Book: a field in error only turns its border red |
| 3.2 | Text contrast | NC | NC | **NC** | Grey `#9ca3af`: 2.54:1 on white (result count, hints), 2.32:1 on the footer's `#f1f5f9`. Header links `#93c5fd` on `#1d4ed8`: 3.72:1, at 15px normal weight |
| 5.6 | Table headers declared | NC | NA | **NC** | The statistics table's header row is `<td>`s in a `<tbody>`. (The list of bookings is not a `<table>` at all — see issue 10) |
| 6.1 | Links explicit | C | C | **C** | *"Read more"* is explicit by its context: the banner's sentence names the phone wallet. The nav links say where they go |
| 6.2 | Each link has a name | NC | NC | **NC** | The logo link: its only content is an `<img>` without `alt`, so it has no name |
| 7.3 | Scripts usable with the keyboard | NC | C | **NC** | Tickets: *Book a ticket*, the cancel icons and the dialog's *Close* are clickable `<div>`s, out of the tab order. Book: native controls only |
| 7.5 | Status messages rendered | NC | NC | **NC** | Tickets: *"5 bookings shown"* changes as you type, silently. Book: the success message is plain text, not announced |
| 8.3 | Default language | NC | NC | **NC** | `<html>` without `lang` |
| 8.5 | Page has a title | C | C | **C** | `<title>` present |
| 8.6 | Title relevant | NC | NC | **NC** | *"Encore"* on both: does not say which page |
| 9.1 | Headings | NC | NC | **NC** | Tickets: no `<h1>` (*My tickets* is a `<div>`), one stray `<h4>`. Book: no heading at all |
| 9.2 | Document structure | NC | NC | **NC** | No `<header>`, `<nav>`, `<main>`, `<footer>`: all `<div>`s |
| 10.7 | Focus visible | NC | NC | **NC** | `*:focus { outline: none; }`, nothing in its place |
| 10.11 | Reflow at 320 px | NC | NC | **NC** | `.content { width: 960px }`: 640 px of horizontal scroll at 320 px |
| 11.1 | Fields labelled | NC | NC | **NC** | Tickets: the search field only has a `placeholder` (the filter checkboxes are fine). Book: the *Event* select has no label at all, the other fields rely on a `placeholder` or a loose `<span>`; the radios have no label |
| 11.5 | Related fields grouped | C | NC | **NC** | Tickets: the filters are in a `<fieldset>` + `<legend>`. Book: *Event*, *Ticket type*, *Your details* are `<div class="group">` |
| 12.7 | Skip link | NC | NC | **NC** | The first Tab lands on the search field (`tabindex="3"`); no skip link anywhere |

## The rate

- Site: **2 C** (6.1, 8.5), **16 NC**, 0 NA.
- Compliance rate = 2 / (2 + 16) = **11.1 %** → ***non conforme*** (< 50 %).
- Per page (bonus): Tickets 3 C / 15 NC = 16.7 %; Book 3 C / 14 NC = 17.6 % (5.6
  is NA there); average **17.2 %**. Higher than the global rate: a criterion
  passed on one page counts here, not in the site column.

A rate of 5 % or 20 % is fine if every NC is justified: the point is the method,
not the number. A learner who marks 6.1 NC (*"Read more"* out of context) gets
1 / 18 = 5.6 %: still *non conforme*.

## The issues

| # | Issue | Page | WCAG | RGAA | Fix | Workshop |
|---|---|---|---|---|---|---|
| 1 | No `lang`; same title on both pages | both | 3.1.1 (A), 2.4.2 (A) | 8.3, 8.6 | `<html lang="en">`, `<title>My tickets - Encore</title>` | 03 |
| 2 | No landmarks; nav links not a list, current page by class only | both | 1.3.1 (A) | 9.2, 12.6 | `<header>`, `<nav aria-label="Main menu"><ul>…`, `aria-current="page"`, `<main>`, `<footer>` | 03 |
| 3 | No `<h1>`, an `<h4>` without `<h2>` | both | 1.3.1 (A), 2.4.6 (AA) | 9.1 | `<h1>` per page, *Bookings* / *Statistics* as `<h2>` | 03 |
| 4 | Logo link without a name | both | 1.1.1 (A), 2.4.4 (A) | 1.1, 6.2 | `alt="Encore - home"` | 04 |
| 5 | *Book a ticket*, *Close*, cancel: clickable `<div>`s | Tickets | 2.1.1 (A), 4.1.2 (A) | 7.1, 7.3 | `<a href="create.html">`, `<button>`s | 04 |
| 6 | Cancel icon without a name; five identical *"View details"* | Tickets | 1.1.1 (A), 4.1.2 (A) for the cancel icon; best practice for *View details* | 1.1, RGAA theme 7 | `<button aria-label="Cancel Jazz on the Docks">` + `<img alt="">`; `.sr-only` *"of Jazz on the Docks"* | 04 |
| 7 | *"Read more"* (improvement) | Tickets | 2.4.4 (A) | 6.1 | *"Read more about mobile tickets"* | 04 |
| 8 | List of bookings: a grid of `<div>`s; stats headers in `<td>` | Tickets | 1.3.1 (A) | RGAA theme 5 (5.4, 5.6) | `<table>`, `<caption>`, `<th scope="col">`, `<th scope="row">` | 05 |
| 9 | Grey text and header links under 4.5:1 | both | 1.4.3 (AA) | 3.2 | Darker grey, white links | 06 |
| 10 | Status by a coloured dot only | Tickets | 1.4.1 (A) | 3.1 | Write *Confirmed* / *Waiting list* | 06 |
| 11 | 960 px fixed width | both | 1.4.10 (AA) | 10.11 | `width: 100%; max-width: 60rem` | 06 |
| 11b | `px` font sizes ignore the browser's font size setting | both | best practice (1.4.4 is still met by zoom) | — | `rem` | 06 |
| 12 | Banner pulses forever | Tickets | 2.2.2 (A) | RGAA theme 13 | `@media (prefers-reduced-motion: no-preference)` (and ideally stop it) | 06 |
| 13 | No focus indicator; `tabindex="3"`; header links in reverse tab order; no skip link | both | 2.4.7 (AA), 2.4.3 (A), 2.4.1 (A) | 10.7, 12.8, 12.7 | `:focus-visible` outline, remove `tabindex`, DOM order = visual order, skip link | 07 |
| 14 | Fields without labels, groups, required; errors by colour, silent | Book | 1.3.1, 3.3.1, 3.3.2 (A), 1.4.1 (A) | 11.1, 11.5, 11.10, 3.1 | `<label>`, `<fieldset>`, `required`, error summary, `aria-invalid`, `aria-describedby` | 08 |
| 15 | Search field without a label | Tickets | 1.3.1, 4.1.2 (A) | 11.1 | `<label for="search">Search by event</label>` | 08 |
| 16 | Result count and success message not announced; *Filters* state not exposed | both | 4.1.3 (AA), 4.1.2 (A) | 7.5, 7.1 | `role="status"`; `aria-expanded` + `aria-controls` | 08, 09 |
| 17 | The details box: not a dialog, no focus move, no Escape | Tickets | 2.1.1 (A), 2.4.3 (A), 4.1.2 (A) | 7.1, 7.3, 12.8 | Native `<dialog>` + `showModal()` | 10 |

**Fix first**: 5 and 13 (keyboard users cannot reach or see the controls), then
14 (nobody using a screen reader can book a ticket), then 2, 3 and 8 (how a screen
reader user finds anything).

## Where learners get stuck

- **Counting NA as C**: *"no table on Book, so it is compliant"*. NA leaves the
  rate; counting it as C inflates it.
- **A page C, the other NC, the site C**: one NC page makes the criterion NC.
- **WCAG and RGAA numbers mixed up**: *1.1.1* is WCAG, *1.1* is RGAA. Each RGAA
  criterion lists its WCAG references.
- **The placeholder taken for a label**: it is read inconsistently, disappears
  on input, and is not a label in RGAA 11.1.
- **3.2 measured on the wrong background**: the footer grey sits on `#f1f5f9`,
  not white — 2.32:1, not 2.54:1.
- **The grid of `<div>`s missed**: it *looks* like a table. Ask for T in NVDA, or
  for the table navigation keys (Ctrl + Alt + arrows).

## Explaining the choices

- **18 criteria out of 106**: enough to touch every theme the next workshops fix,
  short enough for 25 minutes. A real audit tests all 106 on 10 to 20 pages.
- **The site column**: an RGAA statement gives one rate for the site, built
  criterion by criterion, not page by page.
- **6.1 on *"Read more"***: RGAA accepts a link made explicit by its context;
  the fix in workshop 04 goes beyond compliance, for users who list links.
  The logo link is a different case: no name at all is 6.2, not 6.1.
- **A *"Workshop"* column**: the audit is the backlog of the next two days.
