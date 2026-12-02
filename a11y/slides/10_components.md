---
layout: cover
background: https://cover.sli.dev
---

# 10 - Rich components

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Follow** the APG method: pattern, roles, keyboard, test
- **Build** a modal dialog with the native `<dialog>` and `showModal()`
- **Implement** tabs: roles, `aria-selected`, roving tabindex, arrows, Home/End
- **Choose** the right pattern: accordion, combobox, menu or navigation
- **Keep** tooltips and carousels usable without a mouse, and stoppable

---

# The APG method

| Step | Question |
|---|---|
| **1. Pattern** | Which APG pattern is it? Is there a native element first? |
| **2. Roles** | Which roles, states and properties — and who keeps them in sync? |
| **3. Keyboard** | Implement **every row** of the pattern's keyboard table |
| **4. Test** | Keyboard only, then a screen reader, then `verify` |

<br />

- APG = **ARIA Authoring Practices Guide**: w3.org/WAI/ARIA/apg/patterns
- A pattern is a **contract**: users of a screen reader expect the keys it lists
- **WCAG 4.1.2** Name, Role, Value (A), RGAA 7.1 · **WCAG 2.1.1** Keyboard (A), RGAA 7.3

<style>
table { font-size: 0.85em; }
</style>

<!--
Open the APG patterns page, show one keyboard table.
-->

---

# Modal dialog — the contract

<div style="display: flex; gap: 2em;">
<div>

### What it says

- Role **dialog**, and it is **modal**
- A **name**: its visible title
- Buttons with names: *"Close"*, not *"✕"*

</div>
<div>

### What it does

- **Open**: the focus moves **into** it
- **Open**: the page behind is out of reach
- **Escape** closes it
- **Close**: the focus goes **back** to the opener

</div>
</div>

<br />

- **WCAG 2.4.3** Focus Order (A), RGAA 12.8 · **WCAG 2.1.2** No Keyboard Trap (A), RGAA 12.9
- Forget the last step: the keyboard user lands at the top of the page, every time

---

# Native `<dialog>` + `showModal()`

```html
<button type="button" id="open-details">View details of Jazz on the Docks</button>

<dialog id="details" aria-labelledby="details-title">
  <h2 id="details-title">Jazz on the Docks</h2>
  <p>12 February 2027, at the Harbour Hall.</p>
  <form method="dialog">
    <button>Close</button>   <!-- ✅ closes the dialog, no script -->
  </form>
</dialog>
```

```js
const dialog = document.getElementById('details');
openButton.addEventListener('click', () => dialog.showModal());   // ✅ modal
openButton.addEventListener('click', () => dialog.show());        // ❌ non-modal
```

- `showModal()`: role `dialog`, top layer, the rest of the page **inert**,
  focus moved in, **Escape** closes (`cancel` then `close` events)
- `aria-labelledby` names it by its heading

<!--
Demo: showModal(), Tab around, Escape. Then show() — Tab walks out into the page.
-->

---

# `<dialog>` — focus and backdrop

```html
<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Cancel Jazz on the Docks?</h2>
  <button type="button" autofocus>Keep it</button>  <!-- ✅ least destructive -->
  <button type="button" id="confirm-cancel">Cancel the booking</button>
</dialog>
```

```css
dialog::backdrop { background: rgb(0 0 0 / 0.6); }
```

```js
dialog.addEventListener('close', () => opener.focus());   // ✅ if the opener moved
```

- Default focus: the first focusable element — `autofocus` picks another one
- Browsers give the focus back to the opener on close: **test it**, and do it
  yourself when the opener was re-rendered or removed
- `::backdrop` is only drawn for `showModal()`

---

# A custom dialog — the contract in one slide

```html
<div role="dialog" aria-modal="true" aria-labelledby="modal-title" id="modal">
  <h2 id="modal-title">Jazz on the Docks</h2>
  <button type="button" aria-label="Close">✕</button>
</div>
```

| You must code | Because `<dialog>` did it for you |
|---|---|
| Remember the opener, `.focus()` into the dialog | focus moves in |
| `inert` on header, main, footer | page out of reach |
| Wrap Tab and Shift+Tab at both ends | focus stays inside |
| `keydown` → `Escape` closes | Escape |
| Remove `inert`, then `opener.focus()` | focus back |

- `aria-modal="true"` only **tells** the screen reader: it blocks nothing
- About forty lines of script — an argument for `showModal()`

<style>
table { font-size: 0.85em; }
</style>

---

# Tabs — the markup

```html
<div role="tablist" aria-label="Encore">
  <button role="tab" id="tab-bookings" aria-selected="true"
          aria-controls="panel-bookings">Bookings</button>
  <button role="tab" id="tab-stats" aria-selected="false"
          aria-controls="panel-stats" tabindex="-1">Statistics</button>
</div>

<div role="tabpanel" id="panel-bookings" aria-labelledby="tab-bookings" tabindex="0">…</div>
<div role="tabpanel" id="panel-stats" aria-labelledby="tab-stats" tabindex="0" hidden>…</div>
```

- `tablist` > `tab`, each tied to its `tabpanel`: `aria-controls` / `aria-labelledby`
- `aria-selected` is a **state**: update it on every change
- ❌ `class="active"` alone: the screen reader does not see it

---

# Tabs — roving tabindex

```js
function select(tab) {
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;                       // ✅ one Tab stop
    document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
  }
  tab.focus();
}
```

- Only the selected tab has `tabindex="0"`: the tab list is **one** Tab stop
- Tab from the tab list goes to the **panel** (`tabindex="0"` when the panel
  has no focusable content)
- Same technique as a radio group

---

# Tabs — the keyboard

| Key | Does |
|---|---|
| **Tab** | Into the tab list on the **selected** tab, then to the panel |
| **← / →** | Previous / next tab, wrapping around |
| **Home / End** | First / last tab |
| **Enter / Space** | Activates the focused tab (manual activation) |

<br />

- **Automatic** activation: arrows also show the panel — when panels are instant
- **Manual** activation: arrows only move the focus — when a panel is slow to load
- Vertical tab list: `aria-orientation="vertical"`, and ↑ / ↓

<style>
table { font-size: 0.9em; }
</style>

---

# Accordion, combobox, menu

<div style="display: flex; gap: 2em;">
<div>

### Accordion

- A **list of disclosures**: a heading containing a button with
  `aria-expanded` + `aria-controls`
- Or `<details>` / `<summary>`, native

### Combobox

- Hard to get right: follow the APG
  **Combobox** pattern to the letter
- Prefer `<select>`; `<datalist>` is cheap
  but inconsistent with screen readers and unstylable

</div>
<div>

### Menu ≠ navigation

```html
<!-- ❌ site navigation as an app menu -->
<ul role="menu"><li role="menuitem">…</li></ul>

<!-- ✅ -->
<nav aria-label="Main">
  <ul><li><a href="/" aria-current="page">Home</a></li></ul>
</nav>
```

- `role="menu"` promises arrow keys and
  no Tab: for app menus (*Edit, Copy*)

</div>
</div>

---

# Tooltips — hover **and** focus

```html
<button type="button" aria-label="Cancel" aria-describedby="tip-cancel">
  <svg aria-hidden="true">…</svg>
</button>
<div role="tooltip" id="tip-cancel" hidden>Cancel this booking</div>
```

```js
button.addEventListener('mouseenter', show);   // ❌ alone: keyboard never sees it
button.addEventListener('focus', show);        // ✅ also on focus
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
```

- **WCAG 1.4.13** Content on Hover or Focus (AA), RGAA 10.13: **dismissible**
  (Escape), **hoverable**, **persistent**
- A tooltip **describes** (`aria-describedby`); the icon button still needs
  its own name (`aria-label`)
- Information the user **needs** goes on the page, not in a tooltip

---

# Carousels — let users stop them

```html
<section aria-roledescription="carousel" aria-label="Upcoming events">
  <button type="button">Stop slide rotation</button>   <!-- ✅ first in order -->
  <div aria-live="off">…slides…</div>  <!-- "polite" when rotation is stopped -->
</section>
```

- Moves for more than 5 s on its own: a **pause** control — **WCAG 2.2.2**
  Pause, Stop, Hide (A), RGAA 13.8
- Rotation **stops** when the keyboard focus or the pointer enters it (APG)
- Previous / next are real buttons with names
- Best option: no auto-rotation at all

---

# Checklist — rich components

| ✅ Do | ❌ Avoid |
|---|---|
| `<dialog>` + `showModal()` | `show()` for a modal, or a `div` without `inert` |
| Name the dialog with `aria-labelledby` | A dialog with no name |
| Focus back to the opener on close | Focus lost to `<body>` |
| `aria-selected` + roving tabindex on tabs | `class="active"` only, every tab a Tab stop |
| Arrows, Home/End in the tab list | Tabs reachable with Tab only |
| `<nav>` + links for site navigation | `role="menu"` on the main nav |
| Tooltip on hover **and** focus, Escape | Hover-only tooltip |
| Pause button on any moving carousel | Auto-rotation with no way to stop it |

<style>
table { font-size: 0.85em; }
</style>

---

# Quiz — Rich components

**What does `dialog.showModal()` give you that `dialog.show()` does not?**

- A) A visible title
- B) Inert page, focus moved in, Escape to close, `::backdrop`
- C) A close button
- D) Nothing: they are aliases

<v-click>

**Answer: B** — `show()` opens a non-modal dialog: none of the modal behaviour.

</v-click>

---

# Quiz — Rich components

**In an APG tab list, what does Tab do?**

- A) Moves to the next tab
- B) Activates the focused tab
- C) Leaves the tab list for the panel: arrows move between tabs
- D) Nothing

<v-click>

**Answer: C** — Roving tabindex: the tab list is one Tab stop, arrows move inside it.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 10 — A dialog and tabs

workshops/10_components/

<!--
Workshop 10: the "View details" dialog with native <dialog> (name, focus in, Escape, focus back), then the Bookings / Statistics tabs with the APG pattern. `pnpm run verify --dir workshops --tp 10`, then keyboard and screen reader.
-->
