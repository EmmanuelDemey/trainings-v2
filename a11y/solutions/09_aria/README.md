# Workshop 09 — A disclosure and a live region — the solution

> The worked answer of `workshops/09_aria/`. Compare **after** trying: diff the
> two folders to see every change.

```bash
diff -r workshops/09_aria solutions/09_aria
pnpm run verify --tp 09          # every line OK
```

## Where learners get stuck

- **`!toggle.getAttribute('aria-expanded')`**: the attribute is a string, and
  `'false'` is truthy. The button gets stuck on one state. Compare with `'true'`.
- **Two sources of truth**: toggling `hidden` on one side and `aria-expanded`
  on the other, each from its own state. Derive both from the attribute.
- **`aria-controls="filter-panel"`**, a guessed id: it points nowhere.
  `verify` checks that the id exists and holds the checkboxes.
- **A `role="button"` or a `keydown` handler added "to be safe"**: the
  `<button>` already does it all. Use it to recall the first rule of ARIA.
- **`role="alert"` on the count**: it works, and interrupts the user on every
  keystroke. Let them hear it, then switch to `role="status"`.
- **The live region added by the script**: created with its text already
  inside, it is often not announced. It sits in the HTML, empty, from the start.

## Explaining the choices

- **Three attributes and three lines of JavaScript**: the element was already
  right; ARIA only exposes a state and an update the eyes could already see.
- **`aria-controls`** is kept because the APG pattern and RGAA list it, and
  JAWS can use it to jump to the panel; most other screen readers ignore it.
  It is not a substitute for the panel following the button in the DOM.
- **`role="status"`**, not `aria-live="polite"` alone: it brings
  `aria-atomic="true"`, so *"1 booking shown"* is read in full, not just *"1"*.
- **Not announced on load**: the region is filled by the first `render()`,
  before most screen readers have started reading — the first change after load
  is the one that counts.
