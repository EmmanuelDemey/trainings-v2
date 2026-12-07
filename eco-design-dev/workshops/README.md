# Eco-design for developers — Trailhead

Seven workshops, three days, all on **Trailhead**, a catalogue of hiking trails
built heavy on purpose. Workshops 1, 2 and 7 need no code: you scope the RGESN,
take the baseline, then check the compliance at the end. Workshops 3 to 6 fix
Trailhead layer by layer, each starting from the solution of the one before.

| # | Folder | Chapter | Code? |
|---|--------|---------|-------|
| 1 | `01_rgesn_scope` | 1 — Stakes and the RGESN | no |
| 2 | `02_baseline` | 2 — Measure | no |
| 3 | `03_frontend` | 3 — Front end | yes |
| 4 | `04_backend` | 4 — Back end | yes |
| 5 | `05_mobile` | 5 — Mobile | yes, plus guided profiling |
| 6 | `06_ci` | 6 — Industrialise | yes |
| 7 | `07_compliance` | 7 — Compliance | no |

## Running Trailhead

Node.js 24 and npm. From inside a code workshop:

```bash
npm ci
npm run build && npm start        # http://localhost:3000 — measure this one
npm run dev:server                # or, while coding: the API on :3000
npm run dev:web                   # and the front end, live
```

## Knowing when you are done

```bash
npm test
```

On a starter, the specs of the workshop are red: that is the to-do list. They
all turn green when the workshop is done; the specs of the previous workshops
must stay green.

## Solutions

Every workshop has a worked answer in `solutions/<folder>/`, with the measures
before and after. Do not open a solution before you have tried the workshop
yourself.
