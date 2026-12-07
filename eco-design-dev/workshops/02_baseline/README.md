# TP 2 — Baseline: measure Trailhead before touching it

> Measure Trailhead's pages and key journeys with four tools, compare what each one sees, write a protocol you can repeat, and set a budget per page and per journey.

**Duration**: 1 h 15 (15 min of devtools, 30 min of tools, 15 min of protocol, 15 min of budget) · **Chapter**: 2 — Measure

## Goal

Chapter 2 — Every fix of workshops 3 to 6 will be judged against **this**
baseline, and workshop 7 re-measures with the same protocol. A baseline is
only worth something if it is **reproducible**: same pages, same conditions,
same number of runs, written down. And no tool sees everything: the devtools
see the transfer, EcoIndex sees three proxies, GreenFrame sees the CPU and the
server — none of them sees the hosting, the manufacturing of the devices, or
how often a page is used.

There is no code in this workshop, and nothing to run `verify` on.

## Setup

Run Trailhead, in its baseline state, in a terminal you keep open:

```bash
cd workshops/03_frontend
npm ci
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in Chrome or Edge.

The pages to measure, from your scope of workshop 1:

| Page | URL |
|---|---|
| Home (list) | `http://localhost:3000/` |
| Search results | the home after typing a search (`lake`) |
| Trail page | `http://localhost:3000/trails/1` (or any trail) |
| About | `http://localhost:3000/about` |

The tools, to install before the session if you can:

- the **GreenIT-Analysis** extension (Chrome / Firefox);
- from the training folder (the one that contains `workshops/`):

  ```bash
  pnpm install
  pnpm exec playwright install chromium        # once
  ```

- optional: **GreenFrame** CLI, which needs **Docker**:
  `curl https://assets.greenframe.io/install.sh | bash`, then `greenframe -v`.

## Steps

### 1. Devtools (15 min)

Open the devtools on **Network**, tick **Disable cache**, reload each page.

1. Note the bottom line: **requests**, **transferred**, **resources**. Why are
   *transferred* and *resources* (decoded) different? Which one does the
   network carry, which one does the device parse?
2. Sort by **Size**: the five heaviest files of each page, and their type.
3. Leave the home page alone **one minute**: what happens in the Network panel?
4. Throttle to **Slow 4G**, and switch to the **responsive mode** (a phone,
   360 px wide). Reload the trail page: how long until the photo shows? What
   size is the photo you downloaded, what size is it on screen?
5. Run **Lighthouse** (Performance, mobile) on the home and the trail page.
   Note the score, the LCP, the *total byte weight*. Is a good Lighthouse score
   a sober page?

### 2. EcoIndex, two ways (15 min)

1. **GreenIT-Analysis** — in the devtools, its tab; analyse each page. Note
   the EcoIndex, the grade, and its *best practices* that fail.
2. **From the terminal** — from the training folder:

   ```bash
   node scripts/measure-url.mjs http://localhost:3000/ http://localhost:3000/trails/1 http://localhost:3000/about --top 5
   ```

   It opens each page in Chromium, cache disabled, scrolls to the bottom,
   waits 3 s, and prints the EcoIndex, the grade, the DOM, the requests, the
   size, the GHG and the water per view, the requests made while the page was
   left alone, and the heaviest files.

3. Run the terminal measure **three times**. Do the numbers move? Which one
   moves most, and why?
4. Compare with GreenIT-Analysis: same grade? If not, what differs (scroll,
   wait, cache, extensions, the size counted)?

### 3. GreenFrame — optional (15 min, needs Docker)

`workshops/02_baseline/scenario.js` is a GreenFrame scenario for journey 1:
home, type a search, open a trail, scroll to the end. Read it, check that its
selectors match the app (devtools → Elements), then:

```bash
cd workshops/02_baseline
greenframe analyze http://localhost:3000 ./scenario.js
```

It runs the scenario in a browser in a container, three times by default
(`--samples`), and estimates the energy and the emissions of the **screen**,
the **CPU**, the **memory** and the **network** of the journey. With
`--containers` and `--databaseContainers` it also measures the server and the
database — if they run in Docker, which Trailhead does not here.

What does it see that EcoIndex cannot? What does it miss?

### 4. Compare the tools (5 min)

One line per tool: what it **measures** (really measured), what it
**estimates** (a model on top of the measure), what it **cannot see**.

### 5. The protocol (10 min)

Write the protocol you, or a colleague, will run again in workshop 7:

- **pages and journeys** — which ones, which URLs, which actions;
- **conditions** — browser and version, cache, throttling, viewport, build
  (`npm run build && npm start`, never the dev server), data (the seed is
  deterministic), what else runs on the machine;
- **repeats** — how many runs, which value you keep (the median), and the
  spread you accept before calling a change real;
- **tools** — which one is the reference for the budget.

### 6. The budget (15 min)

Set a budget **per page** and **per journey**, in the format read by
`scripts/budget.mjs` and `node scripts/measure-url.mjs --budget`:

```json
{ "maxDom": 600, "maxRequests": 25, "maxSizeKb": 500, "minGrade": "B" }
```

All four keys are optional; set at least one. Base each limit on something:
the baseline, a target of the RGESN (criterion 6.1), a device or network you
support (criterion 2.1), the median of the web (HTTP Archive). A journey
budget is the sum of its pages, or a limit you choose for the whole — say
which.

Check one page against its budget:

```bash
node scripts/measure-url.mjs http://localhost:3000/about --budget budget-about.json
```

On the baseline, it should fail: that is the point.

## Deliverable

A baseline note:

| Page / journey | Tool | Requests | Transferred | DOM | EcoIndex | Grade | Notes |
|---|---|---|---|---|---|---|---|
| Home | measure-url (median of 3) | | | | | | |

then the tools compared, the protocol, and the budgets (one JSON per page or
journey, with a line on where each limit comes from).

## Checking your work

Nothing automated. You are done when:

- every page has a baseline from at least two tools, and the gap is explained;
- the protocol is precise enough that someone else gets the same numbers,
  within the spread you wrote;
- every page and every journey has a budget, and every limit has a reason;
- `measure-url --budget` fails on the baseline.

Compare with the sample in `solutions/02_baseline/`.

## Going further

- Measure the same pages on a **real low-end phone** through Chrome remote
  debugging (`chrome://inspect`): how far are the numbers from the emulation?
- Run the **Lighthouse EcoIndex plugin** and compare with the two others.
- Write scenarios for journeys 2 and 3 in GreenFrame. Posting a review writes
  data: how do you keep the runs reproducible?
- Express the trail page in **SCI**: what would you put in *E*, *I*, *M*, for
  *R* = one trail consulted?

## Useful links

- [Chrome devtools — Network](https://developer.chrome.com/docs/devtools/network)
- [EcoIndex — how it works](https://www.ecoindex.fr/comment-ca-marche/)
- [GreenIT-Analysis](https://github.com/cnumr/GreenIT-Analysis)
- [GreenFrame — scenarios](https://docs.greenframe.io/scenario) · [commands](https://docs.greenframe.io/commands)
- [HTTP Archive — page weight](https://httparchive.org/reports/page-weight)
