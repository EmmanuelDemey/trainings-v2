# Workshop 05 — Data tables — the solution

> The worked answer of `workshops/05_tables/`. Compare **after** trying: diff the
> two folders to see every change.

```bash
diff -r workshops/05_tables solutions/05_tables
pnpm run verify --tp 05          # every line OK
```

## Where learners get stuck

- **`id="bookings"` left on a `<div>` around the table**: the rows land outside the
  `<tbody>`, the browser moves or drops them. The id goes on the `<tbody>`.
- **`role="table"`, `role="row"`… on the `<div>`s**: ARIA rebuilds what
  `<table>` gives for free, and the grid CSS still breaks the reading. Use the element.
- **The `<caption>` replaced by an `<h3>` above the table**: it looks the same
  but does not name the table. Keep the heading if you want, add the caption.
- **The event left as a `<td>`**: column headers alone work, but a screen reader
  moving down a column no longer tells which event a date is for.
- **`<thead>` forgotten in the statistics**: `<th scope="col">` in the `<tbody>`
  works, but `verify` reads `thead th`, and `<thead>` is what repeats on print.
- **Rows built with `innerHTML`**: it passes, but it is an XSS hole on real data.
  Keep `el()` (`createElement` + `textContent`).

## Explaining the choices

- **`scope` on every `th`**: screen readers often guess right on a simple
  table; `scope` makes it certain, and the RGAA tests it.
- **The event as row header**: it is what the row is about; the *Actions* cell's
  buttons already carry the event name (workshop 04), the other cells need it from the header.
- **No `id/headers`**: every cell has one column header and one row header;
  `scope` is enough. `headers` is for multi-level headers.
- **`.table-scroll` without `tabindex`**: the bonus. If the table scrolls
  sideways at 320 px (check after workshop 06), the box needs `tabindex="0"`
  and a name, so keyboard users can scroll it.
