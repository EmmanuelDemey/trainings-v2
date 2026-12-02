# Workshop 06 — Visual design

> The markup is sound; the CSS is not. Raise the contrasts that fail, write the
> status instead of only colouring it, let the text follow the user's font size,
> make the page fit 320 px, and stop the banner moving for users who asked.

**Duration**: 35 min · **Chapter**: 06 — Colours, contrast and CSS

## Goal

Chapter 06 — Accessibility is also what the eyes get:

- **Text contrast** of 4.5:1 (3:1 for large text) — WCAG 1.4.3 Contrast (Minimum) (AA), RGAA 3.2
- **Not by colour alone** — WCAG 1.4.1 Use of Color (A), RGAA 3.1
- **Relative units**: the text follows the browser's font size — WCAG 1.4.4 Resize Text (AA), RGAA 10.4
- **Reflow** at 320 CSS px, no horizontal scroll — WCAG 1.4.10 Reflow (AA), RGAA 10.11
- **`prefers-reduced-motion`**: motion only for those who did not opt out —
  WCAG 2.3.3 Animation from Interactions (AAA) in spirit; an endless animation is also 2.2.2 Pause, Stop, Hide (A)

## Setup

```bash
cd workshops/06_design
npx serve .
```

**Files**: `style.css` (the colour variables at the top, `body`, `main`,
headings, `.banner`), `script.js` (`statusContent()`). The `TODO workshop 6`
comments mark the places.

**The bugs you are about to fix**, all visible as shipped:

- The result count (*"5 bookings shown"*) and the footer are pale grey, hard to read.
- The header links are light blue on blue.
- The *Status* column is a green or amber dot: which is which? And in grayscale?
- Set your browser's font size to *Very large*: the text does not grow.
- At 320 px wide, the page scrolls sideways.
- The phone wallet banner pulses, forever.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Measure, then fix the grey and the header link colours | `style.css`, `:root` | Every text ≥ 4.5:1 |
| 2 | Write *Confirmed* / *Waiting list* next to the dot | `script.js`, `statusContent()` | The status reads in grayscale and by ear |
| 3 | `px` → `rem` for font sizes | `style.css` | The text follows the browser setting |
| 4 | A fluid width | `style.css`, `main` | No horizontal scroll at 320 px |
| 5 | Animate only under `prefers-reduced-motion: no-preference` | `style.css`, `.banner` | *Reduce* stops the banner |

## Steps

### 1. Contrast — `style.css`, `:root`

1. In the devtools, inspect the text *"5 bookings shown"*, click its colour swatch:
   the picker shows the **contrast ratio** against the background. Do the same on
   the footer text (its background is `#f1f5f9`, not white) and on a header link.
2. Change `--color-text-light` and `--color-header-link` until each reaches 4.5:1.
   The picker draws the AA line: pick a colour below it.

| Text | Starter | Ratio | Needs |
|---|---|---|---|
| Result count, hints | `#9ca3af` on white | ? | 4.5:1 |
| Footer | `#9ca3af` on `#f1f5f9` | ? | 4.5:1 |
| Header links | `#93c5fd` on `#1d4ed8` | ? | 4.5:1 (15–16 px, normal weight) |

**Check it**: the Lighthouse or axe *color-contrast* check, or the
[WebAIM checker](https://webaim.org/resources/contrastchecker/).

→ **Done when** the three texts reach 4.5:1.

### 2. Not by colour alone — `script.js`, `statusContent()`

The dot carries the information alone. Write it, and hide the dot from assistive
tech — it now repeats the text:

```js
return [el('span', { className: `status-dot ${booking.status}`, 'aria-hidden': 'true' }), STATUS[booking.status]];
```

**Check it**: devtools *Rendering → Emulate vision deficiencies → Achromatopsia*:
the status still reads. With the screen reader: *"Status, Confirmed"*.

→ **Done when** each row says *Confirmed* or *Waiting list* in words.

### 3. Relative font sizes — `style.css`

`html { font-size: 100% }` already follows the browser setting; `body { font-size:
15px }` throws it away. Use `rem` (1rem = the user's root size):

```css
body { font-size: 1rem; }
h1, .page-title { font-size: 2rem; }      /* was 30px */
```

Do the same for the `h2` sizes (22px). Browser zoom scales `px` too; the font size
setting (*Settings → Appearance → Font size*) does not — and that is what many
low-vision users change.

**Check it**: set the browser font size to *Very large* (24 px) and reload.

→ **Done when** the body text is 16px with the default setting, and grows with it.

### 4. Reflow at 320 px — `style.css`, `main`

```css
main {
  width: 100%;
  max-width: 60rem;
  padding: 1.5rem 1rem;   /* was 24px 32px */
}
```

320 CSS px is 1280 px zoomed to 400 %: a low-vision user on a laptop meets the
mobile layout.

**Check it**: devtools device toolbar at **320 px**, or zoom to 400 %: no sideways
scroll. The table may scroll inside its own `.table-scroll` box — that is allowed
(data tables are an exception of 1.4.10).

→ **Done when** the page itself has no horizontal scroll at 320 px.

### 5. Reduced motion — `style.css`, `.banner`

Move the animation behind the media query: the user who asked for less motion
never gets it, the others still do.

```css
@media (prefers-reduced-motion: no-preference) {
  .banner { animation: pulse 1.5s ease-in-out infinite alternate; }
}
```

**Check it**: devtools *Rendering → Emulate CSS media feature
prefers-reduced-motion → reduce*. Or the OS setting (*Reduce motion*, *Show
animations*).

→ **Done when** with *reduce*, the banner stands still.

### 6. *(Bonus)* Forced colours

Windows *Contrast themes* (or devtools *Rendering → Emulate forced-colors:
active*): the coloured dots disappear — good thing step 2 wrote the text. The
current page in the menu keeps its `border-bottom`: borders survive, backgrounds
do not.

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 06` prints only `OK`. It replays workshops 03 to 05, then checks:
  - the footer text, the result count, and the header links on the blue header reach 4.5:1
  - the status is written, not only shown by a coloured dot
  - the text follows the browser font size (`rem`, not `px`): the body is 16px by default
  - at 320 px wide, no horizontal scroll (reflow)
  - with `prefers-reduced-motion: reduce`, the banner does not move
- [ ] `grep -rn "TODO workshop 6" .` returns nothing

**By hand, mouse aside**

- [ ] Grayscale emulation: every piece of information still reads
- [ ] Browser font size *Very large*: everything grows, nothing overlaps
- [ ] Zoom 400 %: no sideways scroll, nothing cut

**You can explain**

- [ ] Why 4.5:1 for this text, and when 3:1 is enough
- [ ] Why the dot gets `aria-hidden="true"` once the text is there
- [ ] What `rem` does that browser zoom does not need, and what users it serves
- [ ] Why the animation goes **inside** `no-preference`, not out of `reduce`

## Going further

- WCAG 1.4.12 Text Spacing: apply the
  [text spacing bookmarklet](https://www.html5accessibility.com/tests/tsbookmarklet.html).
  Does anything get cut?
- 2.2.2 asks for a way to **pause** any motion lasting more than 5 s, for every
  user: add a pause button, or stop the pulse after three cycles.
- Add a dark theme with `prefers-color-scheme: dark`, and measure every contrast again.

## Useful links

- [Understanding WCAG 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)
- [Understanding WCAG 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- [Understanding WCAG 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color)
- [MDN — `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/)
- [RGAA 4.1.2 — theme 3, Couleurs](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3)
