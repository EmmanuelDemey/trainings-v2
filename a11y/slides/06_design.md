---
layout: cover
background: https://cover.sli.dev
---

# 06 - Colours, contrast and CSS

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Measure** a contrast ratio, and apply the 4.5:1 and 3:1 thresholds
- **Convey** information without relying on colour alone
- **Size** text and layout so the page survives 200 % text, 320 px and custom spacing
- **Hide** content the right way: from everyone, from eyes only, or from screen readers only
- **Respect** user preferences: forced colours, contrast, dark theme, reduced motion
- **Check** a mockup before a line of code is written

---

# Contrast ratio — the thresholds

| Content | AA | AAA |
|---|---|---|
| Text | **4.5:1** — WCAG 1.4.3 | 7:1 — WCAG 1.4.6 |
| Large text (24 px, or 18.66 px bold) | **3:1** — WCAG 1.4.3 | 4.5:1 — WCAG 1.4.6 |
| UI components, icons, graphs | **3:1** — WCAG 1.4.11 | — |

<br />

- RGAA 3.2 (text) and 3.3 (components and graphics)
- From 1:1 (same colour) to 21:1 (black on white)
- Exempt: logos, disabled controls, pure decoration

<style>table { font-size: 0.85em; }</style>

---

# Contrast — measure it

```css
/* ❌ #999 on white: 2.8:1 */
.muted { color: #999; }

/* ✅ #595959 on white: 7:1 */
.muted { color: #595959; }

/* ❌ A field border #ccc on white: 1.6:1 — the field is invisible */
input { border: 1px solid #ccc; }
/* ✅ */
input { border: 1px solid #767676; }   /* 4.5:1 */
```

- DevTools colour picker: ratio + AA / AAA lines
- axe DevTools, WAVE, WebAIM Contrast Checker, Colour Contrast Analyser
- Text over an image: measure the **worst** spot, or add a solid background

<!--
#767676 is the lightest grey with 4.5:1 on white. Demo the DevTools
picker on the Encore header link.
-->

---

# Not by colour alone

```html
<!-- ❌ A green or red dot: invisible to 1 man in 12, and to screen readers -->
<span class="dot dot-green"></span>

<!-- ✅ A text, the colour as a bonus -->
<span class="dot dot-green" aria-hidden="true"></span> Confirmed
```

```css
/* ❌ Links only blue in a paragraph */
p a { color: #0055cc; text-decoration: none; }
/* ✅ */
p a { color: #0055cc; text-decoration: underline; }
```

- **WCAG 1.4.1** Use of Color (A), RGAA 3.1
- Add text, an icon with a name, a pattern, an underline
- Same rule for shape and position: RGAA 10.9 / 10.10

---

# Relative units — text follows the user

```css
/* ❌ Ignores the browser's font size setting */
body { font-size: 14px; }
h1 { font-size: 32px; }

/* ✅ */
html { font-size: 100%; }
body { font-size: 1rem; }
h1 { font-size: 2rem; }
.card { max-width: 40rem; }
```

- **WCAG 1.4.4** Resize Text (AA), RGAA 10.4: readable at **200 %**
- Browser zoom works with `px`; the **font size setting** does not
- No fixed `height` on boxes that hold text

---

# Reflow — 320 px, one column

```css
/* ❌ A horizontal scrollbar at 320 px */
.layout { width: 1200px; }

/* ✅ */
.layout { max-width: 75rem; width: 100%; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); }
p { overflow-wrap: anywhere; }
```

```html
<!-- ❌ Blocks pinch-zoom -->
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
```

- **WCAG 1.4.10** Reflow (AA), RGAA 10.11: 320 CSS px = 1280 px zoomed to **400 %**
- Exempt: data tables, maps, diagrams (they may scroll in two directions)
- Test: zoom 400 %, or DevTools device toolbar at 320 px

---

# Text spacing

```css
/* What the user may apply — nothing may be cut or overlap */
* {
  line-height: 1.5 !important;
  letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important;
}
p { margin-bottom: 2em !important; }
```

```css
/* ❌ */ .badge { height: 20px; overflow: hidden; white-space: nowrap; }
/* ✅ */ .badge { min-height: 1.25rem; }
```

- **WCAG 1.4.12** Text Spacing (AA), RGAA 10.12
- Users with dyslexia or low vision use extensions that do exactly this

---

# Content on hover or focus

```css
/* ❌ Disappears when the mouse moves onto it, never on keyboard focus */
.info:hover + .tip { display: block; }

/* ✅ On focus too, and the tip can be hovered */
.info:is(:hover, :focus-visible) + .tip,
.tip:hover { display: block; }
```

- **WCAG 1.4.13** Content on Hover or Focus (AA), RGAA 10.13:
  **dismissible** (Escape), **hoverable**, **persistent**
- Escape needs a small script: chapter 10 (tooltips)

---

# CSS-generated content

```css
/* ❌ Information in ::before: not read reliably, lost when CSS is off */
.required::after { content: " (required)"; }

/* ✅ Decoration only */
.external::after { content: "↗"; }
```

- Screen readers read `content` inconsistently, and it cannot be selected
  or translated
- RGAA 10.2 / 10.3: information stays available and understandable without CSS
- Decorative `content` can get an empty alternative: `content: "↗" / "";`

---

# Hiding content — three tools

```css
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
```

| Technique | Seen | Read by screen reader |
|---|---|---|
| `display: none`, `hidden` | ❌ | ❌ |
| `.sr-only` | ❌ | ✅ |
| `aria-hidden="true"` | ✅ | ❌ |

- RGAA 10.8: hidden content is ignored by assistive tech
- ❌ `aria-hidden="true"` on a focusable element: focused but silent

<style>table { font-size: 0.85em; }</style>

---

# Forced colours and user preferences

```css
/* ❌ box-shadow and background images vanish in forced colours */
.card { border: none; box-shadow: 0 0 4px #0003; }
/* ✅ A transparent border shows up in forced colours */
.card { border: 1px solid transparent; box-shadow: 0 0 4px #0003; }

@media (forced-colors: active) { .dot { forced-color-adjust: none; } }
@media (prefers-contrast: more) { :root { --muted: #333; } }
@media (prefers-color-scheme: dark) { :root { --text: #f0f0f0; --bg: #121212; } }
@media (prefers-reduced-motion: reduce) { .banner { animation: none; } }
```

- Windows contrast themes replace your colours with system colours
- `prefers-reduced-motion`: motion causes nausea and dizziness (detail in chapter 11)
- DevTools → **Rendering**: emulate each one

---

# Design phase — check the mockups

- Contrast of **every** text and control, in every state (hover, disabled, error)
- Status, errors, links: never colour **alone**
- Mobile mockup at 320 px; long texts, long names
- Focus style designed (chapter 07), targets ≥ 24 px
- Heading levels and landmarks annotated on the mockup
- Image `alt`s and link texts written by the content team

<!--
A palette fixed late is a palette redone. Plugins in Figma check contrast;
annotation kits exist for headings and landmarks.
-->

---

# Checklist — colours, contrast and CSS

| ✅ Do | ❌ Avoid |
|---|---|
| Text ≥ 4.5:1, large text and UI ≥ 3:1 | Light grey on white |
| Colour + text / icon / underline | A coloured dot as the only status |
| `rem`, `max-width`, `min-height` | `px` font sizes, fixed widths and heights |
| One column at 320 px | `width: 1200px`, `user-scalable=no` |
| Tooltips on hover **and** focus, dismissible | Hover-only content |
| `.sr-only` for screen reader text | Information in `::before` |
| Test forced colours and reduced motion | `box-shadow` as the only border |

<style>table { font-size: 0.85em; }</style>

---

# Quiz — Colours, contrast and CSS

**Body text `#999` on white (2.8:1). Compliant with WCAG AA?**

- A) Yes: the AA threshold is 2:1
- B) Yes, if the text is bold
- C) No: body text needs 4.5:1
- D) No: it needs 7:1

<v-click>

**Answer: C** — 4.5:1 for text at AA (1.4.3); 7:1 is AAA.

</v-click>

---

# Quiz — Colours, contrast and CSS

**Text that only screen readers should read: which CSS?**

- A) `display: none`
- B) `visibility: hidden`
- C) A `.sr-only` class (clipped, 1 px, absolute)
- D) `aria-hidden="true"`

<v-click>

**Answer: C** — `display: none` and `visibility: hidden` hide it from everyone; `aria-hidden` does the opposite.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 06 — Visual design

workshops/06_design/
