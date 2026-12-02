# Workshop 03 — Page structure

> Encore looks fine and is built from `<div>`s only. Give both pages a
> language, a title, landmarks, a named navigation and real headings: the
> skeleton a screen reader user navigates by.

**Duration**: 30 min · **Chapter**: 03 — Page structure

## Goal

Chapter 03 — The structure of a page is what assistive tech lists and jumps to:

- **`lang`** on `<html>` — WCAG 3.1.1 Language of Page (A), RGAA 8.3
- **A unique, descriptive `<title>`** — WCAG 2.4.2 Page Titled (A), RGAA 8.5, 8.6
- **Landmarks** `<header>`, `<nav>`, `<main>`, `<footer>` — WCAG 1.3.1 (A), RGAA 9.2, 12.6
- **A navigation as a list**, named, with `aria-current="page"` — WCAG 1.3.1 (A), RGAA 9.3
- **Headings h1–h6** in order, one `<h1>` — WCAG 1.3.1 (A), 2.4.6 (AA), RGAA 9.1

## Setup

```bash
cd workshops/03_structure
npx serve .
```

**Files**: `index.html`, `create.html`. The `TODO workshop 3` comments mark the
places. `style.css` already styles `header`, `nav ul`, `main`, `h1`, `h2`,
`footer` and `[aria-current="page"]`: the page looks the same when you are done.

**The bugs you are about to fix**, all audible as shipped:

- The tab title is *"Encore"* on both pages: which one is open?
- The landmarks list (D in NVDA, M in Orca, the rotor) is empty.
- The headings list holds one *"Statistics, heading level 4"* — no `<h1>`, no *Bookings*.
- The current page in the menu is bold for the eyes, and nothing for the ears.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | `lang="en"`, a title per page | both pages, `<head>` | The tab says *My tickets - Encore* |
| 2 | `<header>`, `<main>`, `<footer>` | both pages | The landmarks list shows banner, main, contentinfo |
| 3 | A named `<nav>` with a list and `aria-current` | both pages, header | *Main menu, navigation, list, 2 items* |
| 4 | One `<h1>`, then `<h2>`s | both pages | The headings list reads like a table of contents |
| 5 | *(Bonus)* `<section>`s named by their heading | `index.html` | Two *region* landmarks |

## Steps

### 1. Language and title — both pages

1. `<html lang="en">`. Without it, the screen reader reads with the user's
   default voice: English text in a French voice is barely understandable.
2. The title names **the page, then the site**: the specific part first, since it
   is what users hear first when switching tabs.

```html
<title>My tickets - Encore</title>     <!-- index.html -->
<title>Book a ticket - Encore</title>  <!-- create.html -->
```

**Check it**: open both pages in two tabs; the tab titles differ. In NVDA, NVDA + T
reads the title.

→ **Done when** each page has its own title, and `lang="en"`.

### 2. Landmarks — both pages

Replace the `<div>`s that play the role of a landmark by the element that has it:

| Starter | Element | Landmark role |
|---|---|---|
| `<div class="site-header">` | `<header class="site-header">` | banner |
| `<div class="content" id="main">` | `<main id="main">` | main |
| `<div class="footer">` | `<footer>` | contentinfo |

Keep `id="main"`: workshop 07's skip link targets it. A `<header>` is a *banner*
only when it is not inside `<main>`, `<article>`, `<section>`…

**Check it**: the landmarks list of your screen reader; or the devtools
*Accessibility* pane, *full accessibility tree* view.

→ **Done when** each page has exactly one banner, one main, one contentinfo.

### 3. The main navigation — both pages

```html
<nav class="site-nav" aria-label="Main menu">
  <ul>
    <li><a href="create.html">Book a ticket</a></li>
    <li><a href="index.html" aria-current="page">My tickets</a></li>
  </ul>
</nav>
```

- `aria-label` names the landmark: *"Main menu, navigation"*. Do not repeat the
  word *navigation* in the name; the role already says it.
- The list announces *"list, 2 items"* before the links.
- `aria-current="page"` goes on **the current page's link, and only it**: *My tickets* in
  `index.html`, *Book a ticket* in `create.html`. Drop `class="active"`: the CSS
  styles `[aria-current="page"]`, so one attribute serves the eyes and the ears.
- Leave the link order as it is: it is workshop 07's bug.

**Check it**: Tab to the current link: *"My tickets, link, current page"*.

→ **Done when** the menu is a named `<nav>`, a `<ul>` of 2 items, and only the
current page has `aria-current="page"`.

### 4. Headings — both pages

1. The page title `<div class="page-title">` becomes the **`<h1>`**: *My tickets*,
   *Book a ticket*. One per page.
2. In `index.html`, *Bookings* and *Statistics* are the two parts of the page:
   **`<h2>`**. *Statistics* is an `<h4>` for its size — the CSS styles `h2` the same.
3. The `<div class="section-title" id="details-title">` in the details box can
   become an `<h2>` too.

A heading level says where the section sits, not how big the text is. Need a
smaller look? Change the CSS, not the level.

**Check it**: the headings list (NVDA + F7, VO + U, or the HeadingsMap extension):
*h1 My tickets, h2 Bookings, h2 Statistics*.

→ **Done when** each page has one `<h1>`, and no level is skipped.

### 5. *(Bonus)* Sections named by their heading

```html
<section class="panel" id="panel-bookings" aria-labelledby="bookings-heading">
  <h2 id="bookings-heading">Bookings</h2>
```

A `<section>` becomes a *region* landmark only when it has a name. Two named
regions here are useful; ten would be noise.

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 03` (from the training folder) prints only `OK`. For **each page**, it checks:
  - `<html lang="en">`; a title that names the page, then the site
  - a banner (`<header>`), one main (`<main>`), a contentinfo (`<footer>`)
  - a navigation landmark named *"Main …"*, whose 2 links are list items
  - the current page link — and only it — marked `aria-current="page"`
  - one `<h1>`
  - and on `index.html`: the headings skip no level; *Bookings* and *Statistics* are `<h2>`
- [ ] `grep -rn "TODO workshop 3" .` returns nothing

**By hand, mouse aside**

- [ ] Your screen reader lists 4 landmarks per page, and jumps to *main*
- [ ] The headings list is a table of contents of the page
- [ ] The current page is announced in the menu

**You can explain**

- [ ] Why the title starts with the page and ends with the site
- [ ] Why a heading level is never chosen for its size
- [ ] Why `aria-current` rather than a class, and why on one link only
- [ ] When a `<header>` is not a banner, and when a `<section>` is a landmark

## Going further

- Add a breadcrumb: a second `<nav aria-label="Breadcrumb">`. Why does the main
  one now *need* its name?
- Wrap the search field and its button in the `<search>` element: which landmark
  does it give, and in which browsers?
- Validate both pages with the [W3C validator](https://validator.w3.org/nu/):
  duplicate `id`s and broken nesting are RGAA 8.2.

## Useful links

- [WAI — Page regions](https://www.w3.org/WAI/tutorials/page-structure/regions/)
- [WAI — Headings](https://www.w3.org/WAI/tutorials/page-structure/headings/)
- [MDN — `aria-current`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current)
- [Understanding WCAG 1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships)
- [Understanding WCAG 2.4.2 Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled)
- [RGAA 4.1.2 — theme 9, Structuration de l'information](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#9)
