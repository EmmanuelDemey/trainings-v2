# Workshop 07 — Keyboard and focus — the solution

> The worked answer of `workshops/07_keyboard_focus/`. Compare **after** trying:
> diff the two folders to see every change.

```bash
diff -r workshops/07_keyboard_focus solutions/07_keyboard_focus
pnpm run verify --tp 07          # every line OK
```

## Where learners get stuck

- **The skip link hidden with `display: none`** or `visibility: hidden`: it never
  gets the focus. `verify` then reports the first Tab on the logo.
- **The skip link added inside `<header>`**, or after the logo: it is no longer
  the first Tab stop. It must be the first child of `<body>`.
- **Enter scrolls, but the next Tab goes back to the header**: `tabindex="-1"`
  is missing on `<main>`. Most visible in Firefox and Safari.
- **`:focus` instead of `:focus-visible`**: the ring shows after every mouse
  click on a button. Not a WCAG failure, but the reason designers ask for
  `outline: none` in the first place.
- **The ring is invisible on the header**: blue on blue. Measure it live with
  the DevTools colour picker; the yellow `#fbbf24` reaches well over 3:1 on
  `#1d4ed8`.
- **Only one page fixed**: the `row-reverse` rule is shared, but the `<li>`
  order and the skip link live in each HTML file. `verify` checks both pages.
- **The focus moved before `render()`**: the button is replaced by the
  re-render, so the focus is lost again. Remember the position first, focus
  after.

## Explaining the choices

- **Position, not id**: after a cancellation, the natural place is the row that took
  the cancelled one's place — the user carries on down the list. The `<h1>` is the
  fallback when the table is empty; it gets `tabIndex = -1` only then.
- **`outline`, not `box-shadow`**: an outline survives forced colours (Windows
  High Contrast); a shadow is removed.
- **`main:focus { outline: none }`**: `<main>` is a skip-link target, not a
  control; a ring around the whole content would only confuse.
- **Fix the DOM, not the CSS**: `row-reverse` and `order` change what the eyes
  see, never the tab order or the reading order of a screen reader. The HTML
  order is the one truth.
