---
layout: cover
background: https://cover.sli.dev
---

# 12 - Testing tools — what they catch, what they miss

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Tell** what an automated tool catches — and the larger part it cannot see
- **Audit** a page in the browser: axe DevTools, WAVE, Lighthouse, the accessibility tree
- **Write** tests that find elements by **role and accessible name**
- **Run** axe-core from Playwright, and lock the tree with `toMatchAriaSnapshot`
- **Run** a manual test protocol: keyboard, screen reader, zoom, forced colours

---

# Automated tools give a floor, not a verdict

<div style="display: flex; gap: 2em;">
<div>

### Tools catch

- Missing `alt`, missing `lang`, empty links
- Contrast of plain text on plain backgrounds
- A field with no label, a button with no name
- Invalid ARIA, duplicate ids

</div>
<div>

### Tools miss

- `alt="image"`: present, so it **passes**
- A focus order that makes no sense
- A keyboard trap, a lost focus
- A live region that never speaks
- Headings that do not describe their section

</div>
</div>

<br />

- Roughly **30–40 %** of the issues — about a third of WCAG criteria can be
  fully tested by a machine
- **Zero violations ≠ accessible**

---

# One engine behind most tools — axe-core

| Tool | Where | Engine |
|---|---|---|
| **axe DevTools** | Browser extension | axe-core |
| **Lighthouse** | Chrome DevTools, CLI, CI | a **subset** of axe-core |
| `@axe-core/playwright`, jest-axe, vitest-axe | Tests | axe-core |
| **WAVE** | Browser extension | WebAIM's own rules |
| **ARC Toolkit** | Browser extension | TPGi's own rules |
| **Pa11y CI** | CI, a list of URLs | HTML_CodeSniffer, or axe |

<br />

- Running Lighthouse after axe DevTools rarely finds anything new
- A second engine (WAVE, ARC) catches a few different things

<style>
table { font-size: 0.85em; }
</style>

---

# In the browser — DevTools

<div style="display: flex; gap: 2em;">
<div>

### Elements → Accessibility

- The **accessibility tree**: role, name, states
- **Computed name**: and where it comes from
- Full-page tree view (Chrome): the page as a screen reader gets it

</div>
<div>

### Rendering panel

- *Emulate vision deficiencies*: protanopia, deuteranopia, tritanopia,
  achromatopsia, blurred vision
- *Emulate CSS media feature*: `prefers-reduced-motion`,
  `prefers-color-scheme`, `forced-colors`
- Colour picker: **contrast ratio**, AA / AAA

</div>
</div>

<!--
Demo: achromatopsia on the Bookings table — does the confirmed/waiting status survive without colour?
-->

---

# In the browser — extensions

- **axe DevTools**: "Scan all of my page", each issue with its node and a fix
- **WAVE**: icons injected in the page — good for structure and `alt`
- **HeadingsMap**: the heading outline — skipped levels at a glance
- **ARC Toolkit**: a second rule set, plus landmarks and focus order
- **Assistant RGAA**: walks you through the RGAA criteria by hand
- Contrast checkers: **Colour Contrast Analyser** (TPGi), WebAIM's checker

<br />

- ⚠️ A scan only sees the **current state**: open the dialog, submit the form
  empty, expand the filters — then scan again

---

# In the editor — ESLint

```js
// eslint.config.js
import jsxA11y from 'eslint-plugin-jsx-a11y';
export default [jsxA11y.flatConfigs.recommended];
```

```tsx
<img src="logo.svg" />                     // ❌ alt-text
<div onClick={open}>Details</div>          // ❌ no-static-element-interactions
<button onClick={open}>Details</button>    // ✅
```

- The cheapest feedback: before the commit
- Sees the **source** only: not the CSS, not the rendered state
- Vue: `eslint-plugin-vuejs-accessibility` · Angular: `angular-eslint` template rules

---

# In unit tests — query by role

```tsx
render(<BookingForm />);
await user.click(screen.getByRole('button', { name: 'Book' }));

expect(screen.getByRole('textbox', { name: 'Last name' }))
  .toHaveAttribute('aria-invalid', 'true');
expect(await screen.findByRole('alert')).toHaveTextContent('Enter your last name');
```

```tsx
screen.getByTestId('submit');                    // ❌ finds a div a screen reader cannot use
screen.getByRole('button', { name: 'Book' });    // ✅ finds it the way users do
```

- `getByRole(role, { name })`: no role or no name, the test **fails**
- Every test becomes an accessibility check — and survives CSS refactors

---

# End-to-end — axe-core in Playwright

```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('my tickets page, dialog open', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /view details/i }).first().click();

  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations).toEqual([]);
});
```

- Drive the page into **each state**, then `analyze()`
- `.include('#details')` / `.exclude(…)` to scope; `.withTags()` for WCAG levels

---

# End-to-end — `toMatchAriaSnapshot`

```ts
await expect(page.getByRole('navigation', { name: 'Main' })).toMatchAriaSnapshot(`
  - navigation "Main":
    - list:
      - listitem:
        - link "My tickets"
      - listitem:
        - link "Book a ticket"
`);
```

- A snapshot of the **accessibility tree**: roles, names, states — not the HTML
- Fails when a link becomes a `<span>` or a name changes: regressions axe does
  not flag
- `npx playwright test --update-snapshots` writes the first version

---

# In the CI — and how the workshops are checked

```bash
pnpm run verify --dir workshops --tp 12
```

- `verify` drives **Chromium** with **Playwright**: every element is found by
  **role and accessible name**, never by a CSS class
- It runs **axe-core** in the page, in several states (dialog open, form in error)
- Elsewhere: Pa11y CI (a list of URLs) or Lighthouse CI
  (`categories:accessibility` `minScore`)
- Make the job a **required check**: a red job that does not block is a suggestion

---

# The manual protocol — what only a human checks

| Pass | How |
|---|---|
| **Keyboard** | Unplug the mouse: Tab, Shift+Tab, Enter, Space, arrows, Escape |
| **Focus** | Always visible, never lost, never behind a sticky header |
| **Screen reader** | NVDA or VoiceOver: headings list, landmarks, a form, the dialog |
| **Zoom** | 200 % text (1.4.4), 400 % / 320 px reflow (1.4.10) |
| **Forced colours** | Windows contrast theme or DevTools `forced-colors` |
| **Meaning** | Is each `alt`, link text, heading and error message *useful*? |

<br />

- The RGAA audit is this protocol, criterion by criterion, on a sample of pages

<style>
table { font-size: 0.85em; }
</style>

---

# Checklist — testing

| ✅ Do | ❌ Avoid |
|---|---|
| Scan every state of the page | Scanning the page on load only |
| `getByRole` with a `name` in tests | `getByTestId` by default |
| axe-core in end-to-end tests, in the CI | A Lighthouse score as the only check |
| `toMatchAriaSnapshot` for key regions | Snapshots of raw HTML |
| A required accessibility check on PRs | A red job nobody reads |
| A keyboard and screen reader pass per feature | "Zero violations, so it is accessible" |
| Zoom 200 / 400 % and forced colours | Testing only at 100 % |

<style>
table { font-size: 0.85em; }
</style>

---

# Quiz — Testing tools

**axe DevTools finds zero violations. What can you conclude?**

- A) The page is WCAG 2.2 AA compliant
- B) The page is accessible if Lighthouse also scores 100
- C) Only that the detectable issues, in this state, are gone
- D) The page passes the RGAA audit

<v-click>

**Answer: C** — Tools see a minority of issues, and only the current state: `alt="image"` passes.

</v-click>

---

# Quiz — Testing tools

**What does `toMatchAriaSnapshot` compare?**

- A) A screenshot of the page
- B) The HTML source
- C) The accessibility tree: roles, names, states
- D) The axe-core results

<v-click>

**Answer: C** — It catches a link turned into a `<span>`, or a renamed button.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 12 — An automated audit

workshops/12_automated_audit/

<!--
Workshop 12: the starter contains regressions. Find them with axe DevTools and Lighthouse in every state, fix until `pnpm run verify --dir workshops --tp 12` is clean, then list what the tools did not see.
-->
