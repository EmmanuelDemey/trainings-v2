---
layout: cover
background: https://cover.sli.dev
---

# 04 - Images, links and buttons

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Tell** an informative image from a decorative one, and write its `alt`
- **Handle** complex images, SVG, icon fonts, emoji and `<canvas>`
- **Choose** between a link and a button — and explain what a clickable `<div>` costs
- **Write** link texts that make sense out of context
- **Name** icon-only buttons, keeping the visible label in the name
- **Size** targets to at least 24×24 px

---

# Informative or decorative?

```html
<!-- Informative: the alt says what the image tells -->
<img src="logo.svg" alt="Encore">
<img src="ada.jpg" alt="Ada Lovelace, around 1840">

<!-- Decorative: empty alt, the screen reader skips it -->
<img src="divider.svg" alt="">

<!-- ❌ No alt at all: the file name is read, "IMG underscore 2034 dot jpg" -->
<img src="IMG_2034.jpg">
```

- **WCAG 1.1.1** Non-text Content (A) — RGAA 1.1 (informative), 1.2 (decorative)
- **Empty** is not **missing**: `alt=""` means "skip me"
- CSS `background-image` is invisible to screen readers: decoration only

---

# Writing a good `alt`

```html
<!-- ❌ Redundant, vague, or stuffed -->
<img src="chart.png" alt="Image of a chart">
<img src="ada.jpg" alt="photo">
<img src="ada.jpg" alt="Ada Lovelace portrait picture photo history free">

<!-- ✅ The information, in context -->
<img src="chart.png" alt="Bookings per month: a peak of 40 in April">
```

- Say what the image **tells here**, not what it is: same picture, different `alt`
- No "image of": the role is already announced
- Short — about one sentence. Text next to it already says it? `alt=""`
- RGAA 1.3: the alternative is relevant

---

# Complex images — `figure` and a long description

```html
<figure>
  <img src="plan.png" alt="Seating plan of the Grand Hall, described below">
  <figcaption>The Grand Hall, 1,200 seats</figcaption>
</figure>
<details>
  <summary>Text description of the seating plan</summary>
  <ul> … every area and its rows of seats … </ul>
</details>
```

- A chart, a diagram, a map: the `alt` **summarises**, a long description
  **details** — next to the image, available to everyone
- RGAA 1.6 / 1.7 (detailed description), 1.9 (caption tied with `<figure>`)

---

# Images of text, CAPTCHA, `<canvas>`

```html
<!-- ❌ A banner with text baked in: no zoom, no colours, no translation -->
<img src="banner-sale.png" alt="">

<!-- ✅ Real text, styled in CSS -->
<p class="banner">Mobile tickets in your phone wallet from 1 March</p>

<!-- ✅ Canvas: a name, and content as fallback -->
<canvas role="img" aria-label="Number of bookings per month"></canvas>
```

- **WCAG 1.4.5** Images of Text (AA), RGAA 1.8 — logos are exempt
- CAPTCHA: an `alt` that says what it is **and** another way in (audio, email) —
  RGAA 1.4 / 1.5. WCAG 2.2 **3.3.8** forbids a cognitive test for login without
  an alternative
- `<canvas>` is a bitmap: no tree inside — give a name and a text equivalent

---

# SVG, icon fonts and emoji

```html
<!-- Decorative SVG: hidden -->
<svg aria-hidden="true" focusable="false">…</svg>

<!-- Informative SVG: an image with a name -->
<svg role="img" aria-labelledby="wait-title"><title id="wait-title">Waiting list</title>…</svg>

<!-- ❌ An icon font: a private-use glyph, read as nothing or garbage -->
<i class="icon-trash"></i>
<!-- ✅ -->
<i class="icon-trash" aria-hidden="true"></i>

<!-- An emoji that carries meaning -->
<span role="img" aria-label="Sold out">🎟️</span>
```

- Inline SVG is not exposed as an image consistently: say it with `role="img"`
- `focusable="false"` is for old IE/Edge only — harmless
- An emoji is read by its Unicode name ("admission tickets") — name it in context

---

# A link goes, a button does

| | `<a href>` | `<button>` |
|---|---|---|
| It… | **goes** somewhere | **does** something |
| Examples | a page, an anchor, a file | submit, open a dialog, delete, sort |
| Keyboard | Enter | Enter **and** Space |
| Announced | "link" — links list | "button" |
| New tab, bookmark | ✅ | ❌ |

<br />

- **Ask**: does the URL change? A link. Does the state change? A button
- A link styled as a button stays a link — and the other way round
- RGAA 7.1: the element exposes the right role (**WCAG 4.1.2** Name, Role, Value, A)

<style>table { font-size: 0.85em; }</style>

---

# A clickable `<div>` is not a button

```html
<!-- ❌ Not focusable, not announced, Enter and Space do nothing -->
<div class="btn" onclick="bookTicket()">Book a ticket</div>

<!-- ❌ No href: not focusable, not in the links list -->
<a onclick="go('/events/3')">Jazz on the Docks</a>

<!-- ✅ -->
<button type="button" onclick="openDetails(3)">View details</button>
<a href="create.html">Book a ticket</a>
```

- `role="button"` + `tabindex="0"` gives the role and the focus — Enter, Space
  and `disabled` are still yours to code
- `<a href="#">`: focusable, but a fake URL — use a `<button>`
- **WCAG 2.1.1** (A) and **4.1.2** (A), RGAA 7.1

---

# Link text that makes sense

```html
<!-- ❌ The links list reads: "Read more, Read more, Read more" -->
<a href="/events/3">Read more</a>

<!-- ✅ Visible text -->
<a href="/events/3">Read more about Jazz on the Docks</a>

<!-- ✅ Same look, more context for screen readers -->
<a href="/events/3">Read more<span class="sr-only"> about Jazz on the Docks</span></a>

<!-- ✅ Image link: alt = the destination -->
<a href="index.html"><img src="logo.svg" alt="Encore - home"></a>
```

- **WCAG 2.4.4** Link Purpose in Context (A), RGAA 6.1; a link with no name
  fails RGAA 6.2
- Prefer visible or `.sr-only` text to `aria-label` (next slide)

---

# New window — say it

```html
<!-- ❌ The user loses the back button without warning -->
<a href="rgaa.pdf" target="_blank">RGAA</a>

<!-- ✅ -->
<a href="rgaa.pdf" target="_blank">
  RGAA (PDF, 1.2 MB<span class="sr-only">, opens in a new window</span>)
  <svg aria-hidden="true">…</svg>
</a>
```

- Warn in the text, or an icon with a text alternative (**WCAG 3.2.5** Change on Request, AAA)
- Better: do not open new windows unless needed
- Give the format and size of a downloadable file

---

# Icon-only buttons need a name

```html
<!-- ❌ Announced "button" — and nothing else -->
<button><svg aria-hidden="true">…</svg></button>

<!-- ✅ A name that says what, and on what -->
<button type="button">
  <svg aria-hidden="true">…</svg>
  <span class="sr-only">Cancel Jazz on the Docks</span>
</button>
```

- **WCAG 4.1.2** (A), RGAA 11.9: a relevant name
- Twenty "Cancel" buttons in a table: add the row's name
- A tooltip (`title`) is not a reliable name source

---

# Label in name — what you see is what you say

```html
<!-- ❌ Visible "Search", name "Find events": "click Search" fails -->
<button aria-label="Find events">Search</button>

<!-- ✅ The name starts with the visible text -->
<button aria-label="Search events">Search</button>
<button>Search</button>
```

- **WCAG 2.5.3** Label in Name (A): voice control users (Dragon, Voice Control)
  say the **visible** label
- Best: no `aria-label` at all — the content is the name

---

# Target size — 24×24 px

```css
/* ❌ A 16 px icon button, glued to its neighbour */
.icon-button { width: 16px; height: 16px; margin: 0; }

/* ✅ */
.icon-button { min-width: 24px; min-height: 24px; }
/* Better on touch screens */
.icon-button { min-width: 44px; min-height: 44px; }
```

- **WCAG 2.5.8** Target Size (Minimum) (AA, new in 2.2): **24×24 CSS px**, or
  enough spacing; **2.5.5** (AAA) asks 44×44
- Exceptions: inline links in a sentence, native controls
- Not in RGAA 4.1.2 (based on WCAG 2.1)

---

# Checklist — images, links and buttons

| ✅ Do | ❌ Avoid |
|---|---|
| `alt` on every `<img>`, `alt=""` if decorative | No `alt`, or `alt="image"` |
| A long description for charts | A 300-word `alt` |
| Decorative SVG / icon `aria-hidden="true"` | Icon fonts read as garbage |
| `<a href>` to go, `<button>` to act | `<div onclick>`, `<a href="#">` |
| Link text that names the destination | "Click here", "Read more" × 10 |
| Icon buttons with a name: "Cancel Jazz…" | An empty `<button>` |
| Name starts with the visible text | `aria-label` different from the label |
| Targets ≥ 24×24 px | 16 px icons side by side |

<style>table { font-size: 0.85em; }</style>

---

# Quiz — Images, links and buttons

**The site logo links to the home page. Its `alt`?**

- A) `alt=""`
- B) `alt="logo"`
- C) `alt="Encore - home"`
- D) No `alt`: the link is enough

<v-click>

**Answer: C** — The image is the link's only content: its `alt` is the link's name — say where it goes.

</v-click>

---

# Quiz — Images, links and buttons

**"Cancel" control on each row of a table: which element?**

- A) `<a href="#">Cancel</a>`
- B) `<div class="cancel" onclick="…">`
- C) `<button type="button">` named "Cancel Jazz on the Docks"
- D) `<span role="button">Cancel</span>`

<v-click>

**Answer: C** — It acts, so a button; the event's name tells the twenty buttons apart.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 04 — Images, links and buttons

workshops/04_images_links/
