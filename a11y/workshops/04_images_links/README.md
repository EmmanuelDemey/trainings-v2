# Workshop 04 — Images, links and buttons

> The structure is there; now the things users click. Name the logo link, make
> the clickable `<div>`s real links and buttons, give each icon-only and
> repeated button a name that says what — and whom — it acts on.

**Duration**: 30 min · **Chapter**: 04 — Images, links and buttons

## Goal

Chapter 04 — The right element, with the right name:

- **Text alternatives**: an image alone in a link says where the link goes;
  a decorative image has `alt=""` — WCAG 1.1.1 Non-text Content (A), RGAA 1.1, 1.2
- **Link or button**: a link goes somewhere, a button does something. A
  clickable `<div>` is neither — WCAG 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A), RGAA 7.1, 7.3
- **Link text** that makes sense out of context — WCAG 2.4.4 Link Purpose (A), RGAA 6.1, 6.2
- **Icon-only and repeated buttons** with a name that says the target — WCAG 4.1.2 (A), 2.5.3 Label in Name (A)

## Setup

```bash
cd workshops/04_images_links
npx serve .
```

**Files**: `index.html`, `create.html`, `script.js` (the rows are built by
`bookingRow()`, `detailsButton()`, `cancelButton()`). The `TODO workshop 4`
comments mark the places. The `el(tag, props, ...children)` helper sets any
prop with a `-` (`aria-label`, `data-id`) as an attribute.

**The bugs you are about to fix**, all visible — or audible — as shipped:

- The logo link is announced *"link"*, or *"logo.svg, link"*.
- **Tab never reaches** *Book a ticket*, the cancel icons, or the details' *Close*:
  they are `<div>`s.
- Five buttons say *"View details"*: of what?
- The links list holds a *"Read more"*: about what?

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Name the logo link through its `alt` | both pages | *"Encore - home, link"* |
| 2 | *Book a ticket*: a link; *Close*: a button | `index.html` | Both reached with Tab, activated with Enter |
| 3 | The cancel icon: a named `<button>`, a decorative image | `script.js` | *"Cancel Jazz on the Docks, button"* |
| 4 | *"View details of Jazz on the Docks"* | `script.js` | Five distinct names |
| 5 | *"Read more about mobile tickets"* | `index.html` | The link makes sense in the links list |

## Steps

### 1. The logo link — both pages

The image is the only content of the link: its `alt` **is** the link's name. Say
where it goes, not what it looks like.

```html
<!-- ❌ no name / "logo" / "ticket icon" -->
<!-- ✅ -->
<a class="brand" href="index.html"><img src="logo.svg" … alt="Encore - home" /></a>
```

**Check it**: devtools *Accessibility* pane on the link: *Name: "Encore - home"*.

→ **Done when** your screen reader says *"Encore - home, link"* on both pages.

### 2. A link and a button — `index.html`

*Book a ticket* opens another page: a **link**. *Close* acts in the page: a **button**.

```html
<!-- ❌ -->
<div class="button" onclick="location.href = 'create.html'">Book a ticket</div>
<!-- ✅ the class keeps the look -->
<a class="button" href="create.html">Book a ticket</a>

<button type="button" class="modal-close" id="details-close">Close</button>
```

A `<div onclick>` has no role, no focus, no Enter or Space, no *open in new tab*.
`role="button" tabindex="0"` plus key handlers would rebuild it — badly.

**Check it**: Tab reaches both; Enter follows the link; the middle click opens a
new tab. Open the details, Tab to *Close*, press Enter or Space.

→ **Done when** no `onclick` is left in the page.

### 3. The cancel button — `script.js`, `cancelButton()`

1. Build a `<button type="button">` instead of a `<div>`; keep its class and `data-id`
   (the click handler uses `.closest('.btn-cancel')`).
2. Name it with `aria-label`: `Cancel ${booking.event}`. The icon has no visible
   text to repeat, so `aria-label` is the right tool here.
3. The image is now **decorative**: the button has its name. `alt: ''`.

```js
el('button', { type: 'button', className: 'btn-cancel', 'data-id': …, 'aria-label': `Cancel …` },
  el('img', { src: 'cancel.svg', alt: '', width: 20, height: 20 }));
```

**Check it**: Tab to a cancel icon: *"Cancel Jazz on the Docks, button"*. Press Enter:
the booking goes away.

→ **Done when** 5 buttons are named *"Cancel <event>"*, and every `<img>` has an `alt`.

### 4. Five distinct "View details" — `script.js`, `detailsButton()`

The sighted user sees the event in the same row; the screen reader user, listing
buttons, hears five identical ones. Keep the visible text, add the rest **for the
ears only**:

```js
button.append(el('span', { className: 'sr-only' }, ` of ${booking.event}`));
// seen: "View details" — heard: "View details of Jazz on the Docks"
```

Why not `aria-label="Details of Jazz on the Docks"`? Voice control users say what they
**see**: *"click View details"*. The visible text must start the name — WCAG 2.5.3
Label in Name (A).

**Check it**: the buttons list (NVDA + F7, *Buttons*): five different names.

→ **Done when** 5 buttons are named *"View details of <event>"*.

### 5. "Read more" — `index.html`

```html
<a href="https://en.wikipedia.org/wiki/Mobile_ticketing">Read more about mobile tickets</a>
```

Or keep *"Read more"* visible and add `<span class="sr-only"> about mobile tickets</span>`.

**Check it**: the links list. Every link says where it goes.

→ **Done when** the *Read more* link makes sense alone.

### 6. *(Bonus)* Target size

The cancel button is `min-width: 2rem; min-height: 2rem` — 32 × 32 px. Measure it
in the devtools: does it pass WCAG 2.5.8 Target Size (Minimum, AA, 24 × 24)?

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 04` prints only `OK`. It replays workshop 03, then checks:
  - the logo link is named by its image: *"Encore - home"*
  - every `<img>` has an `alt` attribute
  - *"Book a ticket"* in the content is a link to `create.html`; no clickable `<div>` (`onclick`) left
  - the *"Read more"* link says what about: mobile tickets
  - 5 buttons *"View details of <event>"*, 5 buttons *"Cancel <event>"*
  - the cancel icons are decorative (`alt=""`)
  - the details have a real *"Close"* button
  - *"Cancel Jazz on the Docks"* removes that booking; no error in the page
- [ ] `grep -rn "TODO workshop 4" .` returns nothing

**By hand, mouse aside**

- [ ] Tab reaches *Book a ticket*, every *View details*, every *Cancel*, and *Close*
- [ ] Enter and Space activate the buttons; Enter follows the link
- [ ] The screen reader's links and buttons lists make sense out of context

**You can explain**

- [ ] Link or button: the question you ask to choose
- [ ] Why the logo's `alt` is the destination, and the cancel icon's is empty
- [ ] Why `.sr-only` for *View details*, but `aria-label` for *Cancel*

## Going further

- Replace `cancel.svg` by an **inline** `<svg>`: what does it need to stay out of
  the name (`aria-hidden="true"`)?
- A link that opens a new window: how do you warn about it (RGAA 13.2)?
- Turn on Voice Control (macOS) and say *"Click View details"*: which one opens?

## Useful links

- [WAI — An alt decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/)
- [WAI — Functional images](https://www.w3.org/WAI/tutorials/images/functional/)
- [Understanding WCAG 2.4.4 Link Purpose](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context)
- [Understanding WCAG 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name)
- [MDN — `<button>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)
