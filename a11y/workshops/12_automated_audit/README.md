# Workshop 12 — An automated audit

> Workshop 10's app, a few weeks of "small changes" later. Some accessibility
> defects have slipped in. Find them with axe DevTools, Lighthouse and WAVE,
> then with the keyboard — and see what each one misses.

**Duration**: 35 min · **Chapter**: 12 — Testing tools

## Goal

Chapter 12 — Automated tools are fast, never tired, and catch about a third of
the problems: missing alternatives, contrast, missing names, broken ARIA. The
rest needs a human. In this workshop you will:

- run **axe DevTools**, **Lighthouse** and **WAVE** on every page, **in every
  state** of the app (form in error, filters open, Statistics tab, dialog open);
- **compare** what each tool reports, and why they differ;
- **fix** each defect, and name the WCAG / RGAA criterion behind it;
- run the **manual pass** — keyboard, then screen reader — and find what no tool
  reported.

**There are no `TODO` comments this time**, and this README does not list the
defects: finding them is the workshop.

## Setup

```bash
cd workshops/12_automated_audit
npx serve .
```

Use Chrome or Edge (Lighthouse is built in), and install:

- [axe DevTools](https://www.deque.com/axe/devtools/) (free version is enough)
- [WAVE](https://wave.webaim.org/extension/) browser extension

Keep a small table open next to you, one line per defect:

| Page / state | Element | What is wrong | Found by | WCAG | Fix |
|---|---|---|---|---|---|

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | axe DevTools on both pages | the browser | Each issue in your table, with its rule |
| 2 | Every state of the app | the browser | Form in error, filters open, Statistics, dialog: all scanned |
| 3 | Lighthouse and WAVE, then compare | the browser | You can say what each found that the others did not |
| 4 | The manual pass | keyboard, screen reader | At least one defect no tool reported |
| 5 | Fix, and run again | whatever the tools point to | Every tool clean, `verify` all `OK` |

## Steps

### 1. axe DevTools — `index.html`, `create.html`

1. Open the DevTools (F12), tab **axe DevTools**, *Scan all of my page*.
2. For each issue, axe shows the **element**, the **rule** (`image-alt`,
   `color-contrast`…), its **impact** and the **WCAG criterion**. Click
   *Highlight* to find it on the page. Fill your table.
3. Do the same on `create.html`. Every page is a new audit: a defect can sit on
   one page only.

### 2. Every state

A tool only audits what is **in the DOM when it runs**. Scan again:

- `create.html` after submitting the empty form;
- `index.html` with the filters open, then on the **Statistics** tab;
- `index.html` with a *View details* dialog open.

Does a state show something new? Does a state hide something (`hidden` content
is not checked)?

### 3. Lighthouse and WAVE — compare

1. **Lighthouse**: DevTools > *Lighthouse*, category *Accessibility* only,
   *Navigation* mode on page load; *Snapshot* mode to audit the page as it is
   now (dialog open…). Note the score.
2. **WAVE**: click the extension icon. It draws icons **on the page** — errors
   in red, alerts in yellow, and the structure (headings, landmarks, ARIA).
   Open the *Details* and *Contrast* panels.
3. Compare your three columns:
   - Lighthouse runs **axe-core**, the engine of axe DevTools, with a subset of
     its rules: do you expect it to find more?
   - WAVE has its **own engine**: does it agree? Does it flag something the other
     two did not — or warn about things that are fine?
   - A Lighthouse score of 100: what does it prove?

### 4. The manual pass — the keyboard, then the ears

The tools are done. Now put the mouse aside and do what they cannot:

1. **Tab** through `index.html` from the top, then through the dialog and the
   tabs. Can you always see where the focus is, on every kind of control?
2. Open and close every interactive part. Does each control say what it does,
   and what it acts on? Check in the DevTools *Accessibility* pane that every
   ARIA reference points to an element that exists.
3. With a **screen reader**, go through the table row by row: is every button
   announced with a name you could act on?

Add what you find to the table, with *"keyboard"* or *"screen reader"* in the
*Found by* column.

### 5. Fix, and run again

Fix each defect where it starts — the HTML, `style.css`, or the code in
`script.js` that builds the element. For a contrast issue, change the colour
**variable**: the same grey is used elsewhere. The DevTools colour picker shows
the ratio and suggests a colour that passes.

Run the three tools again, in every state, then `verify`.

→ **Done when** your table has a fix and a criterion on every line, and
nothing is left in any tool.

## Checking your work

```bash
pnpm run verify --dir workshops --tp 12
```

It replays every check of workshops 03 to 10 — a regression in a fixed
behaviour shows up there — then **runs axe-core** (the engine of axe DevTools and
Lighthouse) in each state:

- **`index.html`: no axe violation**
- **`create.html`: no axe violation**
- **`create.html`, form in error: no axe violation**
- **`index.html`, filters open, Statistics tab: no axe violation**
- **`index.html`, dialog open: no axe violation**

and one thing axe cannot judge on its own:

- **a "View details" button focused from the keyboard shows an outline**

A `KO` line lists the axe rules violated, with the number of elements each:
`-> color-contrast (2), image-alt (1)`. Look the rule up in axe DevTools or on
[dequeuniversity.com/rules/axe](https://dequeuniversity.com/rules/axe/).

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 12` prints only `OK`
- [ ] axe DevTools, Lighthouse and WAVE report no error, on both pages, in every state
- [ ] No error in the browser console

**By hand, mouse aside**

- [ ] Every Tab stop shows a visible focus, in the page, the tabs and the dialog
- [ ] Every button and image is announced with a meaningful name, or skipped when decorative
- [ ] Every ARIA reference points to an element that exists

**You can explain**

- [ ] Which defects the tools found, and which only the manual pass found — and why
- [ ] Why Lighthouse and axe DevTools agree, and where WAVE differs
- [ ] Why a score of 100 does not mean accessible
- [ ] The WCAG criterion behind each fix

## Going further

**Put the audit in your CI** with Playwright and
[`@axe-core/playwright`](https://www.npmjs.com/package/@axe-core/playwright).
In an empty folder, with the app served on port 3000:

```bash
npm init playwright@latest
npm install -D @axe-core/playwright
```

`tests/accessibility.spec.js`:

```js
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the home page has no axe violation', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
```

Then:

- add a test per **state**: the form in error (click *Book* first),
  the dialog open (click a *View details* button first);
- scan only the dialog with `.include('#details')`;
- add a **keyboard** test, as `scripts/verify.mjs` does: press Tab, assert on
  `document.activeElement` and its outline — the part axe cannot do;
- try `await expect(page.getByRole('tablist')).toMatchAriaSnapshot(…)` to pin
  the accessibility tree of a component.

Other ideas: run [Pa11y CI](https://github.com/pa11y/pa11y-ci) or
[Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) on both pages;
try the Firefox *Accessibility* panel's *Check for issues*.

## Useful links

- [axe DevTools](https://www.deque.com/axe/devtools/) · [axe-core rules](https://dequeuniversity.com/rules/axe/)
- [Lighthouse accessibility audits](https://developer.chrome.com/docs/lighthouse/accessibility/scoring)
- [WAVE](https://wave.webaim.org/)
- [Playwright — Accessibility testing](https://playwright.dev/docs/accessibility-testing)
- [W3C — Selecting web accessibility evaluation tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/)
