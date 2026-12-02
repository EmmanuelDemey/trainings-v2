# Workshop 06 — Visual design — the solution

> The worked answer of `workshops/06_design/`. Compare **after** trying: diff the
> two folders to see every change.

```bash
diff -r workshops/06_design solutions/06_design
pnpm run verify --tp 06          # every line OK
```

The contrasts, before and after:

| Text | Starter | Solution |
|---|---|---|
| Result count, hints (on white) | `#9ca3af` — 2.54:1 | `#52606d` — 6.46:1 |
| Footer (on `#f1f5f9`) | `#9ca3af` — 2.32:1 | `#52606d` — 5.89:1 |
| Header links (on `#1d4ed8`) | `#93c5fd` — 3.72:1 | `#ffffff` — 6.70:1 |

## Where learners get stuck

- **The footer measured on white**: the picker shows 2.54:1, but the footer sits
  on `#f1f5f9`; `verify` reads the real background — 2.32:1. Pick a grey that
  passes on both.
- **The header links at 3.72:1 "pass as large text"**: large is 24 px, or 18.66 px
  bold. These are 15–16 px, normal weight: 4.5:1.
- **The dot given an `aria-label`**: a `<span>` with no role has no reliable
  name, and sighted users still only see a colour. Write the word.
- **Only `body` switched to `rem`**: the `h1` stays 30px while the text grows,
  and the hierarchy inverts at *Very large*. Convert the headings too.
- **`width: 960px` replaced by `width: 100%` alone**: no scroll, but 1.5 m lines on
  a wide screen. `max-width` keeps a readable measure.
- **`@media (prefers-reduced-motion: reduce) { animation: none }`**: it works,
  but the motion is the default and the opt-out an afterthought. Motion behind
  `no-preference` is safe when the query is unsupported.

## Explaining the choices

- **White header links**: the simplest colour that passes on the blue, and the
  current page keeps its underline — not a colour difference.
- **`aria-hidden="true"` on the dot**: it is decoration once the word is there;
  nothing to announce twice.
- **`rem`, not `em`**: no compounding inside nested elements; everything scales
  from the user's root size.
- **`padding: 1.5rem 1rem`**: 32 px side padding on a 320 px screen eats a fifth
  of the width.
- **The pulse kept for `no-preference`**: the brief was to respect the setting.
  Under 2.2.2 an endless animation should also be pausable — the *Going further*.
