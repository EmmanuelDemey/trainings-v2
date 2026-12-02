---
layout: cover
background: https://cover.sli.dev
---

# 09 - ARIA

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Explain** what ARIA changes — the accessibility tree — and what it does not
- **Apply** the rules of ARIA, starting with "use native HTML first"
- **Predict** an element's accessible name from its markup
- **Keep** states such as `aria-expanded` in sync with the UI
- **Build** a disclosure button
- **Announce** dynamic changes with a live region

---

# WAI-ARIA in one slide

| Kind | Answers | Examples |
|---|---|---|
| **Role** | *What is it?* | `role="dialog"`, `role="tab"`, `role="status"` |
| **State** | *How is it now?* — changes at runtime | `aria-expanded`, `aria-pressed`, `aria-checked` |
| **Property** | *How does it relate?* | `aria-labelledby`, `aria-describedby`, `aria-controls` |

<style>
table { font-size: 0.85em; }
</style>

- ARIA changes only the **accessibility tree**: role, name, state
- No style, no focus, no keyboard, no behaviour — that stays **your** job

---

# What a role does not give you

```html
<!-- ❌ Announced "Delete, button"… and that is all -->
<div role="button">Delete</div>

<!-- ✅ Focus, Enter, Space, disabled, form submit: for free -->
<button type="button">Delete</button>
```

- The `<div>` still needs `tabindex="0"`, a `click` **and** a `keydown`
  handler for Enter and Space
- **WCAG 4.1.2** Name, Role, Value (A), RGAA 7.1

---

# The five rules of ARIA

1. **Native first** — if an HTML element does the job, use it
2. **Don't change native semantics** — ❌ `<h2 role="tab">`
3. **Interactive roles work with the keyboard** — `role="button"` answers
   Enter **and** Space
4. **Never hide a focusable element** — ❌ `aria-hidden="true"` on a button
5. **Interactive elements have an accessible name**

<br />

> No ARIA is better than bad ARIA. In the WebAIM Million, pages **with** ARIA
> have **more** detected errors on average.

---

# Redundant ARIA

```html
<!-- ❌ Repeats what HTML already says -->
<nav role="navigation">…</nav>
<button role="button">Save</button>

<!-- ✅ -->
<nav>…</nav>
<button>Save</button>

<!-- ✅ ARIA for what HTML cannot say -->
<a href="/" aria-current="page">Home</a>
```

- Use ARIA for widgets HTML lacks (tabs, tree), states HTML cannot express,
  relations, live regions
- Never to fix a **visual** problem: it changes nothing on screen

---

# The accessible name — who wins

```html
<label for="q">Search</label>
<input id="q" aria-label="Find" aria-labelledby="title" title="Type a name" />
<!-- Announced: the text of #title -->
```

| Order | Source |
|---|---|
| 1 | `aria-labelledby` |
| 2 | `aria-label` |
| 3 | native: `<label>`, `alt`, `<legend>`, `<caption>` — or the content |
| 4 | `title` (last resort) |

<style>
table { font-size: 0.85em; }
</style>

- Check it in DevTools: **Accessibility** pane → *Name*
- Prefer **visible** text: translated, and voice users can say it

---

# Properties relate elements

```html
<h2 id="filters-title">Filters</h2>
<section aria-labelledby="filters-title">…</section>

<input id="date" aria-describedby="date-hint" />
<p id="date-hint">Format: DD/MM/YYYY</p>

<button aria-controls="filters" aria-expanded="false">Filters</button>
```

- `aria-labelledby` — the **name**, from other text (one or several ids)
- `aria-describedby` — a **description**, read after the name
- `aria-controls` — points to what this element shows or changes; few screen
  readers announce it

---

# States — keep them in sync

| State | Values | Typical use |
|---|---|---|
| `aria-expanded` | `true` / `false` | disclosure, menu button, accordion |
| `aria-pressed` | `true` / `false` | toggle button (mute, bold) |
| `aria-checked` | `true` / `false` / `mixed` | custom checkbox, switch |
| `aria-current` | `page`, `step`, `true`… | current link in a nav |
| `aria-hidden` | `true` | decorative content — never focusable |

<style>
table { font-size: 0.85em; }
</style>

- A state **not updated** is worse than none: *"collapsed"* on an open panel
- Set it on **every** path: click, keyboard, programmatic change

---

# A disclosure button — the markup

```html
<!-- ❌ A div, no state: "Filters" — and then? -->
<div class="toggle" onclick="toggleFilters()">Filters</div>

<!-- ✅ -->
<button type="button" aria-expanded="false" aria-controls="filters">
  Filters
</button>
<div id="filters" hidden>…</div>
```

- Announced *"Filters, button, collapsed"*, then *"expanded"*
- A real `<button>`: focus, Enter and Space for free — ARIA adds the **state**
- `hidden` keeps the closed panel out of the Tab order **and** the tree

---

# A disclosure button — the script

```js
const toggle = document.querySelector('[aria-controls="filters"]');
const panel = document.getElementById('filters');

toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open)); // the state…
  panel.hidden = open;                                  // …and the UI, together
});
```

```css
[aria-expanded="true"] .chevron { transform: rotate(180deg); }
```

- Style **from the state**: if the state is not updated, it shows on screen
- No JavaScript at all: `<details>` + `<summary>`

---

# Live regions — announce what changes

```html
<!-- ❌ Updated silently: a screen reader user never hears it -->
<p id="count">12 bookings</p>

<!-- ✅ In the page FROM THE START, then updated -->
<p id="count" role="status">12 bookings</p>
```

```js
count.textContent = `${results.length} bookings found`;
```

- Read without moving the focus: *"3 bookings found"*
- **WCAG 4.1.3** Status Messages (AA), RGAA 7.5
- The region must exist **before** the change: one inserted with its text
  already in it is often **not** read

<!--
Demo with NVDA: the same text in a region present from the start, then in a
region inserted with its text — only the first is read reliably.
-->

---

# `status` or `alert`?

| | `role="status"` | `role="alert"` |
|---|---|---|
| Implies | `aria-live="polite"` | `aria-live="assertive"` |
| Read | when the screen reader is idle | **at once**, interrupting |
| For | *3 results*, *Saved*, *Copied* | an error, a session about to expire |

<style>
table { font-size: 0.85em; }
</style>

- Default to `status`: `alert` interrupts whatever is being read
- Don't announce every keystroke: debounce a live search count
- Don't remove the message too fast: some users read it, too

---

# Checklist — ARIA

| ✅ Do | ❌ Avoid |
|---|---|
| A native element first | `<div role="button">` |
| ARIA for what HTML cannot say | `<nav role="navigation">` |
| A visible text as the name | `aria-label` everywhere |
| `aria-expanded` updated on every toggle | A state set once in the HTML |
| Style from `[aria-expanded="true"]` | A CSS class and a state that drift apart |
| A live region present from the start | Inserting the region with its message |
| `role="status"` by default | `role="alert"` for "Saved" |
| Test with a screen reader | Trusting the markup alone |

<style>
table { font-size: 0.85em; }
</style>

---

# Quiz — ARIA

**A button has a `<label>`, an `aria-label` and an `aria-labelledby`. Which name is announced?**

- A) The `<label>`
- B) The `aria-label`
- C) The `aria-labelledby` text
- D) All three, in a row

<v-click>

**Answer: C** — `aria-labelledby` comes first in the name computation.

</v-click>

---

# Quiz — ARIA

**The result count is updated but never announced. Why?**

- A) It needs `aria-expanded`
- B) The `role="status"` region was inserted with its text already in it
- C) `role="status"` only works on `<div>`
- D) It needs `tabindex="0"`

<v-click>

**Answer: B** — The live region must be in the page before its content changes.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 09 — A disclosure and a live region

workshops/09_aria/

<!--
The "Filters" toggle becomes a disclosure (aria-expanded, aria-controls), the
search result count is announced in a role="status" region.
`pnpm run verify --dir workshops --tp 09`.
-->
