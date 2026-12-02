# Workshop 12 — An automated audit — the solution

> The worked answer of `workshops/12_automated_audit/`. Compare **after**
> trying: diff the two folders to see every change.

```bash
diff -r workshops/12_automated_audit solutions/12_automated_audit
pnpm run verify --tp 12          # every line OK
```

## The regressions planted in the starter

The starter is the solution of workshop 10, plus a new banner icon, plus six
defects:

| # | Defect | Where | Found by | Criterion |
|---|---|---|---|---|
| 1 | `<html>` without `lang` | `create.html` only | axe / Lighthouse (`html-has-lang`), WAVE | WCAG 3.1.1 Language of Page (A), RGAA 8.3 |
| 2 | The new wallet icon has no `alt` | `index.html`, banner | axe / Lighthouse (`image-alt`), WAVE | WCAG 1.1.1 Non-text Content (A), RGAA 1.1 — it is decorative: `alt=""` |
| 3 | The *Cancel* buttons lost their `aria-label` | `script.js`, `cancelButton()` | axe / Lighthouse (`button-name`, ×5), WAVE (empty button) | WCAG 4.1.2 Name, Role, Value (A), RGAA 6.2 / 11.9 |
| 4 | `--color-text-light` set to `#9ca3af` | `style.css` | axe / Lighthouse (`color-contrast`), WAVE contrast | WCAG 1.4.3 Contrast (Minimum) (AA), RGAA 3.2 |
| 5 | `aria-controls="filter-panel"`: no such id | `index.html`, *Filters* | **not axe** (see below); WAVE may flag a broken ARIA reference; DevTools *Accessibility* pane; `verify` | WCAG 4.1.2 (A), RGAA 7.1 |
| 6 | `.btn-details:focus-visible { outline: none }` | `style.css` | **keyboard only**; `verify` | WCAG 2.4.7 Focus Visible (AA), RGAA 10.7 |

The fixes: `lang="en"`, `alt=""`, `'aria-label': \`Cancel ${booking.event}\``
back in `cancelButton()`, the grey back to `#52606d`, `aria-controls="filters"`,
the `outline: none` rule deleted.

## Where learners get stuck

- **`alt="Wallet"` on the banner icon**: the sentence next to it already says
  it; the screen reader would read *"Wallet, New: add your tickets to your phone wallet…"*.
  Decorative: `alt=""`.
- **The contrast fixed with a new hard-coded grey** on the footer: the result
  count uses the same variable and stays broken. Fix the variable.
- **`aria-label` added in the HTML**: the rows are built by `script.js`, the
  fix goes into `cancelButton()`. `verify` also replays workshop 04's *"Cancel
  Jazz on the Docks removes that booking"*.
- **Only `index.html` scanned**: the missing `lang` is on `create.html` only. A
  reminder that an audit covers a sample of pages, not the home page.
- **"axe says 0, we are done"**: two defects remain. Axe does not report the
  `aria-controls` one: on a collapsed control (`aria-expanded="false"`) the
  panel may legitimately not be in the DOM yet, so axe lets a missing reference
  pass — and in `verify`'s run with the filters open, it does not report it
  either. And no tool decides whether a focus indicator is visible
  enough — `outline: none` on `:focus-visible` is not something axe checks.
- **The outline missed in the keyboard pass**: learners Tab through the header
  and the search, see rings, and stop. The defect is on the *View details*
  buttons only. Ask them to Tab through a full row.

## Explaining the choices

- **axe DevTools vs Lighthouse**: Lighthouse runs axe-core with a subset of its
  rules and turns them into a weighted score. Same findings, less detail; the
  score of 100 means *"none of the checked rules failed"*.
- **WAVE**: its own engine. It shows issues in place, and the structure
  (headings, landmarks, ARIA) — useful for the manual pass. It raises more
  *alerts*, many of them to check by hand, not to fix.
- **What only the manual pass catches**: visible focus, focus order, whether an
  ARIA reference makes sense, whether a name is meaningful (`alt="image"` passes
  every tool). That is why `verify` has checks written for this app on top of
  axe — and why a CI should have both.
