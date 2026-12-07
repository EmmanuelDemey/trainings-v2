# TP 6 — Make eco-design part of every pull request

> Add a linter that knows the creedengo eco-design rules and fix what it finds. Put a weight budget on the build, write a GitHub Actions workflow that blocks a pull request when the app gets heavier, and write a Definition of Done that puts RGESN criteria into user stories.

**Duration**: 2 h · **Chapter**: 6 — Industrialise

## Goal

Workshops 3 to 5 made Trailhead light. That will not last unless something
checks it on every change. Since workshop 5, a teammate merged a **"Share this
trail"** button, and nobody looked at its cost:

- `web/src/share.ts` imports **all of `lodash-es`** (`import * as _`) to
  truncate one string;
- `web/src/toast.ts` shows "Link copied" by **looking up the same element
  twice** and setting **ten inline styles** one by one;
- the share button in `TrailPage.vue` has an **inline `transition`**;
- the new logo in `App.vue` is a **14 kB PNG** displayed at 28 px.

Each one is small. Together, the trail page chunk went from 6 kB to 10.6 kB,
and the images went over 160 kB. Nothing failed, because nothing was checking.

You will add:

1. **static analysis**: ESLint + `@creedengo/eslint-plugin`, the eco-design
   rules of the Green Code Initiative;
2. a **bundle budget**: `budget.json` + `npm run budget`, which fails when the
   build is too heavy;
3. a **CI workflow** that runs lint, tests, build, budget, then starts the app
   and measures its **EcoIndex** with a minimum score;
4. a **Definition of Done** with sober acceptance criteria.

## Setup

```bash
cd workshops/06_ci
npm install
npx playwright install chromium   # for the EcoIndex measure (step 4)
npm test                          # the tests/tooling/ specs are red
```

These are already installed: `eslint`, `@creedengo/eslint-plugin`,
`typescript-eslint`, `vue-eslint-parser`, `yaml`, `playwright-chromium`.

These are already written: `scripts/ecoindex.ts` (the EcoIndex algorithm, the
same one as ecoindex.fr), `scripts/ecoindex-check.ts` (it measures pages of
the running app with Chromium), and `scripts/bundle-budget-cli.ts` (it reads
`budget.json` and calls your `checkBundle`). The `lint`, `budget` and
`ecoindex` scripts are in `package.json`.

You write: `eslint.config.js`, `checkBundle` in `scripts/bundle-budget.ts`
(it throws `TODO workshop 06`), `budget.json`,
`.github/workflows/eco-budget.yml`, `docs/definition-of-done.md`, and the
fixes in `web/src/`.

## Steps

### 1. ESLint with the creedengo rules — `eslint.config.js`

1. Read the README of `node_modules/@creedengo/eslint-plugin`. How is the
   **recommended** configuration exported? Which rules does it enable, and at
   which level?
2. Write a **flat config** `eslint.config.js` at the root of the workshop:
   - ignore `web/dist/**`;
   - `.ts` files: `typescript-eslint`'s parser (`tseslint.parser`);
   - `.vue` files: `vue-eslint-parser`, with `parserOptions.parser` set to
     `tseslint.parser` for `<script lang="ts">`, and
     `extraFileExtensions: ['.vue']`;
   - then `creedengo.configs.recommended`.
3. Run `npm run lint` (`eslint server web/src --max-warnings 0`). The
   creedengo rules are **warnings**: `--max-warnings 0` makes them fail the
   command, and the CI.

How many findings? For each one, open the rule's doc
(`node_modules/@creedengo/eslint-plugin/docs/rules/` or the creedengo-javascript
repository): what does it save — bytes, CPU, rendering work?

### 2. Fix the findings — `web/src/`

Fix the code, do not silence the rule:

| Rule | File | Fix |
|---|---|---|
| `no-import-all-from-library` | `share.ts` | No library for one `slice`: write `truncate` in three lines, and remove `lodash-es` from `package.json`. |
| `no-multiple-access-dom-element` | `toast.ts` | Look the element up **once**, keep it in a variable. |
| `no-multiple-style-changes` | `toast.ts` | One `.toast` class in `style.css`; toggle `hidden`. One style recalculation instead of ten. |
| `avoid-css-animations` | `TrailPage.vue` | Remove the inline `transition`: a `:hover` colour does not need to be animated. |
| `prefer-lighter-formats-for-image-files` | `App.vue` | A logo is a vector drawing: `web/public/logo.svg` (under 300 bytes) instead of the 14 kB PNG. |

You will also get **`no-empty-image-src-attribute`** on `TrailCard.vue` and
`TrailPage.vue`. Read their `<img>`: is `src` empty? The rule only reads
**static** attributes and does not see `:src="…"`. It is a **false positive**.
Turn it off for `**/*.vue` **after** the recommended config, in a separate
block, and write down why in your pull request. A linter is a tool, not a
judge: each disabled rule needs a reason someone can read.

Finish with `npm run lint` clean, and `npm test` still green on the earlier
specs.

### 3. A bundle budget — `scripts/bundle-budget.ts`, `budget.json`

`checkBundle(distDir, budget)` walks the build folder (with
`readdirSync(dir, { recursive: true })`) and returns `{ ok, lines }`:

- the budget has five keys: `maxJsKb`, `maxCssKb`, `maxImagesKb` (`.avif`,
  `.webp`, `.png`, `.jpg`, `.svg`…), `maxTotalKb` (every file) and `maxFiles`;
- an **unknown key throws** (a typo such as `maxJSKb` must not turn a limit
  into "no limit");
- one line per key: the measure, the limit, and `ok` or
  **`over by 2.4 kB`** (`over by 3` for files). Sizes in kB = bytes / 1024,
  one decimal;
- `ok` is `false` as soon as one limit is exceeded.

Then `budget.json`: run `npm run build`, look at the sizes, and set each limit
**a little above** the size after your fixes — a few kB of margin, not 50 %.
A budget that never fails protects nothing. `npm run budget` must pass; put the
PNG logo back for a minute and check that it fails, and by how much.

What is **not** in this budget: compression (these are the files on disk, not
what goes over the wire), photos loaded from the API, third parties. What would
you add? See *Going further*.

### 4. The workflow — `.github/workflows/eco-budget.yml`

Write a GitHub Actions workflow that runs on **`pull_request`** (and on push
to `main`), with one job on `ubuntu-latest`:

1. `actions/checkout`, `actions/setup-node` (Node from `.nvmrc`, npm cache);
2. `npm ci`;
3. `npm run lint`;
4. `npm test`;
5. `npm run build`, then `npm run budget`;
6. `npx playwright install --with-deps --only-shell chromium`;
7. start the app in the background (`npm start &`) and wait until
   `http://localhost:3000/api/regions` answers;
8. `node scripts/ecoindex-check.ts --min 75 / /trails/1 /about`: it prints the
   EcoIndex of each page and **exits 1** if one is below 75.

Try the last step locally: `npm run build && npm start`, then in another
terminal `npm run ecoindex -- --min 75 / /trails/1 /about`. Note the scores.

The workflow file lives **in this folder** for the workshop; in a real
repository it goes in `.github/workflows/` at the root (add
`defaults.run.working-directory` if the app is in a subfolder).

Why 75? Choose the threshold from your **measures**, the way you set the budget:
a little under today's score. A threshold is a **non-regression** guard, not a
target to reach.

### 5. Definition of Done and RGESN in user stories — `docs/definition-of-done.md`

Write the Definition of Done of Trailhead:

- the boxes CI checks: lint clean, tests green, **budget** met, **EcoIndex**
  of the key pages above the threshold;
- the boxes the review checks: no third party without a facade, images in
  AVIF/WebP/SVG and sized, paginated and bounded queries, no polling or sensor
  left running;
- a **user story template** with a *Sober acceptance criteria* section: the
  **RGESN** criteria touched, each one with a threshold and how it is checked
  (test, CI step, measure);
- an example: rewrite "Share a trail" with sober acceptance criteria (Web
  Share API, 0 kB of third party, 0 extra request, lint clean, EcoIndex kept).

### 6. Optional — SonarQube with the creedengo plugin — `docker-compose.yml`

To see the same rules in a SonarQube dashboard, with history:

1. Download the plugin jar from the
   [creedengo-javascript releases](https://github.com/green-code-initiative/creedengo-javascript/releases):
   ```bash
   mkdir -p sonar/plugins
   curl -L -o sonar/plugins/creedengo-javascript-plugin-3.2.0.jar \
     https://github.com/green-code-initiative/creedengo-javascript/releases/download/3.2.0/creedengo-javascript-plugin-3.2.0.jar
   ```
   Plugin 3.x needs SonarQube Community **25.12 or later** (the 3.2.0 release
   notes list support up to 26.11).
2. Write a `docker-compose.yml` with the `sonarqube:26.11.0.134175-community`
   image, port `9000`, two volumes (`data`, `logs`), and the jar mounted in
   `/opt/sonarqube/extensions/plugins/`.
3. `docker compose up -d`, open http://localhost:9000 (admin/admin, then change
   the password), create a project `trailhead` and a token. Check that the
   creedengo rules are listed in *Rules* (filter on the repository) and add
   them to a **Quality Profile**.
4. Scan with the scanner image, from this folder:
   ```bash
   docker run --rm --network host -v "$PWD:/usr/src" \
     -e SONAR_HOST_URL=http://localhost:9000 -e SONAR_TOKEN=<token> \
     sonarsource/sonar-scanner-cli:12 -Dsonar.projectKey=trailhead -Dsonar.sources=server,web/src
   ```

Compare with ESLint: same rules? What does SonarQube add (history, quality
gate, the whole team's view), and what does it cost (a server running all day)?

### 7. Optional — EcoIndex CLI or GreenFrame in CI

`scripts/ecoindex-check.ts` is enough for a few pages. Other options:

- **EcoIndex CLI** (`ecoindex-cli`, Python, runs Chromium in Docker):
  `ecoindex-cli analyze --url http://localhost:3000/ --html-output`. Same
  algorithm, an HTML report, several URLs and window sizes.
- **Lighthouse EcoIndex plugin** (`lighthouse-plugin-ecoindex`): EcoIndex next
  to the Lighthouse scores, user flows for journeys.
- **GreenFrame** (`greenframe analyze`): runs a **scripted journey**
  (Playwright) in containers and estimates the energy of the browser, the
  network **and the server and database containers**. It needs Docker in the
  runner, and its server part estimates, it does not measure a watt.

Which one for which question? One page's weight: EcoIndex. A journey with its
back end: GreenFrame. Keep the measure **reproducible**: same runner, same
data, several runs, the median.

### 8. Communicating the results without greenwashing

Write down, for the README of your project or a sprint review, what you can
**honestly** say about Trailhead after workshops 3 to 6, and what you cannot:

- a measure with its **tool, version, date, conditions and baseline** ("the
  trail page: 4.5 MB and 38 requests → 54 kB and 8 requests, EcoIndex 69 (C)
  → 87 (A), Chromium headless, cache disabled, `scripts/ecoindex-check.ts`,
  2026-12-07");
- not "Trailhead is green", "zero carbon" or "eco-friendly app": an EcoIndex
  grade is relative to other web pages, not the footprint of a service;
- what is **not** measured (devices, servers, network share) and what is
  **not** done yet.

## Checking your work

```bash
npm test
```

On the starter, the three specs of `tests/tooling/` are red:

- `creedengo.test.ts`: runs ESLint's Node API with **your** config, checks that
  a `.ts` and a `.vue` with `<script lang="ts">` are analysed by the creedengo
  rules, and expects **zero** creedengo problem in `server` and `web/src`;
- `bundle-budget.test.ts`: `checkBundle` on fake builds (within budget, over
  budget by how much, unknown key), `budget.json` has the five keys, and a real
  `vite build` into a temporary folder fits it;
- `workflow.test.ts`: parses `.github/workflows/eco-budget.yml` with `yaml` and
  checks the trigger and the steps (`npm ci`, lint, test, build then budget,
  Chromium, start then the EcoIndex check with `--min`). It checks the
  structure, it does not run it.

You are done when every test is green and these pass:

```bash
npm run typecheck
npm run lint
npm run build && npm run budget
```

## Going further

- **Compressed budget**: measure the gzip/brotli size of each file
  (`node:zlib`) and budget what goes over the wire, not what sits on disk.
- **Trend, not only a threshold**: save the output of `npm run budget` and of
  the EcoIndex check as a CI artifact, compare with `main` and post the
  difference in the pull request.
- **Journeys**: extend `ecoindex-check.ts` to run a journey (home, search, open
  a trail, post a review) and measure each step.
- **The back end**: creedengo's `limit-db-query-results` flags SQL strings
  without `LIMIT` or `WHERE` passed to `.query`, `.execute` or `.run`. Trailhead
  calls `store.all`: does the rule see it? What does that tell you about the
  limits of static analysis?

## Useful links

- [creedengo-javascript (ESLint plugin and SonarQube plugin)](https://github.com/green-code-initiative/creedengo-javascript)
- [@creedengo/eslint-plugin on npm](https://www.npmjs.com/package/@creedengo/eslint-plugin)
- [ESLint — Configuration files (flat config)](https://eslint.org/docs/latest/use/configure/configuration-files)
- [ESLint — Node.js API](https://eslint.org/docs/latest/integrate/nodejs-api)
- [SonarQube Docker image](https://hub.docker.com/_/sonarqube)
- [EcoIndex — how it works](https://www.ecoindex.fr/comment-ca-marche/)
- [GreenFrame CLI](https://github.com/marmelab/greenframe-cli)
- [RGESN 2024](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
- [ADEME — Guide de la communication responsable (anti-greenwashing)](https://communication-responsable.ademe.fr/)
