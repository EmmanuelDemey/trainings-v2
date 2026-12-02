# Workshop 07 — Keyboard and focus

> Workshop 06's app, with a focus nobody can see, a header that tabs backwards,
> a field that jumps the queue and a cancel button that drops the focus. Make
> the whole app usable with the keyboard alone.

**Duration**: 30 min · **Chapter**: 07 — Keyboard and focus

## Goal

Chapter 07 — The keyboard is the common ground of screen readers, switch
access, voice control and power users. In this workshop you make sure that:

- **a skip link** lets you jump over the header — WCAG 2.4.1 Bypass Blocks (A), RGAA 12.7
- **the focus is always visible**, with an outline of your own — WCAG 2.4.7 Focus Visible (AA), RGAA 10.7;
  its colour stands out from what surrounds it — WCAG 1.4.11 Non-text Contrast (AA)
- **the tab order follows the visual order** — WCAG 2.4.3 Focus Order (A), RGAA 12.8
- **the focus never gets lost** when the element that had it disappears — WCAG 2.4.3

## Setup

```bash
cd workshops/07_keyboard_focus
npx serve .
```

Put the mouse aside for the whole workshop. Every place to work on is marked
with a `TODO workshop 7` comment in `index.html`, `create.html`, `style.css`
and `script.js`.

**The bugs you are about to fix**, all visible (or rather invisible) as shipped:

- Press Tab a few times: you cannot tell where you are. `*:focus { outline: none }`
  removed the ring for everybody.
- The header shows *My tickets*, then *Book a ticket*; Tab reaches *Book a ticket* first.
- On `index.html`, the first Tab jumps straight to the search field, before
  the logo and the menu.
- There is no way to skip the header: a keyboard user tabs through it on every page.
- Focus a *Cancel* button and press Enter: the booking goes, and the next Tab
  starts again from the top of the page.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Our own `:focus-visible` outline | `style.css` | Every Tab stop shows a 3px ring, yellow on the blue header |
| 2 | Tab follows the eyes | `style.css`, `index.html` | Logo, My tickets, Book a ticket, then the content |
| 3 | A skip link | `index.html`, `create.html`, `style.css` | First Tab shows it, Enter lands in `<main>` |
| 4 | The focus survives a cancellation | `script.js` | After Cancel, Tab carries on from the next row |

## Steps

### 1. See the focus — `style.css`

1. Remove the `*:focus { outline: none; }` rule.
2. Add an outline of your own, on `:focus-visible` (keyboard focus, not every
   mouse click), at least 2px thick:

   ```css
   a:focus-visible,
   button:focus-visible,
   input:focus-visible,
   [tabindex]:focus-visible {
     outline: 3px solid var(--color-focus);
     outline-offset: 2px;
   }
   ```

3. The header is blue (`#1d4ed8`), and so is `--color-focus`: a blue ring on a
   blue header is a 1:1 contrast. Give the header links another colour (a
   yellow such as `#fbbf24` works).

**Check it**: Tab through both pages. Every stop shows a ring, including the
links of the header. Click a button with the mouse: no ring — that is what
`:focus-visible` is for.

→ **Done when** you never lose sight of the focus.

### 2. Tab follows the eyes — `style.css`, `index.html`

1. `flex-direction: row-reverse` on `.site-nav` draws the links in the reverse of
   their HTML order. Delete that rule, and put the `<li>`s in the order you want
   on screen — in **both** pages. The DOM order *is* the tab order.
2. Remove `tabindex="3"` from the search field. A positive `tabindex` puts an
   element before everything else in the tab order; only `0` and `-1` are ever
   needed.

**Check it**: from the top of the page, Tab goes logo, My tickets, Book a ticket,
then on through the content, top to bottom.

→ **Done when** there is no positive `tabindex` left and the header reads and
tabs in the same order.

### 3. A skip link — `index.html`, `create.html`, `style.css`

1. Make it the **first element of `<body>`**, in both pages:

   ```html
   <a class="skip-link" href="#main">Skip to main content</a>
   ```

2. Add `tabindex="-1"` to `<main id="main">`: the browser then really moves
   the focus there, and the next Tab continues from inside `<main>` (without it,
   some browsers only scroll). Add `main:focus { outline: none; }` — `<main>` is
   a target, not a control.
3. Hide it off-screen until it gets the focus. Not with `display: none` or
   `visibility: hidden`: those take it out of the tab order.

   ```css
   .skip-link { position: absolute; top: 0; left: 0; transform: translateY(-100%); /* … */ }
   .skip-link:focus { transform: none; }
   ```

**Check it**: reload, press Tab once: the link appears at the top left. Enter,
then Tab: the focus is on the first control of the content, not in the header.
With a screen reader, Enter on the link announces the main landmark.

→ **Done when** both pages have it.

### 4. Don't lose the focus — `script.js`

`cancelBooking()` re-renders the table: the button that had the focus is gone,
and the focus falls back to `<body>`.

1. Before removing the booking, note the **position** of its *Cancel* button
   among `.btn-cancel`.
2. After `render()`, focus the *Cancel* button now at that position — the next
   row's — or the last one if you cancelled the last row.
3. When no row is left, focus a heading instead. A heading is not focusable:
   give it `tabIndex = -1` first.

**Check it**: Tab to *Cancel Jazz on the Docks*, Enter. The focus is on the next
row's *Cancel* button, with its ring. With a screen reader, its name is read.
Cancel all five bookings: the focus ends on the heading.

→ **Done when** `document.activeElement` is never `<body>` after a cancellation
(type `document.activeElement` in the console to check).

## Checking your work

```bash
pnpm run verify --dir workshops --tp 07
```

On top of the checks of workshops 03 to 06, it checks:

- on both pages, **the first Tab lands on a skip link to `#main`**, **the
  focused skip link is on screen**, and **activating it moves the focus to `<main>`**
- **no positive tabindex**
- **Tab follows the visual order: logo, My tickets, Book a ticket**
- **a focused link shows our own outline (≥ 2px)** — not `none`, not the browser's `auto` ring
- **in the blue header, the outline is not blue**
- **cancelling a booking moves the focus somewhere useful, not to `<body>`**
- **no error in the page**

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 07` prints only `OK`
- [ ] `grep -rn "TODO workshop 7" .` returns nothing but this README
- [ ] No error in the browser console

**By hand, mouse aside**

- [ ] You can reach and use every control of both pages with Tab, Shift+Tab, Enter and Space
- [ ] You always see where the focus is, on white and on blue
- [ ] The skip link shows on the first Tab and takes you into the content
- [ ] After a cancellation, the next Tab continues from the table

**You can explain**

- [ ] Why `:focus-visible` and not `:focus`, and why never `outline: none` alone
- [ ] Why a positive `tabindex` and a CSS `order` / `row-reverse` both break 2.4.3
- [ ] Why `<main>` needs `tabindex="-1"` and not `tabindex="0"`

## Going further

- **2.4.11 Focus Not Obscured (AA, WCAG 2.2)**: add a sticky header
  (`position: sticky; top: 0`) and Tab down the table. Is the focused button
  hidden under the header? Fix it with `scroll-padding-top` on `html`.
- Turn on **Windows High Contrast** (or `forced-colors` emulation in DevTools,
  *Rendering* tab): does your outline still show? A `box-shadow` focus would not.
- Try the page with **Firefox** and **Safari**: on macOS, Safari only tabs to
  links once *Press Tab to highlight each item* is on.

## Useful links

- [WCAG 2.4.7 Focus Visible — Understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible)
- [WCAG 2.4.3 Focus Order — Understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-order)
- [WCAG 2.4.1 Bypass Blocks — Understanding](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks)
- [MDN — `:focus-visible`](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)
- [WebAIM — Keyboard accessibility](https://webaim.org/techniques/keyboard/)
