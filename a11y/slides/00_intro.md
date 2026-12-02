---
layout: cover
background: https://cover.sli.dev
---

# 00 - Introduction

---

# Learning objectives

At the end of the two days, you will be able to:

- **Explain** who accessibility is for, and what WCAG 2.2, RGAA 4.1.2 and the
  law require
- **Browse** a page with the keyboard and a **screen reader**, as your users do
- **Build** pages with semantic HTML: structure, images, links, tables, forms
- **Use** ARIA only where HTML has no answer, and build a dialog and tabs
- **Audit** a page by hand and with tools, and map each issue to its criterion

<!--
These objectives are the ones of the final questionnaire. Collect the
expectations of the room now: the retro comes back to them.
-->

---

# The two days

| Day | Time | Chapter | Hands-on |
|---|---|---|---|
| 1 | 09:00 | **00** Introduction | — |
| 1 | 09:20 | **01** Users and assistive technologies | 09:50 Workshop 01 (40 min) |
| 1 | 10:30 | *break* | |
| 1 | 10:45 | **02** WCAG, RGAA and the law | 11:20 Workshop 02 (40 min) |
| 1 | 12:00 | **03** Page structure | after lunch: 13:45 Workshop 03 (30 min) |
| 1 | 14:15 | **04** Images, links and buttons | 14:40 Workshop 04 (30 min) |
| 1 | 15:10 | *break* | |
| 1 | 15:25 | **05** Data tables | 15:40 Workshop 05 (20 min) |
| 1 | 16:00 | **06** Colours, contrast and CSS | 16:30 Workshop 06 (35 min), then questions |
| 2 | 09:00 | **07** Keyboard and focus | 09:30 Workshop 07 (30 min) |
| 2 | 10:00 | **08** Forms | 10:25 break, 10:40 Workshop 08 (50 min) |
| 2 | 11:30 | **09** ARIA | 12:00 Workshop 09 (30 min) |
| 2 | 13:45 | **10** Rich components | 14:25 Workshop 10 (50 min) |
| 2 | 15:15 | *break* | |
| 2 | 15:30 | **11** Multimedia, motion and time limits | — |
| 2 | 15:50 | **12** Testing tools | 16:20 Workshop 12 (35 min) |
| 2 | 16:55 | **13** SPAs, frameworks · conclusion · retro | — |

9:00 – 17:30 · lunch 12:30 – 13:45

<style>
table { font-size: 0.62em; }
td, th { padding-top: 0.1em !important; padding-bottom: 0.1em !important; }
</style>

---

# Prerequisites and how it runs

<div style="display: flex; gap: 2em;">
<div>

### You need

- **HTML and CSS**; **JavaScript** at reading level
- The browser **devtools**: Elements panel, console
- Recent Chrome or Firefox, **Node.js** and **pnpm**
- A **screen reader**: NVDA (Windows), VoiceOver (macOS), Orca (Linux)
- **Headphones**

</div>
<div>

### How it runs

- Short theory blocks, each with an example
- About **50 % hands-on**: one app, fixed workshop after workshop
- Evaluation **before** (self-assessment), **during** (the workshops),
  **after** (final questionnaire)
- No framework: plain **HTML, CSS, JavaScript** — chapter 13 maps it to
  React, Vue and Angular

</div>
</div>

<!--
Check the setup now: `node -v`, `pnpm -v`, the screen reader starts.
Locked-down laptops often cannot install NVDA: portable version, or pairs.
-->

---

# Encore — the app of the workshops

**Encore** — a small ticketing app: your bookings for concerts, plays, films.

<div style="display: flex; gap: 2em;">
<div>

### Two pages

- `index.html` — **My tickets**: a search field, filters, a table of bookings,
  "View details" (a dialog), "Cancel", tabs Bookings / Statistics
- `create.html` — **"Book a ticket"**, the booking form

</div>
<div>

### One journey

- It **looks fine**, and fails keyboard and screen reader users
- Each workshop fixes **one chapter's** worth of problems
- Each folder is **self-contained**: a missed workshop never blocks you
- Places to work on: `TODO workshop NN` comments

</div>
</div>

---

# How a workshop works

```bash
cd workshops/03_structure
npx serve .                                   # the app, on http://localhost:3000

# from the training folder (the one that contains workshops/)
pnpm install
pnpm run verify --dir workshops --tp 03       # one workshop
```

### Definition of done

1. Every action works with the **keyboard only**, focus always visible
2. The **screen reader** announces each element with the right role and name
3. `verify` prints **only `OK`** (workshops with code)
4. You can name the **WCAG criterion** each change fixes

- `solutions/NN_*` holds the answer: compare **after** trying
- Workshops **01** and **02** have no code

---

# DOM reminders — select, read, write

```js
const field = document.querySelector('#email');
const rows = [...document.querySelectorAll('tbody tr')];   // NodeList to Array

field.getAttribute('aria-invalid');
field.setAttribute('aria-invalid', 'true');   // ARIA states are plain attributes
field.removeAttribute('aria-invalid');
field.hidden = true;                          // same as the `hidden` attribute
```

```css
/* the same selectors style by state */
[aria-expanded="true"] .icon { rotate: 180deg; }
```

- An **attribute selector** finds and styles elements by their state:
  one source of truth for the screen reader and the eye

---

# DOM reminders — events and keys

```js
document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('#filters-toggle');

  button.addEventListener('click', () => { /* mouse, Enter AND Space on a <button> */ });

  const list = document.querySelector('[role="tablist"]');
  list.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); /* next tab */ }
    if (e.key === 'Escape') { /* close */ }
  });
});
```

- `click` on a native `<button>` also fires on **Enter** and **Space**
- Custom widgets listen to `keydown` and compare **`e.key`**: `'Enter'`, `' '`,
  `'ArrowDown'`, `'Home'`, `'End'`, `'Escape'`
- `e.preventDefault()` stops the page from scrolling on arrows and Space

---

# `.sr-only` — for screen readers only

<div style="display: flex; gap: 1.5em;">
<div style="flex: 1; min-width: 0;">

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
```

</div>
<div style="flex: 1; min-width: 0;">

```html
<button>
  <svg aria-hidden="true">…</svg>
  <span class="sr-only">Cancel Jazz on the Docks</span>
</button>
```

| Technique | Seen | Read |
|---|---|---|
| `display: none`, `hidden` | ❌ | ❌ |
| `visibility: hidden` | ❌ | ❌ |
| **`.sr-only`** | ❌ | ✅ |
| `aria-hidden="true"` | ✅ | ❌ |

</div>
</div>

- For what is **visually obvious** but not spoken: icon labels, "(opens in a
  new tab)", skip links (with a `:focus` style)

<style>
table { font-size: 0.8em; }
</style>

<!--
Transition: chapter 01 — who these tools are for, and how a screen reader
turns the DOM into speech.
-->
