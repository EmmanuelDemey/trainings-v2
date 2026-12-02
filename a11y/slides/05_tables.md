---
layout: cover
background: https://cover.sli.dev
---

# 05 - Data tables

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Tell** a data table from a layout table
- **Name** a table with `<caption>`
- **Declare** column and row headers with `<th scope>`
- **Link** cells to headers in a complex table with `id` / `headers`
- **Make** a wide table scroll without breaking the page or the keyboard

---

# A grid of `<div>`s is not a table

```html
<!-- ❌ Looks like a table, reads as a stream of text -->
<div class="row header"><div>Event</div><div>Date</div></div>
<div class="row"><div>Jazz on the Docks</div><div>2027-02-12</div></div>

<!-- ✅ -->
<table>
  <tr><th scope="col">Event</th><th scope="col">Date</th></tr>
  <tr><th scope="row">Jazz on the Docks</th><td>2027-02-12</td></tr>
</table>
```

- In a real table, the screen reader moves cell by cell (Ctrl+Alt+arrows in
  NVDA, **T** jumps to the next table) and reads the header with each cell
- **WCAG 1.3.1** Info and Relationships (A)

---

# `<caption>` — the table's name

```html
<table>
  <caption>Your bookings</caption>
  …
</table>
```

- Announced when the user enters the table, and in the tables list
- RGAA 5.4 (title associated), 5.5 (title relevant)
- A visible heading just above? Point to it with `aria-labelledby` instead
- ❌ `summary` attribute: obsolete in HTML — explain a complex structure in
  the caption or next to the table

---

# Headers — `<th>` and `scope`

```html
<table>
  <caption>Your bookings</caption>
  <thead>
    <tr>
      <th scope="col">Event</th><th scope="col">Date</th><th scope="col">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Jazz on the Docks</th><td>2027-02-12</td><td>Confirmed</td></tr>
  </tbody>
</table>
```

- Read as "Jazz on the Docks, Date, 2027-02-12": the row header **and** the column header
- RGAA 5.6 (headers declared), 5.7 (cells tied to their headers)
- `<thead>` / `<tbody>` group rows; `scope` is what ties the cells
- ❌ A bold `<td>` as a header

---

# Complex tables — `id` / `headers`

```html
<table>
  <caption>Bookings per month and ticket type</caption>
  <tr>
    <td></td>
    <th id="s" scope="col">Standard</th>
    <th id="r" scope="col">Reduced</th>
  </tr>
  <tr><th id="m03" colspan="3" scope="colgroup">March</th></tr>
  <tr>
    <th id="conf-03" headers="m03">Confirmed</th>
    <td headers="m03 conf-03 s">12</td>
    <td headers="m03 conf-03 r">14</td>
  </tr>
</table>
```

- When `scope` cannot express it (multi-level headers), each `<td>` lists
  its headers' `id`s
- Better: **split** into several simple tables

---

# Layout tables — not anymore

```html
<!-- ❌ A data table used for layout -->
<table><tr><td><nav>…</nav></td><td><main>…</main></td></tr></table>

<!-- ⚠️ Legacy you cannot rewrite: remove the table semantics -->
<table role="presentation">
  <tr><td>…</td><td>…</td></tr>
</table>
```

- Layout is CSS grid / flexbox
- A layout table: no `<caption>`, `<th>`, `scope`, `headers` — RGAA 5.8
- Its content must still read in a meaningful order once linearised — RGAA 5.3

---

# Wide tables — a scroll container

```html
<div class="table-scroll" role="region" aria-labelledby="bookings-caption" tabindex="0">
  <table>
    <caption id="bookings-caption">Your bookings</caption>
    …
  </table>
</div>
```

```css
.table-scroll { overflow-x: auto; }
```

- The page reflows; only the **table** scrolls — allowed by **WCAG 1.4.10** Reflow
- `tabindex="0"`: keyboard users can scroll it with the arrows
  (**WCAG 2.1.1**)
- A focusable region needs a **name** and a role
- ❌ `display: block` on `<table>`: some browsers drop the table semantics

---

# Checklist — data tables

| ✅ Do | ❌ Avoid |
|---|---|
| `<table>` for tabular data | A grid of `<div>`s |
| `<caption>` that names the table | A table with no name |
| `<th scope="col">` and `<th scope="row">` | Bold `<td>` as headers |
| `id` / `headers` when `scope` is not enough | Three-level headers in one table |
| Split a complex table | `summary` attribute |
| CSS grid for layout | `<table>` for layout |
| Scroll container: role, name, `tabindex="0"` | `display: block` on the table |

<style>table { font-size: 0.85em; }</style>

---

# Quiz — Data tables

**What gives a data table its name?**

- A) The `title` attribute on `<table>`
- B) The `summary` attribute
- C) A `<caption>` (or `aria-labelledby` on a visible heading)
- D) The first `<th>`

<v-click>

**Answer: C** — `<caption>` is announced on entering the table and listed by the screen reader (RGAA 5.4).

</v-click>

---

# Quiz — Data tables

**Each row describes one booking. How do you mark the event cell?**

- A) `<td><strong>Jazz on the Docks</strong></td>`
- B) `<th scope="row">Jazz on the Docks</th>`
- C) `<td scope="row">Jazz on the Docks</td>`
- D) `<th scope="col">Jazz on the Docks</th>`

<v-click>

**Answer: B** — A row header: every cell of the row is read with "Jazz on the Docks".

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 05 — Data tables

workshops/05_tables/
