# Workshop 09 — A disclosure and a live region

> Workshop 08's app, with a *Filters* button that never says whether it is open,
> and a result count that changes silently. Add just enough ARIA to make both
> heard — and keep it in sync.

**Duration**: 30 min · **Chapter**: 09 — ARIA

## Goal

Chapter 09 — ARIA changes what the accessibility tree says, never what the
element does. Here the elements are already the right ones (a `<button>`, a
`<p>`); what is missing is their **state** and their **updates**:

- **a disclosure button** exposes its state with `aria-expanded`, kept in sync —
  WCAG 4.1.2 Name, Role, Value (A); RGAA 7.1
- **it points to its panel** with `aria-controls` — RGAA 7.1
- **a status message is announced** without moving the focus, through
  `role="status"` — WCAG 4.1.3 Status Messages (AA); RGAA 7.5

## Setup

```bash
cd workshops/09_aria
npx serve .
```

The places to work on are marked `TODO workshop 9` in `index.html` and
`script.js`.

**The bugs you are about to fix**, audible with a screen reader:

- Tab to *Filters*: *"Filters, button"*. Press Enter: the checkboxes appear, but
  nothing tells you that something opened, or where.
- Type `jazz` in the search: the table shrinks to one row, and *"1 booking shown"*
  appears. A screen reader user, still in the search field, hears nothing.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | `aria-expanded` + `aria-controls` on the button | `index.html` | *"Filters, button, collapsed"* |
| 2 | Keep `aria-expanded` in sync with the panel | `script.js` | *"expanded"* / *"collapsed"* on each press |
| 3 | The result count becomes a live region | `index.html` | Typing a search announces the count |
| 4 | *(Bonus)* Style from the ARIA state | `style.css` | A chevron that turns with `aria-expanded` |

## Steps

### 1. Say what the button does — `index.html`

The pattern (APG *Disclosure*):

```html
<button type="button" aria-expanded="false" aria-controls="the-panel-id">Filters</button>
<div id="the-panel-id" hidden>…</div>
```

1. Add `aria-expanded="false"` (the panel starts hidden) and `aria-controls`
   pointing at the **id** of the panel of filters.
2. Keep the `<button>`: it already brings the role, the focus, and Enter/Space.
   No `role`, no `tabindex`, no `keydown` to add — the first rule of ARIA.

**Check it**: DevTools > *Elements* > *Accessibility* pane on the button:
*Expanded: false*, *Controls: filters*. With a screen reader: *"Filters, button,
collapsed"*.

### 2. Keep it in sync — `script.js`

`initFilters()` only toggles `panel.hidden`. ARIA has no behaviour: if the
script does not update `aria-expanded`, the button lies.

1. In the click handler, read the current state from the attribute, write the
   opposite, and set `hidden` from the same value:

   ```js
   const expanded = toggle.getAttribute('aria-expanded') === 'true';
   // aria-expanded becomes !expanded, the panel is hidden when it was expanded
   ```

   Note that `getAttribute` returns a **string**: `'false'` is truthy.

**Check it**: Enter, Space, Enter: the screen reader says *expanded*,
*collapsed*, *expanded*, and the checkboxes follow.

→ **Done when** the attribute and the panel never disagree.

### 3. Announce the count — `index.html`

`render()` already writes *"N bookings shown"* into `#results-count` on each
search or filter change. Make that paragraph a polite live region:

```html
<p class="results-count" id="results-count" role="status"></p>
```

`role="status"` is `aria-live="polite"` + `aria-atomic="true"`: read when the
user pauses, in full. Two rules:

- the region must be **in the page before** its text changes — inserting a new
  `role="status"` element with its text already inside is often not read;
- **polite**, not `role="alert"`: a result count is not urgent, and an alert on
  each keystroke would drown the user.

**Check it**: with a screen reader, type `jazz` in the search: *"1 booking shown"*.
Delete it: *"5 bookings shown"*. Untick *Confirmed* in the filters: the count is read too.

### 4. *(Bonus)* Style from the state — `style.css`

Add a chevron to the button that points down when collapsed and up when
expanded, with `[aria-expanded="true"]` as the selector. The style can no longer
drift from what the screen reader hears.

## Checking your work

```bash
pnpm run verify --dir workshops --tp 09
```

On top of the checks of workshops 03 to 08, it checks:

- **"Filters" is a button with `aria-expanded="false"`**
- **`aria-controls` points to the panel of filters** (an element with that id, holding the checkboxes)
- **Enter expands it**: `aria-expanded="true"`, the filters are shown
- **Space collapses it**: `aria-expanded="false"`, the filters are hidden
- **the result count is a `role="status"` region, in the page from the start**
- **typing a search updates it: "1 booking shown"**
- **no error in the page**

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 09` prints only `OK`
- [ ] `grep -rn "TODO workshop 9" .` returns nothing but this README
- [ ] No error in the browser console

**By hand, mouse aside**

- [ ] The screen reader says *collapsed* / *expanded* on the *Filters* button, and it is true
- [ ] Typing a search, or changing a filter, announces the new count
- [ ] The count is not announced on page load, and not interrupting

**You can explain**

- [ ] Why no `role="button"` or `tabindex` was needed
- [ ] What `role="status"` changes compared with `role="alert"`
- [ ] Why the live region must exist before its text changes
- [ ] What `aria-controls` brings, and why screen readers mostly ignore it

## Going further

- Replace the button and panel by `<details>`/`<summary>`. What do you gain?
  What do you lose (styling, the state exposed by each screen reader)?
- Debounce the update of the count (300 ms): does it change what you hear when
  you type fast?
- Open the DevTools *Accessibility* tree with the *full-page* view: find the
  `status` node and its *live* properties.

## Useful links

- [APG — Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
- [Using ARIA — the 5 rules](https://www.w3.org/TR/using-aria/)
- [WCAG 4.1.3 Status Messages — Understanding](https://www.w3.org/WAI/WCAG22/Understanding/status-messages)
- [MDN — `aria-expanded`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded)
- [MDN — `status` role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)
