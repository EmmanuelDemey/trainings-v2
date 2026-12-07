---
layout: cover
background: https://cover.sli.dev
---

# 06 - Industrialising

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Run** static analysis for eco-design: **creedengo** rules in **SonarQube**
  and in **ESLint**
- **Measure** key journeys in the **CI**: EcoIndex, GreenFrame
- **Set** budgets that fail a pull request, and **follow** the trend
- **Write** sober acceptance criteria and an eco-design **Definition of Done**
- **Communicate** the results **without greenwashing**

---

# Why industrialise

An audit is a **photo**. The next sprint:

- someone uploads a **3 MB banner**
- a new **tracker** is added by marketing
- a library pulls **200 kB** of dependencies
- a "quick fix" adds a query **in a loop**

<br />

> Without a check in the pipeline, the gains of workshops 03 to 05 are gone in
> **three months**.

<!--
The goal of the day: make the work of day 2 last. The tools are cheap; the habit is what takes time.
-->

---

# Three levels of checks

| When | What | Tool |
|---|---|---|
| **In the editor** | anti-patterns in the code | ESLint + **@creedengo/eslint-plugin** |
| **On each pull request** | lint, **bundle budget**, tests (N+1, cache…) | npm scripts in the CI |
| **On the main journeys** | EcoIndex, energy of a scripted journey | measure script, **GreenFrame** |
| **Over time** | the **trend**, per release | stored measures, a dashboard |
| **Across the codebase** | rules for Java, Python, JS… | **SonarQube** + creedengo plugins |

<style>
table { font-size: 0.8em; }
</style>

<!--
From the cheapest and fastest to the most expensive. Running a browser in the CI has its own footprint: measure the main journeys, not every page on every commit.
-->

---
layout: section
---

# Static analysis

---

# Green Code Initiative and creedengo

- **Green Code Initiative** — an open collective of developers and experts
- **creedengo** (formerly **ecoCode**) — its eco-design **rules**, as plugins:
  - **SonarQube** plugins: Java, Python, PHP, C#, JavaScript/TypeScript, iOS, Android…
  - an **ESLint** plugin: `@creedengo/eslint-plugin`
- Rules derived from the **115 good practices** and other references
- Open source: rules are discussed, added, **contributed**

<!--
Check the current list of SonarQube plugins on the green-code-initiative GitHub organisation before the session: plugins are added and renamed. The rename from ecoCode to creedengo happened in 2024-2025: old articles still say ecoCode.
-->

---

# The ESLint plugin — rules (3.2)

<div style="display: flex; gap: 2em; font-size: 0.85em;">
<div>

### Web and front-end

- `avoid-autoplay`
- `avoid-css-animations`
- `no-empty-image-src-attribute`
- `prefer-lighter-formats-for-image-files`
- `prefer-shorthand-css-notations`
- `provide-print-css`
- `no-multiple-access-dom-element`
- `no-multiple-style-changes`

</div>
<div>

### Libraries, data, devices

- `no-import-all-from-library`
- `no-imported-number-format-library`
- `limit-db-query-results`
- `prefer-collections-with-pagination`
- `avoid-high-accuracy-geolocation`
- `avoid-brightness-override`
- `avoid-keep-awake`
- `no-torch`

</div>
</div>

<!--
All 16 rules are in the "recommended" config, as warnings. Some are written for JSX and React Native libraries (brightness, keep-awake, torch target Expo / React Native / Capacitor modules); a few also read Vue templates (autoplay, CSS animations, image formats, shorthand CSS, empty src).
-->

---

# What they catch in Trailhead

| Rule | Code |
|---|---|
| `no-import-all-from-library` | `import _ from 'lodash'` |
| `avoid-high-accuracy-geolocation` | `{ enableHighAccuracy: true }` |
| `avoid-autoplay` | `<video autoplay>` without `preload="none"` |
| `limit-db-query-results` | `db.query('SELECT * FROM trails')` with no `LIMIT`/`WHERE` |
| `no-multiple-access-dom-element` | `document.getElementById('map')` called again and again |
| `no-multiple-style-changes` | `el.style.width = …; el.style.height = …;` |
| `prefer-lighter-formats-for-image-files` | `<img src="hero.png">` |

<style>
table { font-size: 0.75em; }
</style>

<!--
The starter of workshop 06 has a few of these on purpose. Note the limits of a static rule: limit-db-query-results looks for a SELECT literal passed to query/execute/run, so a query in a prepared statement or built by an ORM can slip through. A linter catches patterns, not every waste.
-->

---

# ESLint configuration

```js
import creedengo from '@creedengo/eslint-plugin';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';

export default [
  { ignores: ['web/dist/**'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] },
    },
  },
  creedengo.configs.recommended,
];
```

<!--
ESLint 9+ flat config, eslint.config.js. The plugin needs a TypeScript parser to read .ts files (its README asks for typescript-eslint). In workshop 06 the parser comes from the typescript-eslint package: check the import used in the starter.
-->

---

# Make it fail

<div style="display: flex; gap: 2em;">
<div>

### From the command line

```json
{
  "scripts": {
    "lint": "eslint server web/src --max-warnings 0"
  }
}
```

- The rules are **warnings**: `--max-warnings 0` makes them **block**

</div>
<div>

### From a test

```ts
import { ESLint } from 'eslint';

test('the code has no creedengo problem', async () => {
  const eslint = new ESLint({ cwd: process.cwd() });
  const results = await eslint.lintFiles(['server', 'web/src']);
  const creedengo = results
    .flatMap((result) => result.messages)
    .filter((message) => message.ruleId?.startsWith('@creedengo/'));
  expect(creedengo).toEqual([]);
});
```

</div>
</div>

<!--
The test version is the one of workshop 06: it fails with the list of problems, readable in the test output. When a rule is a false positive, disable it on the line with a justification, never globally.
-->

---

# SonarQube with creedengo

```yaml
services:
  sonarqube:
    image: sonarqube:26.11.0.134175-community
    ports:
      - "9000:9000"
    volumes:
      - ./sonar/plugins/creedengo-javascript-plugin-3.2.0.jar:/opt/sonarqube/extensions/plugins/creedengo-javascript-plugin-3.2.0.jar:ro
```

- Mount the **creedengo plugin JAR** (GitHub releases, 3.x needs SonarQube **25.12+**) in `extensions/plugins`
- Activate the rules in a **quality profile**, set it as default
- Analyse with the **sonar-scanner**: eco-design issues next to bugs and smells

<!--
The JavaScript plugin of creedengo for SonarQube relies on the ESLint plugin; Java, Python, PHP have their own. Check the compatibility of each plugin with the SonarQube version: plugins follow SonarQube's API changes. Optional in workshop 06 (Docker needed).
-->

---
layout: section
---

# Budgets

---

# A bundle budget

The **build** output, checked on every pull request — no browser needed.

```json
{
  "maxJsKb": 110,
  "maxCssKb": 5,
  "maxImagesKb": 160,
  "maxTotalKb": 280,
  "maxFiles": 65
}
```

```ts
const { ok, lines } = checkBundle('web/dist', budget);
```

```text
JS         112.4 kB /  110.0 kB  over by 2.4 kB
CSS          3.4 kB /    5.0 kB  ok
Images     170.6 kB /  160.0 kB  over by 10.6 kB
Total      287.7 kB /  280.0 kB  over by 7.7 kB
Files            61 /        65  ok
```

<!--
The keys and the output format are those of workshop 06 — check the README there. Sizes of the raw files on disk: decide with the team whether the budget is raw or compressed, and stick to it.
-->

---

# Setting the budget

- Start from the **baseline** — workshop 02 — then the **current** state
- A **margin** small enough to catch a regression, big enough not to be noise
- **Tighten** it when you improve: a **ratchet**, never loosened silently
- **Several** limits: JS, CSS, images, total, files — a score alone misses
  what it does not weigh
- **Owned** by the product, not only by the developers

<br />

> Raising a budget is allowed — in a **reviewed** commit, with a **reason**.

<!--
The budget file is versioned: every change shows up in a diff, with its author and its reason. That is the audit trail.
-->

---

# EcoIndex in the CI

```yaml
on:
  pull_request:
jobs:
  eco-budget:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: npm run budget
      - run: npx playwright install --with-deps --only-shell chromium
      - run: |
          npm start > server.log 2>&1 &
          for i in $(seq 30); do curl -sf localhost:3000/api/regions && exit 0; sleep 1; done; exit 1
      - run: node scripts/ecoindex-check.ts --min 75 / /trails/1 /about
```

<!--
The shape of .github/workflows/eco-budget.yml of workshop 06: build, bundle budget, start the app, an EcoIndex measure with a threshold. The script name and its options are those of the workshop folder: check them there. The workflow is tested in the workshop: a test parses it with the yaml package and checks its steps.
-->

---

# GreenFrame in the CI

- Run the **scripted journeys** of chapter 02 on each pull request
- Compare with the **main** branch: a **threshold** on the difference
- Needs **Docker** in the runner, and the containers of the app

```bash
greenframe analyze http://localhost:3000 ./scenarios/find-a-trail.js
```

<br />

> Same limits as in chapter 02: an **estimate**, a project **less actively
> maintained** — pin the version, keep it **optional**.

<!--
Present it as an option, as the README of workshop 06 does. Several runs and the median: a CI runner is a noisy machine.
-->

---

# Measures are noisy

- CI runners are **shared** machines: timings vary
- **Bytes**, **requests**, **DOM**, **queries**: deterministic — good for **hard** limits
- **Energy**, **timings**: noisy — good for **trends**, with **several** runs
- Fixed **data**, fixed **versions**, cache **disabled**: the protocol of chapter 02

<br />

> Fail the build on what is **deterministic**; **warn** on what is noisy.

<!--
A flaky budget is a budget that gets disabled within a month. Better a few solid limits than many noisy ones.
-->

---

# Following the trend

- **Store** the measures of each build: a CSV artefact, a JSON in a branch, a dashboard
- Watch the **trend**, not the noise of a single run
- **Alert** on a drift over several builds, not only on a threshold
- **Report** per release: to the team, the product, the management
- Feed the **eco-design statement** (chapter 07)

<!--
A GitHub Actions job summary ($GITHUB_STEP_SUMMARY) is enough to start: a table per pull request, visible to reviewers.
-->

---
layout: section
---

# Backlog and Definition of Done

---

# Sober acceptance criteria

<div style="display: flex; gap: 2em;">
<div>

### A user story

*As a hiker, I want to see the trails near me, so that I can pick one for today.*

</div>
<div>

### Acceptance criteria

- Shows the **20** nearest trails, paginated
- Location asked **once**, low accuracy, reused for **10 min**
- Works with the **last** known list when **offline**
- Page ≤ **300 kB** transferred, ≤ **20** requests
- No request while the page is **idle**

</div>
</div>

<br />

> Eco-design criteria are **acceptance criteria** like the others — testable, reviewed, done.

<!--
Map each criterion to a RGESN criterion when possible: the user story carries the evidence of chapter 07.
-->

---

# RGESN in the user stories

- Tag stories with the **RGESN criteria** they address
- A **"not applicable"** is a decision too: write down why
- Add eco-design to the **refinement**: "what is the lightest way to meet this?"
- Track the **non-compliant** criteria as **backlog items**, prioritised
- Review the **budget** in the sprint review, like the velocity

<!--
The grid of workshop 01 and the plan of workshop 07 become backlog items. That is what makes the statement of eco-design a living document.
-->

---

# A Definition of Done

```markdown
## Definition of Done — eco-design

- [ ] `npm run lint` passes: no creedengo warning
- [ ] `npm run budget` passes, or the budget change is justified in the PR
- [ ] New list endpoints are paginated, with a maximum
- [ ] No new query in a loop: the query-count tests pass
- [ ] Images: AVIF/WebP, sized, lazy below the fold
- [ ] No new third party without an owner and a reason
- [ ] Works offline, or says clearly that it does not
- [ ] RGESN criteria touched by the story are updated in the grid
```

<!--
The template of docs/definition-of-done.md in workshop 06. Short on purpose: a DoD of 40 lines is not read. Adapt it to the stack of each team.
-->

---
layout: section
---

# Communicating

---

# Without greenwashing

<div style="display: flex; gap: 2em;">
<div>

### Do

- Give **figures**, with the **tool**, the **scope**, the **date**
- Compare with **your own** baseline
- Say what is **not** measured, and what is **estimated**
- Show the **plan**, not only the score

</div>
<div>

### Do not

- "**Green** site", "**carbon neutral** app", "**zero impact**"
- An EcoIndex grade as a **label**
- Offsetting presented as **reduction**
- A single, unsourced **number**

</div>
</div>

<br />

> French law restricts **carbon-neutrality** claims in advertising, and the EU
> is tightening rules on **green claims**.

<!--
The French Climate and Resilience law (2021) frames "carbon neutral" claims in advertising; the EU directive on empowering consumers for the green transition bans generic environmental claims that cannot be substantiated. Check the current state of these texts before the session.
-->

---

# A good sentence

> "Between version 2.3 and 3.0, the home page of Trailhead went from
> **12.8 MB** to **420 kB** transferred and from **38** to **14** requests
> (Chrome, empty cache, 4G profile, median of 5 runs, December 2026). The
> server runs **2** SQL queries per list page instead of **~2,000**. We have
> not measured the energy of the servers."

- **Measured**, **scoped**, **dated**, **honest** about the limits
- No "green", no "neutral"

<!--
Illustrative figures: the real ones come from workshop 07. Ask the room to rewrite a marketing sentence of their company in this style.
-->

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 06 — Eco-design in the CI

workshops/06_ci/

`workshops/06_ci`

<!--
1 h 45. The starter is the solution of workshop 05, plus a few creedengo anti-patterns. Steps: the ESLint config and the creedengo test, the bundle budget (checkBundle + budget.json + npm run budget), the GitHub Actions workflow, the Definition of Done. Optional with Docker: SonarQube with the creedengo plugin.
-->
