# Trailhead — Definition of Done

A user story is **done** when every box below is ticked. The CI job
`.github/workflows/eco-budget.yml` checks the ones marked **(CI)**; the review
checks the others.

## Every story

- [ ] **(CI)** `npm run lint`: zero creedengo warning. A rule turned off is
      turned off in `eslint.config.js`, for a file or a line, with the reason in
      the pull request.
- [ ] **(CI)** `npm test` green, `npm run typecheck` green.
- [ ] **(CI)** `npm run budget`: the build fits `budget.json` (JS, CSS, images,
      total, number of files). Raising a limit is a decision written in the pull
      request: what it buys, who agreed.
- [ ] **(CI)** EcoIndex of the key pages (`/`, `/trails/1`, `/about`) **≥ 75**
      (grade B or better), measured on the built app.
- [ ] No new third party (script, font, iframe, SDK) without a facade or a
      written justification.
- [ ] Every new image: AVIF/WebP or SVG, sized, `loading="lazy"` below the fold.
- [ ] Every new list endpoint: paginated, with a maximum page size; every new
      query: bounded (`LIMIT`, `WHERE`) and backed by an index.
- [ ] No new polling, timer or sensor use left running when the user is idle.
- [ ] The RGESN criteria listed in the story are met, with their evidence
      (measure, screenshot, test) linked in the pull request.

## RGESN in user stories

Each story names the RGESN 2024 criteria it touches, and turns them into
**sober acceptance criteria**: measurable, checked by a test or a measure.

```markdown
### As a <user>, I want <feature>, so that <need>

**Need check**: who asked, how often will it be used, what happens if we do not
build it? (RGESN 1.x — strategy: is the feature useful?)

**Functional acceptance criteria**
- Given …, when …, then …

**Sober acceptance criteria**
- RGESN <n.n> — <criterion>: <threshold> — checked by <test / CI step / measure>
- Weight added to the page: ≤ <n> kB transferred (budget.json unchanged / raised to …)
- Requests added to the journey: ≤ <n>
- EcoIndex of <page> stays ≥ <score>
- Works on <the oldest supported device / browser>, on a 3G connection
- Data: <what is stored>, kept <how long>, purged by <job>

**Out of scope (decided sober)**
- <what we chose not to build, and why>
```

### Example — "Share a trail"

**As a** walker, **I want** to share a trail with a friend, **so that** we
plan the hike together.

- RGESN 4.x (front end): no third-party share widget. The native Web Share API
  (`navigator.share`), else the clipboard. **0 kB** of third-party script,
  **0** extra request — checked by `npm run budget` and the network panel.
- RGESN 4.x: no animation added; the confirmation is a `role="status"` message
  styled by a class.
- creedengo: `npm run lint` clean (no namespace import of a library, no
  repeated DOM lookup, no inline style changes).
- EcoIndex of `/trails/1` stays ≥ 75 (CI).

## Communicating the results

- Give the **measure**, the **tool and its version**, the **date**, the
  **conditions** (page, device, network) and the **baseline**.
- Say "the trail page went from 4.5 MB to 54 kB transferred" — not "Trailhead
  is green" or "carbon-neutral".
- An EcoIndex is a **relative** indicator of a page, not the footprint of the
  service: do not convert it into a company-wide claim.
- Publish what is **not** done yet, next to what is.
