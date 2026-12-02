# Workshop 10 — A dialog and tabs

> Workshop 09's app, with a details "modal" made of two `<div>`s and tabs made
> of two more. Rebuild the dialog on the native `<dialog>`, and the tabs on the
> APG tabs pattern.

**Duration**: 50 min · **Chapter**: 10 — Rich components

## Goal

Chapter 10 — For a rich component, follow the APG method: pick the pattern,
apply its roles, implement its keyboard, then test it. Here:

- **a modal dialog** that takes the focus, keeps it, closes on Escape and gives
  it back — WCAG 2.1.1 Keyboard (A), 2.1.2 No Keyboard Trap (A), 2.4.3 Focus
  Order (A), 4.1.2 Name, Role, Value (A); RGAA 7.1, 7.3, 12.8
- **tabs** exposed as `tablist` / `tab` / `tabpanel`, with their selected
  state, one tab stop, and the arrow keys — WCAG 1.3.1, 2.1.1, 4.1.2; RGAA 7.1, 7.3

## Setup

```bash
cd workshops/10_components
npx serve .
```

The places to work on are marked `TODO workshop 10` in `index.html` and
`script.js`. `style.css` already styles both versions (`.details`,
`::backdrop`, `[role="tab"][aria-selected="true"]`): you should not need to
touch it.

**The bugs you are about to fix**, with the keyboard and a screen reader:

- Enter on *View details of The Little Prince*: the box appears, but the focus stays
  on the button behind it. Tab wanders through the page under the overlay.
  Escape does nothing. A screen reader never says *"dialog"*.
- Close it: the focus is wherever you left it — often nowhere.
- *Bookings* and *Statistics* are `<div>`s: Tab skips them, Enter does nothing.
  Only a mouse can switch tabs, and no one hears which one is selected.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | A native `<dialog>`, named by its heading | `index.html` | *"The Little Prince, dialog"* |
| 2 | `showModal()`, and the focus back on `close` | `script.js` | Escape closes, the focus returns to the opener |
| 3 | Tabs: the roles and states | `index.html` | *"Bookings, tab, selected, 1 of 2"* |
| 4 | Tabs: one tab stop, arrows, Home/End | `script.js` | Arrows switch tabs, Tab leaves the tablist |

## Steps

### 1. A real dialog — `index.html`

Replace `#modal-overlay` and the `<div class="modal" id="details">` by:

```html
<dialog class="details" id="details" aria-labelledby="details-title">
  <h2 id="details-title">Details</h2>
  <dl id="details-content"></dl>
  <form method="dialog">
    <button type="submit">Close</button>
  </form>
</dialog>
```

- `aria-labelledby` names the dialog after its heading, which the script
  already fills with the event's name.
- A button in a `<form method="dialog">` closes the dialog, with no
  JavaScript.
- No overlay `<div>`: `::backdrop` draws it.

### 2. Open it modal, give the focus back — `script.js`

`showModal()` does most of the contract for you:

| You get, for free | You still do |
|---|---|
| the focus moves into the dialog | remember which button opened it |
| the page behind is `inert` (no Tab, no virtual cursor) | give the focus back on `close` |
| Escape closes it | (optional) close on a backdrop click |
| the `dialog` role and modal state | |

1. `openDetails(booking)` is already called with the button as a second
   argument: add an `opener` parameter, keep it in a variable, then call `dialog.showModal()`.
2. Listen **once**, in `initDetails()`, for the dialog's `close` event — it
   fires for Escape, the Close button and `dialog.close()` alike — and focus the
   opener there.
3. Delete `closeDetails()` and the old listeners on `#details-close` and
   `#modal-overlay`.
4. *(Optional)* A click on the backdrop lands on the `<dialog>` element itself:
   `if (event.target === dialog) dialog.close()`.

**Check it**: Enter on *View details of The Little Prince*. The screen reader says
*"The Little Prince, dialog"*. Tab cycles between the Close button and the browser's
own UI, never the page. Escape: closed, the focus is back on the same *View
details* button. Same with *Close*.

→ **Done when** you can open and close it five times without the mouse and
never lose your place.

### 3. Tabs: roles and states — `index.html`

The APG *Tabs* pattern:

```html
<div class="tabs" role="tablist" aria-label="Views">
  <button type="button" role="tab" id="tab-bookings"
          aria-selected="true" aria-controls="panel-bookings">Bookings</button>
  <button type="button" role="tab" id="tab-stats"
          aria-selected="false" aria-controls="panel-stats" tabindex="-1">Statistics</button>
</div>
<section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">…</section>
<section id="panel-stats" role="tabpanel" aria-labelledby="tab-stats" tabindex="0" hidden>…</section>
```

- `<button>`, not `<div>`: focusable and clickable from the start.
- Each panel is named by its tab (`aria-labelledby` now points at the tab, not
  the `<h2>`).
- `tabindex="0"` on the Statistics panel: it holds a table and no control, so
  Tab can still reach its content.

### 4. Tabs: the keyboard — `script.js`

One **tab stop** for the whole tablist (roving `tabindex`): the selected tab has
`tabindex="0"`, the others `-1`. Inside, the arrows move. With **automatic
activation**, moving the focus also selects the tab — fine here, the panels are
already in the page.

1. Write a `select(tab)` function: for each tab, set `aria-selected`,
   `tabIndex` (0 or -1) and the `hidden` of its panel (found through
   `aria-controls`); then focus `tab`.
2. Call it on `click`.
3. One `keydown` listener on the tablist: ArrowRight → next (wraps to the
   first), ArrowLeft → previous (wraps to the last), Home → first, End → last.
   `event.preventDefault()` for those keys only — Tab must keep working.

**Check it**: Tab to *Bookings*: *"Bookings, tab, selected, 1 of 2"*. ArrowRight:
Statistics is selected, its table shows. Tab: the focus goes to the panel, not
to the other tab. Shift+Tab: back on *Statistics*.

→ **Done when** Tab enters and leaves the tablist in one step.

## Checking your work

```bash
pnpm run verify --dir workshops --tp 10
```

On top of the checks of workshops 03 to 09, it checks:

- the dialog: **no dialog shown at start**; **Enter on "View details of The
  Little Prince" opens a dialog**; **it is modal: a `<dialog>` opened with
  `showModal()`**; **it is named after the event (`aria-labelledby` on its
  heading)**; **the focus moved into it**; **Tab never reaches the page behind
  (inert)**; **Escape closes it**; **the focus is back on the button that opened
  it**; **the Close button closes it**, **and the focus is back on the button**
- the tabs: **a tablist with 2 tabs: Bookings, Statistics**; **Bookings is selected,
  Statistics is not**; **one tab stop: the unselected tab has `tabindex="-1"`**;
  **a tabpanel named "Bookings"**; **ArrowRight selects and focuses Statistics**,
  **shows its panel, hides the other**, **and swaps the tab stops**;
  **ArrowRight on the last tab wraps to the first**; **ArrowLeft on the first
  tab wraps to the last**; **Home goes to the first tab**; **End goes to the last
  tab**; **Tab leaves the tablist**
- **no error in the page**

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 10` prints only `OK`
- [ ] `grep -rn "TODO workshop 10" .` returns nothing but this README
- [ ] No error in the browser console

**By hand, mouse aside**

- [ ] The dialog is announced with the event's name, Escape closes it, the focus comes back
- [ ] With the dialog open, neither Tab nor the screen reader's virtual cursor reaches the page behind
- [ ] The tabs are announced as tabs, with *selected*, and switch with the arrows

**You can explain**

- [ ] What `showModal()` gives you that `show()` or `open` does not
- [ ] Why the focus must go back to the opener
- [ ] Why the tablist is one tab stop, and what roving `tabindex` means
- [ ] Automatic vs manual activation: when you would choose manual

## Going further

- Switch the tabs to **manual activation**: arrows move the focus only, Enter or
  Space selects. When is it the better choice (a panel that loads from the
  network)?
- Open the dialog with `dialog.show()` instead: what breaks? Then try a custom
  dialog with `role="dialog"`, `aria-modal="true"` and `inert` on the siblings —
  count the lines.
- Add `autofocus` on the Close button, or on the heading (`tabindex="-1"`):
  what does the screen reader read first in each case?

## Useful links

- [APG — Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [APG — Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [MDN — `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [MDN — `HTMLDialogElement.showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal)
- [Scott O'Hara — Having an open dialog](https://www.scottohara.me/blog/2019/03/05/open-dialog.html)
