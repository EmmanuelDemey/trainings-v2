# TP 7 — Compliance: the RGESN grid, the re-measure, the plan

> Fill the RGESN grid of Trailhead with evidence, re-measure it with the protocol of workshop 2, read the gap honestly, and turn what is left into an effort/impact plan and the technical part of an eco-design statement.

**Duration**: 2 h (45 min of grid, 30 min of re-measure, 20 min of reading, 25 min of plan and statement) · **Chapter**: 7 — Compliance

## Goal

Chapter 7 — Three days of fixes are worth what you can **prove**. A
criterion is *compliant* when someone else can check it: a measure, a config
line, a test, a link to the code. "We did the images" is not evidence;
"`/trails/1` photo: 1.1 MB PNG → 28 kB AVIF, `npm test` spec *card images use
picture*" is.

The output is what an organisation publishes: the grid, the score, and above
all the **plan** for what is not met. A low score with a credible plan beats a
high score nobody maintains.

There is no code in this workshop, and nothing to run `verify` on.

## Setup

You need:

- your **scope** of workshop 1 (functional unit, journeys, criteria map);
- your **baseline**, **protocol** and **budgets** of workshop 2;
- the **grid**: `workshops/07_compliance/rgesn-grid.csv` — open it in a
  spreadsheet (LibreOffice, Excel, Google Sheets) or a text editor. It lists
  the criteria of the sample map of workshop 1; add or remove lines to match
  **your** map.
- Trailhead **after** workshops 3 to 6. If your own solutions are not all
  done, use the reference one:

  ```bash
  cd solutions/06_ci
  npm ci
  npm run build
  npm start
  ```

  and keep the baseline running on another port to compare side by side:

  ```bash
  cd workshops/03_frontend
  npm ci && npm run build
  PORT=3001 npm start
  ```

The columns of the grid:

| Column | What goes in it |
|---|---|
| `id`, `family`, `criterion` | as in the RGESN 2024 |
| `applicable` | `yes` / `no` |
| `status` | `compliant`, `non-compliant`, `not applicable` |
| `evidence` | a **measure** (before → after), a **config** line, a **test** name, a **file** path — something checkable |
| `action` | for a non-compliant: what to do next; for a compliant: how it stays so (test, budget, CI) |
| `effort` | `S`, `M`, `L` |
| `impact` | `low`, `medium`, `high` — on the functional unit, times the traffic |

## Steps

### 1. Fill the grid (45 min)

1. For each line: `applicable`, then `status`. A *not applicable* keeps its
   reason from workshop 1 in `evidence`.
2. For each *compliant*: the **evidence**. Prefer, in this order: an automated
   check (a test, the budget, the CI workflow, a lint rule), a measure before
   → after, a config or code line (`file:line`), a screenshot.
3. For each *non-compliant*: the **evidence** of why (what you saw), and the
   **action**.
4. Be strict: a criterion half done is *non-compliant*, with the half that
   remains as the action.

### 2. Re-measure (30 min)

Run **the protocol of workshop 2**, unchanged: same pages, same conditions,
same repeats, same tool of reference.

```bash
node scripts/measure-url.mjs http://localhost:3000/ http://localhost:3000/trails/1 http://localhost:3000/about --top 5
node scripts/measure-url.mjs http://localhost:3001/ http://localhost:3001/trails/1 http://localhost:3001/about --top 5
```

(the first is after, the second the baseline, from the training folder). Then
each page against its budget:

```bash
node scripts/measure-url.mjs http://localhost:3000/about --budget budget-about.json
```

Fill a table: page or journey, baseline, after, gap, budget met or not. If
you ran GreenFrame in workshop 2, run the same scenario again.

Also check what the page tools **cannot** see, and that you fixed:

- the **server**: SQL queries per list page (the query counter of
  workshop 4), response sizes with and without `Accept-Encoding`, `304` on a
  second visit;
- the **data**: rows in `access_logs` before and after the purge;
- **offline**: the trail page and a queued review with the network off
  (workshop 5).

### 3. Read it honestly (20 min)

Write three short lists:

- **what improved**, and by how much — with the spread of your runs: a gain
  smaller than the spread is not a gain;
- **what did not improve**, or got worse — a new request (the service
  worker, the manifest)? a second visit heavier? a page you did not touch?
- **what the tools cannot see** — the device manufacturing, the hosting, the
  traffic, the user who now stays longer. And the **rebound**: a faster,
  lighter app may be used more — is that a problem for Trailhead?

Do not claim a percentage of CO₂ saved from an EcoIndex: it is an indicator
of a page, not a footprint of a service. Say what you measured, how, and its
limits.

### 4. The plan and the statement (25 min)

1. Sort the *non-compliant* lines on two axes: **impact** and **effort**.
   First the high impact / low effort, then high / high (planned), then low /
   low (when passing by). Low impact / high effort: say so, and do not do it.
2. For each action of the plan: an **owner** (dev, ops, product), a
   **deadline**, and **how you will know** it is done (a test, a budget line,
   a measure).
3. Write the **technical elements of the eco-design statement**: the scope,
   the functional unit, the criteria assessed, compliant / non-compliant /
   not applicable and the score, the measures with their protocol, the plan,
   the person in charge, the date. The rest (strategy, governance) belongs to
   the organisation: leave a placeholder.

## Deliverable

- `rgesn-grid.csv` filled, every line with evidence;
- the re-measure table, baseline vs after, with the protocol it used;
- the three lists of the honest reading;
- the plan, sorted by impact / effort, with owners;
- a draft `eco-design-statement.md`.

## Checking your work

Nothing automated. You are done when:

- no *compliant* line lacks a checkable evidence;
- the re-measure used the same protocol as the baseline, and says so;
- every gain is stated with its tool and its spread, none as "CO₂ saved";
- every *non-compliant* line is in the plan, or argued out of it;
- the statement could be read by someone outside the team.

Compare with `solutions/07_compliance/`: the grid filled for Trailhead after
workshops 3 to 6, and a draft statement.

## Going further

- Fill the official **evaluation sheet** of the RGESN (`.ods` / `.xlsx`) from
  your CSV, and export the statement with the online tool.
- Turn three lines of the plan into **user stories** with sober acceptance
  criteria, and add the RGESN criterion to the Definition of Done of
  workshop 6.
- Compute an **SCI** for the trail page with your GreenFrame numbers: what
  is missing to make it credible?

## Useful links

- [RGESN 2024 and its evaluation sheet](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
- [EcoIndex — limits](https://www.ecoindex.fr/comment-ca-marche/)
- [SCI — Green Software Foundation](https://sci.greensoftware.foundation/)
