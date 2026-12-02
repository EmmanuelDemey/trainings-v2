---
layout: cover
background: https://cover.sli.dev
---

# 13 - SPAs, frameworks — and conclusion

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Handle** a client-side route change: title, focus, announcement
- **Spot** what React, Vue and Angular give you and what they break
- **Choose** a headless accessible component library
- **Recognise** the limits of the shadow DOM for ARIA references
- **Keep** accessibility alive in your project after the training

---

# What a SPA breaks

| A real page load | A client-side route change |
|---|---|
| New `<title>` | the old one stays |
| The screen reader announces the page | **silence** |
| Focus back to the top | focus stays on the link — or falls to `<body>` |

- **WCAG 2.4.2** Page Titled (A), RGAA 8.6 · **WCAG 2.4.3** Focus Order (A),
  RGAA 12.8 · **WCAG 4.1.3** Status Messages (AA), RGAA 7.5
- Next.js, Nuxt (`<NuxtRouteAnnouncer>`) and SvelteKit ship a route
  announcer; Angular sets the title (route `title`), announces nothing

---

# Route change — title, focus, announcement

```js
// after the router rendered the new view
function onRouteChange(title) {
  document.title = `${title} - Encore`;          // ✅ 2.4.2

  const h1 = document.querySelector('main h1');
  h1.setAttribute('tabindex', '-1');                // focusable by script only
  h1.focus();                                       // ✅ the reader reads the h1
}
```

```html
<!-- or: an announcer that exists BEFORE the change -->
<div role="status" class="sr-only" id="route-announcer"></div>
```

- Pick **one** strategy: focusing the `<h1>` already reads it — an extra
  announcement is heard twice
- Do not move focus on the first load, nor when only a filter changes

---

# What frameworks give — and break

```jsx
// React — ❌ a <div> wrapper breaks <ul> > <li>
const Item = ({ p }) => <div><li>{p.name}</li></div>;
// ✅ a fragment adds nothing to the DOM
const Item = ({ p }) => <><li>{p.name}</li></>;

// React — the label still needs its for
<label htmlFor="name">Name</label><input id={useId()} />   // ❌ ids differ
```

- React: `htmlFor`, `useId()` for unique ids, fragments, **stable `key`s**
  (a bad key re-creates the node and loses the focus)
- Vue: `:aria-expanded="open"` — `v-bind` writes `"true"` / `"false"`
- Angular: `[attr.aria-expanded]`, CDK `a11y` (`FocusTrap`, `LiveAnnouncer`,
  `FocusMonitor`)
- Linters: `eslint-plugin-jsx-a11y`, `eslint-plugin-vuejs-accessibility`,
  `@angular-eslint/template`

<!--
The useId line: call it once, store it, use it in both htmlFor and id.
-->

---

# Headless accessible libraries

| Stack | Libraries |
|---|---|
| React | **React Aria**, **Radix UI**, Headless UI, Ariakit |
| Vue | **Reka UI** (ex-Radix Vue), Headless UI |
| Angular | **Angular CDK**, Angular Aria |
| Svelte | Bits UI, Melt UI |

- **Headless** = roles, states, keyboard and focus done for you, **no
  styling**: you keep your design system
- A dialog, tabs, a combobox: chapter 10's work, already tested
- They guarantee the **pattern**, not your labels, contrast or focus style

<style>
table { font-size: 0.85em; }
</style>

---

# Web Components — the shadow DOM

```html
<!-- ❌ the id lives in another root: the reference is broken -->
<label for="name">Name</label>
<my-input>
  #shadow-root
    <input id="name">
</my-input>
```

- `for`, `aria-labelledby`, `aria-describedby`, `aria-controls` **cannot
  cross** a shadow boundary
- Put the label **inside** the component, or pass the text as an attribute
- Use a **native element** inside (`<button>`, `<input>`) rather than a role
  on the host; `ElementInternals` sets role and states on the host itself

---

# Choosing a library — the checklist

- It has an **accessibility page**: patterns, keyboard, screen readers tested
- It follows the **APG** patterns
- **Unplug the mouse** on its docs: dialog, menu, combobox, tabs
- **Turn on a screen reader** on the same demos
- Read its **issues** labelled `a11y` / `accessibility`
- It renders **native elements** when they exist

> A library that never mentions accessibility has probably never tested it.

---

# Checklist — SPAs and frameworks

| ✅ Do | ❌ Avoid |
|---|---|
| Update `document.title` on each route | One title for the whole app |
| Move focus to the `<h1>` or announce | Leaving focus on a removed link |
| Fragments, stable keys, `useId` | Wrapper `<div>`s, index keys on lists that change |
| Router links render `<a href>` | `<span onClick={navigate}>` |
| A headless library for complex widgets | Writing a combobox from scratch |
| a11y linter in the editor and the CI | Finding issues at the audit |

---

# Quiz — SPAs and frameworks

**After a client-side route change, what must the app do?**

- A) Nothing: the browser handles it
- B) Reload the page
- C) Update the title, and move focus or announce the new page
- D) Add `aria-live="assertive"` on `<body>`

<v-click>

**Answer: C** — A SPA must do by hand what a page load did: title, focus, announcement.

</v-click>

---

# Quiz — SPAs and frameworks

**A `<label for="x">` outside a Web Component, `<input id="x">` inside its shadow root. Result?**

- A) It works like in the light DOM
- B) The input has no accessible name
- C) The label is read twice
- D) The browser throws an error

<v-click>

**Answer: B** — ID references do not cross shadow roots: the input is unnamed.

</v-click>

---

# What to remember

1. **Native HTML first**: `<button>`, `<a href>`, `<label>`, `<table>`, `<dialog>`
2. **Structure**: `lang`, title, landmarks, headings in order
3. Every image, field and button has an **accessible name**
4. **Keyboard**: everything reachable, focus visible, never lost
5. **Contrast** 4.5:1, never colour alone, zoom and reflow
6. **ARIA last**, states kept in sync with the UI
7. Test by hand: **keyboard**, **screen reader**, zoom — then tools
8. Target **WCAG 2.2 AA**; audit with **RGAA 4.1.2**

---

# Your review checklist

| Area | Check | WCAG |
|---|---|---|
| Page | `lang`, unique `<title>` | 3.1.1 · 2.4.2 |
| Structure | landmarks, one `h1`, no skipped level | 1.3.1 · 2.4.6 |
| Images | `alt` — empty when decorative | 1.1.1 |
| Actions | `<button>` to act, `<a href>` to go | 4.1.2 |
| Forms | labels, errors tied and announced | 1.3.1 · 3.3.1 |
| Contrast | 4.5:1 text, 3:1 UI | 1.4.3 · 1.4.11 |
| Keyboard | reachable, logical order, no trap | 2.1.1 · 2.1.2 · 2.4.3 |
| Focus | always visible, never hidden | 2.4.7 · 2.4.11 |

<style>
table { font-size: 0.85em; }
</style>

---

# Further reading

<div style="display: flex; gap: 2em;">
<div>

### References

- [W3C WAI](https://www.w3.org/WAI/)
- [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [RGAA](https://accessibilite.numerique.gouv.fr/)

</div>
<div>

### To go further

- [The A11Y Project](https://www.a11yproject.com/)
- [WebAIM](https://webaim.org/)
- [Access42 blog](https://access42.net/)
- [Atalan blog](https://www.atalan.fr/)

</div>
</div>

---

# End-of-training evaluation

**10 minutes, on your own.** The final questionnaire mirrors the
self-assessment you filled in **before** the session: same questions, to
measure the progress.

- Users and assistive technologies, WCAG / RGAA / the law
- Structure, images, links, tables, forms
- Keyboard and focus, ARIA, rich components
- Testing: by hand and with tools

<!--
Give the link, stay in the room, do not comment on answers while people
fill it in.
-->

---
src: ./shared/retro.md
---
