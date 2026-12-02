---
layout: cover
background: https://cover.sli.dev
---

# 03 - Page structure

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Declare** the language of a page, and of a passage in another language
- **Write** a unique, descriptive `<title>` for every page
- **Split** a page into landmarks a screen reader can list and jump to
- **Build** a heading hierarchy that works as a table of contents
- **Choose** the right element for lists, articles, sections and quotations
- **Name** several navigations and mark the current page

---

# Doctype and language

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
  </head>
  <body>
    <p>Her motto was <span lang="fr">« Rien ne se perd »</span>.</p>
  </body>
</html>
```

- **WCAG 3.1.1** Language of Page (A), RGAA 8.3 / 8.4: the screen reader picks
  its voice, the browser its translation and spell checker
- **WCAG 3.1.2** Language of Parts (AA), RGAA 8.7: `lang` on the passage
- No doctype: **quirks mode** — RGAA 8.1

<!--
Demo: an English sentence inside lang="fr", read by NVDA — the French
voice mangles it.
-->

---

# A unique, descriptive page title

```html
<!-- ❌ The same title on every page -->
<title>Encore</title>

<!-- ✅ The specific part first: [page] - [site] -->
<title>My tickets - Encore</title>
<title>Book a ticket - Encore</title>
<title>2 errors - Book a ticket - Encore</title>
```

- **WCAG 2.4.2** Page Titled (A), RGAA 8.5 / 8.6
- The **first** thing a screen reader announces — and the name of the tab and
  the bookmark
- Ten tabs open: only the start of each title is visible

---

# Valid HTML, unique `id`s

```html
<!-- ❌ Two inputs, one id: the second label points at the first input -->
<label for="name">Last name</label>  <input id="name">
<label for="name">First name</label> <input id="name">

<!-- ✅ -->
<label for="last-name">Last name</label>   <input id="last-name">
<label for="first-name">First name</label> <input id="first-name">
```

- `for`, `aria-labelledby`, `aria-describedby`, `aria-controls` all resolve an
  `id`: a duplicate breaks them
- RGAA 8.2 (valid code). WCAG 2.2 dropped 4.1.1 Parsing, but broken relations
  still fail **WCAG 1.3.1** and **4.1.2**

---

# Landmarks — the skeleton of the page

| Element | Implicit role | Purpose |
|---|---|---|
| `<header>` (child of `<body>`) | `banner` | logo, main navigation |
| `<nav>` | `navigation` | a set of navigation links |
| `<search>` | `search` | the search form |
| `<main>` | `main` | the main content — **one** per page |
| `<aside>` | `complementary` | related content |
| `<footer>` (child of `<body>`) | `contentinfo` | legal, contact |
| `<section>` **with a name** | `region` | a named area worth jumping to |

- Screen readers list them and jump between them (**D** in NVDA, the rotor in
  VoiceOver) — **WCAG 1.3.1** (A), RGAA 9.2 and 12.6
- `<header>` / `<footer>` inside `<article>`, `<section>`, `<main>`… are
  **not** landmarks

<style>table { font-size: 0.8em; }</style>

---

# Landmarks — in the HTML

```html
<!-- ❌ A page of divs: no landmark to jump to -->
<div class="header">…</div>
<div class="content">…</div>

<!-- ✅ -->
<header>
  <a href="/">Encore</a>
  <nav aria-label="Main">…</nav>
</header>
<main>
  <search>
    <form><label for="q">Search by event</label> <input id="q" type="search"></form>
  </search>
  …
</main>
<footer>…</footer>
```

- **All** content sits in a landmark — axe flags the rest (`region` rule)
- `role="main"` on `<main>` is redundant today

<!--
Demo: NVDA Insert+F7, Landmarks; or the Accessibility tree in DevTools.
<search> wraps the form, it does not replace it.
-->

---

# Headings — the table of contents

```html
<!-- ❌ Bold text, a skipped level, a heading for its size -->
<p class="big-bold">My tickets</p>
<h1>Encore</h1>
  <h4>Filters</h4>

<!-- ✅ -->
<h1>My tickets</h1>
  <h2>Filters</h2>
  <h2>Results</h2>
    <h3>Confirmed bookings</h3>
```

- Most screen reader users skim a page **by headings** (**H**, **1**–**6** in NVDA)
- One `<h1>`, levels in order, none skipped — **WCAG 1.3.1** (A), RGAA 9.1
- **WCAG 2.4.6** Headings and Labels (AA): the text describes the section
- Level = structure, not size: restyle an `<h2>` in CSS if needed

---

# Lists — `<ul>`, `<ol>`, `<dl>`

```html
<!-- ❌ Lines that look like a list -->
<div>– Paris</div><div>– Lyon</div>

<!-- ✅ -->
<ul><li>Paris</li><li>Lyon</li></ul>               <!-- order does not matter -->
<ol><li>Fill in</li><li>Check</li><li>Send</li></ol> <!-- order matters -->
<dl>                                                 <!-- key → value(s) -->
  <dt>Date</dt>    <dd>12 February 2027</dd>
  <dt>Artists</dt> <dd>Nina Blue Trio</dd> <dd>The Harbour Band</dd>
</dl>
```

- Announced with its length: "list, 3 items" — **WCAG 1.3.1**, RGAA 9.3
- ⚠️ Safari + VoiceOver drops the semantics of a `<ul>` with
  `list-style: none`: add `role="list"` when it matters

---

# `<article>` and `<section>`

```html
<article>                                     <!-- stands on its own -->
  <h2>Jazz on the Docks</h2>
  <p>12 February 2027</p>
</article>

<section aria-labelledby="recent-title">      <!-- a themed part, named -->
  <h2 id="recent-title">Recently booked</h2>
  …
</section>
```

- `<article>`: a card, a post, a comment — makes sense out of the page
- `<section>`: a thematic group **with a heading**; named, it becomes a `region`
- A styling wrapper is a `<div>`
- The "outline algorithm" never existed in browsers: the `<hN>` level counts

---

# Navigation — named, with the current page

```html
<nav aria-label="Main">
  <ul>
    <li><a href="index.html" aria-current="page">My tickets</a></li>
    <li><a href="create.html">Book a ticket</a></li>
  </ul>
</nav>
<nav aria-label="Footer">…</nav>
```

```css
[aria-current="page"] { font-weight: bold; }   /* visible too */
```

- Several `<nav>`: each with a **different name**
- A list announces "2 items": the user knows the size of the menu
- `aria-current="page"` reaches the screen reader; a colour alone does not
  (**WCAG 1.4.1** Use of Color, A — RGAA 3.1)

---

# Quotations and abbreviations

```html
<blockquote cite="https://example.org/notes">
  <p>The Analytical Engine weaves algebraic patterns.</p>
</blockquote>
<p>She called it <q>poetical science</q>.</p>

<p><abbr title="Web Content Accessibility Guidelines">WCAG</abbr> 2.2</p>
```

- `<blockquote>` for a block, `<q>` inline — RGAA 9.4
- ❌ `<blockquote>` to indent text: it says "quote"
- `<abbr>`: the expansion helps everyone; `title` is not read reliably —
  expand the first occurrence in the text (**WCAG 3.1.4**, AAA)

---

# Checklist — page structure

| ✅ Do | ❌ Avoid |
|---|---|
| `<!doctype html>` and `<html lang="en">` | No `lang`, or the wrong one |
| `lang` on a foreign passage | A French quote read with an English voice |
| `<title>`: page first, then site | The same title on every page |
| `header`, `nav`, `main`, `footer`, `search` | A page of `<div class="header">` |
| One `<h1>`, levels without gaps | Headings picked for their size |
| `<ul>` / `<ol>` / `<dl>` | Dashes and `<br>` |
| Named `<nav>` + `aria-current="page"` | Current page shown by colour only |
| Unique `id`s | Copy-pasted components with static ids |

<style>table { font-size: 0.85em; }</style>

---

# Quiz — Page structure

**Which heading structure is correct?**

- A) `h1` "Encore", `h1` "My tickets", `h1` "Filters"
- B) `h1` "My tickets", `h2` "Filters", `h2` "Results", `h3` "Confirmed bookings"
- C) `h1` "My tickets", `h4` "Filters", `h4` "Results"
- D) No heading: bold `<p>` look the same

<v-click>

**Answer: B** — One `h1`, levels in order, none skipped (WCAG 1.3.1, RGAA 9.1).

</v-click>

---

# Quiz — Page structure

**Two `<nav>` elements in the same page: what do they need?**

- A) Nothing: one per page is the rule
- B) `role="navigation"` on each
- C) A different accessible name each, e.g. `aria-label="Main"` / `"Footer"`
- D) A `tabindex="0"` each

<v-click>

**Answer: C** — The landmarks list shows "Main navigation", "Footer navigation" instead of two identical entries.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 03 — Page structure

workshops/03_structure/
