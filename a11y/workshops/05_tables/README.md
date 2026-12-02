# Workshop 05 — Data tables

> The list of bookings looks like a table and is a grid of `<div>`s; the
> statistics are a `<table>` whose headers are plain cells. Make both real data
> tables: a caption, column headers, a row header per line.

**Duration**: 20 min · **Chapter**: 05 — Data tables

## Goal

Chapter 05 — A data table tells assistive tech which header goes with each cell:

- **`<table>`**, never a grid of `<div>`s — WCAG 1.3.1 Info and Relationships (A), RGAA theme 5
- **`<caption>`** names the table — RGAA 5.4
- **`<th scope="col">`** in a `<thead>`, **`<th scope="row">`** for the first cell
  of each line — RGAA 5.6, 5.7

## Setup

```bash
cd workshops/05_tables
npx serve .
```

**Files**: `index.html` (the two tables), `script.js` (`bookingRow()` builds a
booking's row, `renderStats()` the statistics rows). The `TODO workshop 5`
comments mark the places. `style.css` already styles `table`, `caption`, `th`,
`td` and `.table-scroll`.

**The bugs you are about to fix**, all audible as shipped:

- T (*next table*) skips the list of bookings: it is not a table.
- Moving through a booking, you hear *"Jazz on the Docks, 2027-02-12, View details
  of Jazz on the Docks"* — never *Event*, *Date*.
- In the statistics, *"February 2027, 1, 0"*: 0 what? The headers are `<td>`s, so no cell
  has a header.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | The bookings grid becomes a `<table>`: caption, `<thead>`, `<th scope="col">` | `index.html` | *"Your bookings, table, 4 columns"* |
| 2 | Each booking is a `<tr>`, the event a `<th scope="row">` | `script.js`, `bookingRow()` | *"Jazz on the Docks, Date, 2027-02-12"* |
| 3 | The statistics: caption, `<thead>`, row headers | `index.html`, `script.js`, `renderStats()` | *"March 2027, Waiting list, 1"* |

## Steps

### 1. The bookings table — `index.html`

Replace the whole `<div class="bookings-grid">`:

```html
<div class="table-scroll">
  <table class="bookings">
    <caption>Your bookings</caption>
    <thead>
      <tr>
        <th scope="col">Event</th>
        …
      </tr>
    </thead>
    <tbody id="bookings"><!-- Rows rendered by script.js --></tbody>
  </table>
</div>
```

- The `<caption>` is the table's name: in the tables list, and announced on entry.
- `id="bookings"` moves to the **`<tbody>`**: `script.js` renders the rows into it.
- `.table-scroll` lets a wide table scroll on its own, not the whole page.

**Check it**: press T in NVDA (or the rotor, *Tables*): *"Your bookings, table
with 6 rows and 4 columns"*.

→ **Done when** the table has a caption and 4 `th scope="col"`.

### 2. The rows — `script.js`, `bookingRow()`

A `<tr>`; the event is what the row is about, so a **row header**; the rest, `<td>`s:

```js
el('tr', {},
  el('th', { scope: 'row' }, booking.event),
  el('td', {}, el('time', …)),
  …);
```

**Check it**: NVDA: Ctrl + Alt + arrows in the table. VoiceOver: VO + arrows
after VO + Shift + Down. Moving down the *Date* column, each cell is read
with its row: *"The Little Prince, 2027-03-05"*. Moving right, with its column:
*"Date, 2027-02-12"*.

→ **Done when** each event is a row header, each date a cell.

### 3. The statistics table — `index.html`, `script.js`

1. Add `<caption>Bookings by month</caption>`.
2. The `<tr class="stats-head">` of `<td>`s moves to a `<thead>`, with
   `<th scope="col">`: *Month*, *Confirmed*, *Waiting list*.
3. In `renderStats()`, the month is the row header: `el('th', { scope: 'row' }, MONTHS.format(…))`.
4. Wrap the table in a `<div class="table-scroll">`, like the bookings table.

**Check it**: move to a count: *"March 2027, Waiting list, 1"*.

→ **Done when** the statistics have a caption, 3 column headers and a row
header per month.

### 4. *(Bonus)* A scroll container you can reach

At 320 px wide (workshop 06), `.table-scroll` scrolls sideways. A keyboard user
cannot scroll a box that never gets the focus:

```html
<div class="table-scroll" tabindex="0" role="region" aria-labelledby="…caption id…">
```

Is it needed here? Try it once workshop 06 is done.

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 05` prints only `OK`. It replays workshops 03 and 04, then checks:
  - a table named by its `<caption>`: *"Your bookings"*
  - 4 column headers `th scope="col"`, 5 rows of data
  - each event is a row header (*"Jazz on the Docks"*); the date is a cell
  - no grid of `<div>`s left
  - the statistics table has a caption (with *month* in it), 3 column headers
    `th scope="col"`, and a row header `th scope="row"` per month
- [ ] `grep -rn "TODO workshop 5" .` returns nothing

**By hand, mouse aside**

- [ ] T jumps to both tables, announced by their caption
- [ ] Moving cell to cell, the screen reader reads the header that changed
- [ ] *Cancel Jazz on the Docks* still removes the row

**You can explain**

- [ ] When a `<table>` is right, and when it is not (layout)
- [ ] What `scope="row"` adds, on a table this simple
- [ ] Why `id/headers` exists, and why you did not need it here

## Going further

- Sort the bookings by event with a button in the *Event* header: what does
  `aria-sort="ascending"` on the `<th>` announce?
- A layout table you cannot remove: `role="presentation"` — and why nothing
  else (no `<th>`, no `<caption>`) may remain in it.
- Look at the table in the devtools *Accessibility* pane: `rowheader`,
  `columnheader`, `cell`.

## Useful links

- [WAI — Tables tutorial](https://www.w3.org/WAI/tutorials/tables/)
- [WAI — Tables with two headers](https://www.w3.org/WAI/tutorials/tables/two-headers/)
- [MDN — `<th>` and `scope`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th)
- [RGAA 4.1.2 — theme 5, Tableaux](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#5)
