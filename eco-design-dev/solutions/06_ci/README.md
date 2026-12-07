# TP 6 — Make eco-design part of every pull request: the solution

> ESLint with the creedengo rules finds the five new problems of the "Share" feature, a bundle budget fails when the build gets heavier, and a GitHub Actions workflow runs lint, tests, build, budget and an EcoIndex check with a minimum score on every pull request.

## What changed, and why

### The findings, fixed

`npm run lint` on the starter: **8 warnings**, 5 real problems and 3 false
positives.

| # | Rule | Where | Fix | Why |
|---|---|---|---|---|
| 1 | `no-import-all-from-library` | `web/src/share.ts` | `import * as _ from 'lodash-es'` for one `_.truncate` replaced by a 3-line `truncate`; `lodash-es` and `@types/lodash-es` removed from `package.json` | No dependency for one `slice`. The namespace import made the bundler keep the `truncate` machinery (with its Unicode helpers) in the trail page chunk: **10.6 kB → 6.0 kB**. |
| 2 | `no-multiple-access-dom-element` | `web/src/toast.ts` | One `getElementById('toast')`, kept in a variable | Each lookup walks the DOM again. |
| 3 | `no-multiple-style-changes` | `web/src/toast.ts`, `web/src/style.css` | Ten `toast.style.x = …` replaced by a `.toast` class; the toast is shown and hidden with `hidden` | One style recalculation instead of one per property, and the style lives in the cached CSS file. |
| 4 | `avoid-css-animations` | `web/src/pages/TrailPage.vue` | Inline `style="transition: …"` removed from the share button | A colour change on hover does not need an animation; every animation frame is GPU and CPU work. |
| 5 | `prefer-lighter-formats-for-image-files` | `web/src/App.vue`, `web/public/logo.svg` | The 512 px PNG logo (13.8 kB) displayed at 28 px replaced by an SVG (**0.2 kB**) | A flat drawing is a vector: 60× lighter, sharp at every size. |
| — | `no-empty-image-src-attribute` | `TrailCard.vue`, `TrailPage.vue` (×2) | Rule turned **off for `**/*.vue`** in `eslint.config.js` | False positive: the rule reads only static attributes and does not see `:src="…"`. The images have a source. |

### The tooling

| File | What | Why |
|---|---|---|
| `eslint.config.js` | Flat config: `tseslint.parser` for `.ts`, `vue-eslint-parser` (with `tseslint.parser` for `<script lang="ts">`) for `.vue`, `creedengo.configs.recommended`, then the one rule turned off for `.vue` | The plugin's rules are written for the ESTree and, since 3.2, for Vue templates; the parsers are what let them see TS and Vue. |
| `package.json` | `lint`: `eslint server web/src --max-warnings 0` | creedengo rules are **warnings** in the recommended config: `--max-warnings 0` makes them block. |
| `scripts/bundle-budget.ts` | `checkBundle(distDir, budget)` → `{ ok, lines }`: JS, CSS, images, total, file count of the build; unknown key throws; each line says `ok` or `over by …` | A limit that cannot be mistyped, and a message that says how much to win back. |
| `budget.json` | `maxJsKb: 110`, `maxCssKb: 5`, `maxImagesKb: 160`, `maxTotalKb: 280`, `maxFiles: 65` | A few kB above the build after the fixes: the starter build fails it. |
| `package.json` | `budget`: `node scripts/bundle-budget-cli.ts web/dist budget.json` (exit 1 on overrun) | Node 24 runs the TS file natively. |
| `scripts/ecoindex.ts`, `scripts/ecoindex-check.ts` | The EcoIndex algorithm (same as ecoindex.fr), and a Playwright Chromium measure: cache disabled, scroll to the bottom, DOM / requests / transferred kB per page, exit 1 under `--min` | One dev dependency (`playwright-chromium`), no Docker, the same numbers as the training's `scripts/measure-url.mjs`. |
| `.github/workflows/eco-budget.yml` | On `pull_request` and push to `main`: `npm ci`, lint, test, build, budget, Chromium install, `npm start` in the background + wait on `/api/regions`, `ecoindex-check.ts --min 75 / /trails/1 /about`, server log on failure | Each step blocks the merge; the order puts the cheap checks first. |
| `docs/definition-of-done.md` | CI boxes and review boxes, a user story template with **sober acceptance criteria** and RGESN references, the "Share a trail" example, rules for communicating results | What the CI cannot check is checked by the review, with the same words in every story. |
| `docker-compose.yml`, `sonar-project.properties` | `sonarqube:26.11.0.134175-community` with `creedengo-javascript-plugin-3.2.0.jar` mounted in `extensions/plugins` | Optional. Plugin 3.x needs SonarQube Community 25.12+; download the jar first (see the workshop README, step 6). |

## The measures

Node 24, `npm run build`, Chromium headless through `playwright-chromium`,
cache disabled, 2026-12-07.

### Lint

| | Starter | Solution |
|---|---|---|
| creedengo warnings | 8 (5 problems + 3 false positives) | 0 |

### Bundle (`npm run budget`)

| | Starter | Solution | Budget |
|---|---|---|---|
| JS | 112.4 kB | 107.9 kB | 110 kB |
| CSS | 3.4 kB | 3.5 kB | 5 kB |
| Images | 170.6 kB | 157.0 kB | 160 kB |
| Total | 287.7 kB | 269.7 kB | 280 kB |
| Files | 61 | 61 | 65 |
| Result | **fails**: JS over by 2.4 kB, images over by 10.6 kB, total over by 7.7 kB | passes | |

The trail page chunk: 10.6 kB (4.7 kB gzip) → 6.0 kB (2.7 kB gzip).

### EcoIndex (`node scripts/ecoindex-check.ts --min 75 / /trails/1 /about`)

| Page | Starter | Solution |
|---|---|---|
| `/` | 87.0 A · DOM 192 · 13 req · 87.9 kB | 87.1 A · DOM 192 · 13 req · 74.3 kB |
| `/trails/1` | 86.7 A · DOM 224 · 8 req · 66.2 kB | 86.7 A · DOM 224 · 8 req · 54.4 kB |
| `/about` | 94.3 A · DOM 46 · 5 req · 56.8 kB | 94.4 A · DOM 46 · 5 req · 43.2 kB |

**Read it critically**: the starter's problems cost 12 to 14 kB per page and
the EcoIndex barely moves (0.1 point). EcoIndex weighs the DOM three times as
much as the size, on a logarithmic scale: it will not catch a 14 kB logo. That
is why the CI has **both**: the budget catches weight regressions of a few kB,
the EcoIndex catches a page that grows its DOM or its requests. A 75 threshold
leaves 11 points of margin on today's pages: a guard against a big regression,
not a target.

## Checking

```bash
npm test                 # every spec green
npm run typecheck
npm run lint             # 0 warning
npm run build && npm run budget
npm start &              # then:
npm run ecoindex -- --min 75 / /trails/1 /about
```
