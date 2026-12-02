---
layout: cover
background: https://cover.sli.dev
---

# 07 - Keyboard and focus

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Navigate** a page with the keyboard only, the way your users do
- **Keep** the tab order equal to the visual order
- **Use** `tabindex` correctly: `0` and `-1`, never a positive value
- **Add** a skip link and a visible, contrasted focus indicator
- **Move** the focus on purpose when the page changes under it

---

# The keyboard, as your users use it

| Keys | What it does |
|---|---|
| **Tab** / **Shift + Tab** | next / previous focusable element |
| **Enter** | follow a link, press a button, submit a form |
| **Space** | press a button, tick a checkbox, scroll the page |
| **Arrows** | move **inside** a control: radios, select, tabs |
| **Escape** | close a dialog, a menu, a tooltip |

<style>
table { font-size: 0.85em; }
</style>

- Everything you can click, you can reach and use with the keyboard —
  **WCAG 2.1.1** Keyboard (A), RGAA 7.3
- Safari / macOS: Tab skips links by default — **Option + Tab**, or turn on
  "Press Tab to highlight each item"

<!--
Demo: put the mouse away and go through Encore with Tab only.
-->

---

# No keyboard trap

```html
<!-- ❌ A widget that swallows Tab: the user can never leave it -->
<div tabindex="0" onkeydown="event.preventDefault()">Embedded player</div>

<!-- ✅ Only handle the keys you need, let Tab through -->
<div tabindex="0" onkeydown="if (event.key === ' ') togglePlay()">Embedded player</div>
```

- **WCAG 2.1.2** No Keyboard Trap (A), RGAA 12.9: the focus can always leave,
  with Tab, Shift + Tab or Escape
- A modal dialog **keeps** the focus on purpose — with a way out (Escape,
  a close button). That is a focus trap, not a keyboard trap: chapter 10

---

# Focusable by default — and the rest

<div style="display: flex; gap: 2em;">
<div>

### Focusable, for free

- `<a href>` — **with** an `href`
- `<button>`, `<input>`, `<select>`, `<textarea>`
- `<summary>`, `<iframe>`, `contenteditable`

</div>
<div>

### Not focusable

- `<div>`, `<span>`, `<p>`, `<img>`…
- `<a>` **without** `href`
- `disabled`, `hidden`, `display: none`,
  `visibility: hidden`, inside `inert`

</div>
</div>

- Only **interactive** elements take the focus: tabbing through every
  paragraph is not "more accessible"
- A clickable `<div>` is invisible to the keyboard: use a `<button>` (chapter 04)

---

# The tab order follows the DOM

```html
<header class="site-header">
  <a href="/">Encore</a>
  <nav>…</nav>
</header>
```

```css
/* ❌ The nav is shown first, but reached last */
.site-header { display: flex; flex-direction: row-reverse; }
/* ✅ Write the HTML in the order you show it */
.site-header { display: flex; }
```

- `row-reverse`, `order`, `grid-area`, `position: absolute` change the
  **visual** order, not the **focus** order
- **WCAG 2.4.3** Focus Order (A), RGAA 12.8 — and **1.3.2** Meaningful
  Sequence (A): the screen reader reads the DOM order too

---

# `tabindex` — two values, and one to forget

```html
<main id="main" tabindex="-1">…</main>  <!-- ✅ not by Tab, .focus() works -->
<div tabindex="0" role="…">…</div>       <!-- ✅ a custom widget, in DOM order -->
<input tabindex="3" />                    <!-- ❌ jumps before the whole page -->
```

| Value | Reached by Tab? | `.focus()`? | Use it for |
|---|---|---|---|
| none (native) | ✅ | ✅ | buttons, links, fields |
| `0` | ✅ in DOM order | ✅ | a custom widget (chapters 09–10) |
| `-1` | ❌ | ✅ | a focus target: `<main>`, a heading, a dialog |
| `> 0` | ✅ **first** | ✅ | **never** |

<style>
table { font-size: 0.85em; }
</style>

---

# The focus, from JavaScript

```js
document.activeElement;            // who has the focus now

const heading = document.querySelector('#bookings-heading');
heading.focus();                   // needs tabindex="-1" on a non-focusable element

list.addEventListener('focusout', (event) => {
  // focus / blur do not bubble — focusin / focusout do
});
```

- DevTools: **Console → Live expression** `document.activeElement` — watch the
  focus move as you press Tab
- Moving the focus makes the screen reader read the new element: do it on
  purpose, never on page load "to help"

---

# Skip link — jump over the header

```html
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header>… logo, nav …</header>
  <main id="main" tabindex="-1">…</main>
</body>
```

```css
.skip-link { position: absolute; left: 0; top: -100%; }
.skip-link:focus { top: 0; }   /* ✅ shown when it gets the focus */
/* ❌ .skip-link { display: none; } — cannot take the focus at all */
```

- **WCAG 2.4.1** Bypass Blocks (A), RGAA 12.7 — the first Tab of the page
- `tabindex="-1"` on `<main>`: the next Tab continues **from** the content
- Try it: the first Tab on github.com

---

# A visible focus indicator

```css
/* ❌ The focus is gone, for everybody */
*:focus { outline: none; }

/* ✅ Ours, contrasted, shown for the keyboard */
:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.site-header :focus-visible { outline-color: #ffbf47; }
```

- **WCAG 2.4.7** Focus Visible (AA), RGAA 10.7 — and **1.4.11** Non-text
  Contrast (AA), RGAA 3.3: **3:1** against what surrounds it
- `:focus-visible`: shown for the keyboard, not on a mouse click
- Replacing the outline is fine (keep a transparent `outline` for forced
  colours); removing it is not

<!--
The yellow works on the blue header, not on white: one colour per background,
or a double ring. box-shadow disappears in forced colours mode.
-->

---

# Focus not obscured — WCAG 2.2

```css
/* ❌ A sticky header covers the focused link when you Tab upwards */
header { position: sticky; top: 0; height: 5rem; }

/* ✅ Scroll the focused element clear of the sticky header */
html { scroll-padding-top: 6rem; }
```

- **WCAG 2.4.11** Focus Not Obscured (Minimum) (AA): the focused element is
  not **entirely** hidden by author content
- Also: cookie banners, chat widgets, sticky footers
- New in WCAG 2.2: not in RGAA 4.1.2 yet

---

# Don't lose the focus

```js
// ❌ The button that had the focus is gone: focus falls back to <body>
row.remove();

// ✅ Move it somewhere that makes sense, then remove the row
const heading = document.querySelector('#bookings-heading'); // tabindex="-1"
heading.focus();
row.remove();
```

- Deleting, closing, filtering: if the focused element disappears, the
  keyboard user restarts from the **top** of the page
- Pick a target: the next row's button, the list heading, the caption
- **WCAG 2.4.3** Focus Order (A)

---

# Keyboard shortcuts — single keys

```js
// ❌ "d" deletes — a voice user saying "delete" types d, e, l, e, t, e
document.addEventListener('keydown', (e) => { if (e.key === 'd') deleteSelected(); });

// ✅ Only active while the table has the focus
table.addEventListener('keydown', (e) => { if (e.key === 'Delete') deleteSelected(); });
```

- **WCAG 2.1.4** Character Key Shortcuts (A), RGAA 12.10: a single-key
  shortcut can be turned off, remapped, or is active only on focus
- Modifier keys (Ctrl, Alt) are not affected by this criterion

---

# Checklist — Keyboard and focus

| ✅ Do | ❌ Avoid |
|---|---|
| Native `<button>`, `<a href>` | A clickable `<div>` |
| DOM order = visual order | `row-reverse`, `order` on links |
| `tabindex="0"` / `"-1"` | `tabindex="1"` and above |
| A skip link, first in the `<body>` | Fifteen Tabs to reach the content |
| `:focus-visible`, 3:1 contrast | `outline: none` with nothing instead |
| Move the focus when its element goes away | Focus lost on `<body>` |
| Shortcuts with a modifier | Single-key shortcuts always on |

<style>
table { font-size: 0.85em; }
</style>

> **Test it**: mouse away. Tab, Shift + Tab, Enter, Space, Escape — every
> action possible, and you always see where you are.

---

# Quiz — Keyboard and focus

**`tabindex="-1"` on a heading: what does it do?**

- A) Removes it from the accessibility tree
- B) Reached by Tab, last
- C) Not reached by Tab, but `.focus()` works
- D) Nothing: headings ignore `tabindex`

<v-click>

**Answer: C** — A focus target for JavaScript, without an extra Tab stop.

</v-click>

---

# Quiz — Keyboard and focus

**The header uses `flex-direction: row-reverse`. Which criterion fails?**

- A) 2.4.3 Focus Order
- B) 2.4.7 Focus Visible
- C) 2.1.2 No Keyboard Trap
- D) 2.4.1 Bypass Blocks

<v-click>

**Answer: A** — The focus follows the DOM, not the screen: the order no longer matches.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 07 — Keyboard and focus

workshops/07_keyboard_focus/

<!--
Skip link, :focus-visible outline, tabindex="3" removed, row-reverse header
fixed, focus moved after a cancellation. `pnpm run verify --dir workshops --tp 07`.
-->
