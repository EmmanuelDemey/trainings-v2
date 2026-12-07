# Eco-design for developers

The material of the **Eco-design for developers** training (RGESN, 3 days, for
developers and software architects): a slide deck, hands-on workshops, and the
site that publishes them — built by
[training-kit](https://www.npmjs.com/package/@emmanueldemey/training-kit).

Every workshop works on **Trailhead**, a catalogue of hiking trails — Vue 3,
Fastify, SQLite (`node:sqlite`), TypeScript run natively by Node 24 — built
heavy on purpose. Each code workshop fixes one layer of it, and starts from the
solution of the previous one:

| # | Workshop | Code | Starts from |
|---|---|---|---|
| 1 | `01_rgesn_scope` — the applicable RGESN criteria | no | — |
| 2 | `02_baseline` — measures, tools, a budget | no | — |
| 3 | `03_frontend` — images, fonts, JS, facades, native HTML | yes | the baseline |
| 4 | `04_backend` — pagination, N+1, index, HTTP cache, purge | yes | solution 3 |
| 5 | `05_mobile` — PWA, offline, deferred sync, geolocation + profiling | yes | solution 4 |
| 6 | `06_ci` — creedengo, bundle budget, EcoIndex in CI, DoD | yes | solution 5 |
| 7 | `07_compliance` — RGESN grid, re-measure, statement, plan | no | solution 6 |

```
slides/                    one Markdown file per chapter (Slidev)
workshops/                 one folder per workshop: its README.md and the starter
solutions/                 the worked answers, one folder per workshop, same names
scripts/ecoindex.mjs       the EcoIndex algorithm, unit-tested
scripts/budget.mjs         the environmental budget check, unit-tested
scripts/measure-url.mjs    measures running pages (Playwright): `pnpm run measure <url>…`
training.config.mjs
workshops.ci.mjs
```

## Write

```bash
pnpm install
pnpm run list       # what the numbering picks up, and what it leaves out
pnpm run dev        # the deck and the site, live — http://localhost:3030 and :4321
pnpm run slides     # the deck alone, with Slidev's keyboard shortcuts
pnpm run site       # the workshops site alone
pnpm run check      # missing READMEs, broken links and images
pnpm test           # the unit tests of the EcoIndex and the budget
```

**The number at the start of a name is its place.** `slides/03_….md` is
chapter 3, `workshops/03_…/` is workshop 3. A name that starts with `_` is turned
off — kept on disk, left out of the deck, the site, the PDFs and the ZIPs.

The workshops are chained: a change to Trailhead in workshop N must be carried
to the starters and solutions after it.

## Measuring a page

```bash
cd workshops/03_frontend && npm ci && npm run build && npm start   # http://localhost:3000
pnpm exec playwright install chromium                               # once, from the training folder
pnpm run measure http://localhost:3000/ http://localhost:3000/about --top 5
```

## Checking the workshops

Workshops 3 to 6 are npm projects: the CI (`scripts/check-workshops.mjs` at the
root of the repository) checks that each solution installs, passes its specs,
typechecks and builds, and that each starter typechecks but still fails its
specs. Run it locally:

```bash
node ../scripts/check-workshops.mjs eco-design-dev --concurrency 4
```

The photos of the starter of workshop 3 are generated and committed, heavy **on
purpose** (≈ 14 MB): `npm run generate-assets` in that folder, only to change
them.

## Build

```bash
pnpm run build          # everything, into build/
pnpm run build:fast     # without the PDF exports (the slow part)
pnpm dlx serve build    # serve it as Netlify will
```

## Deploy

A Netlify site of its own, built and deployed by
[`deploy-trainings.yml`](../.github/workflows/deploy-trainings.yml): every push to
`main` that touches this folder deploys it, and a pull request gets a preview.
