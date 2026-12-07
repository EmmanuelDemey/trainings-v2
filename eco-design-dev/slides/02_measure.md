---
layout: cover
background: https://cover.sli.dev
---

# 02 - Measuring

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Read** the devtools for weight, requests, CPU — on a slow network and a small screen
- **Compute** and **explain** an EcoIndex, with the site, the extension, the CLI
- **Script** a journey and measure it with **GreenFrame**
- **Read** a score critically: what it sees, what it misses
- **Follow** a reproducible measurement protocol, and set a **budget**

---

# What to measure

| Proxy | Tier it stresses | Tool |
|---|---|---|
| **Bytes** transferred | network, device | devtools, EcoIndex |
| **Requests** | network, servers | devtools, EcoIndex |
| **DOM** elements | device: memory, CPU | devtools, EcoIndex |
| **CPU** time, long tasks | device: battery, obsolescence | devtools Performance |
| **SQL queries**, server CPU | data centre | logs, query counters, APM |
| **Energy** of a journey | all tiers, estimated | GreenFrame |

<br />

> No single number. A **set of proxies**, each tied to a tier.

<style>
table { font-size: 0.8em; }
</style>

<!--
Developers can measure all these proxies exactly. What is estimated is the conversion to energy and carbon. Keep both apart in every report.
-->

---

# The devtools, first

The **Network** panel already tells most of the story:

- **Disable cache**, then reload: what a first visit downloads
- The bottom bar: **requests**, **transferred**, **resources**
- Sort by **Size**: the heaviest files first
- Filter by type: **Img**, **JS**, **Font**, **Media**, **Fetch/XHR**
- Leave the page alone a minute: does it keep **requesting**?

<!--
Live demo on the Trailhead baseline: the 10-second polling of /api/trails shows up after a few seconds, the PNG photos are on top of the size sort.
-->

---

# Transferred vs resources

<div style="display: flex; gap: 2em;">
<div>

### Transferred

- What went **over the network**: compressed, headers included
- **0** for what came from the cache
- The cost for the **network**

</div>
<div>

### Resources (decoded)

- What the browser **holds** after decompression
- 1 MB of minified JS gzipped to 300 kB: **1 MB** to parse and run
- The cost for the **device**

</div>
</div>

<br />

```text
42 requests | 2.9 MB transferred | 6.8 MB resources | Finish: 4.12 s
```

> A big gap means **compression works** — and the device still has all the work to do.

<!--
Turn on "Big request rows" to see both values per request in the "Size" column. A JSON API returning everything is small transferred when compressed, but still parsed in full by the phone.
-->

---

# Throttling and responsive mode

- **Network throttling** — "Slow 4G", "3G": what a train, a village, a
  saturated antenna feel like
- **CPU throttling** — 4× or 6× slowdown: a mid-range or old phone
- **Device toolbar** — a 360 px wide screen: which **image size** does it
  really need?
- **Performance** panel — scripting time, **long tasks** (> 50 ms)

<br />

> Your laptop is the **best** device your users will ever have. Test on the **worst**.

<!--
Show Trailhead at 360 px with "Slow 4G" and 6× CPU: the card photos, 1600 px wide, take seconds; the moment locales are parsed on the main thread. The CPU profile is the closest proxy of what makes old devices obsolete.
-->

---

# Lighthouse

The devtools audit — **performance**, **accessibility**, **best practices**, SEO.

- Many audits are eco-design in disguise:
  - "Properly size images", "Serve images in modern formats"
  - "Defer offscreen images", "Reduce unused JavaScript"
  - "Avoid enormous network payloads", "Uses efficient cache policy"
  - "Avoid an excessive DOM size"
- Mobile emulation **by default**: throttled CPU and network
- Also in the CLI and in the CI: `lighthouse`, **Lighthouse CI**

<br />

> A perfect performance score does **not** mean a sober page — see chapter 01.

<!--
Lighthouse measures the load: what happens after (polling, video, scroll) is out of its sight. Plugins exist to add an EcoIndex to Lighthouse reports.
-->

---

# The EcoIndex

Created by GreenIT.fr, maintained by the **Green IT** association. Three
measures of a page, compared with the pages of the **HTTP Archive**:

- **DOM** elements — weight **3**: the work of the device
- **Requests** — weight **2**: the work of the network and the servers
- **Size** transferred — weight **1**

A score out of **100**, a grade from **A** to **G**, and estimates of
**greenhouse gases** and **water** per view.

```text
A > 80   B > 70   C > 55   D > 40   E > 25   F > 10   G
```

<!--
The algorithm is public: scripts/ecoindex.mjs of this training reproduces it in 40 lines.
-->

---

# The algorithm, in code

```js
export function ecoIndex({ dom, requests, sizeKb }) {
  const weighted =
    3 * quantile(QUANTILES.dom, dom) +
    2 * quantile(QUANTILES.requests, requests) +
    quantile(QUANTILES.sizeKb, sizeKb);
  const score = Math.min(100, Math.max(0, 100 - (5 * weighted) / 6));
  return {
    score,
    grade: GRADES.find(([, floor]) => score > floor)?.[0] ?? 'G',
    ghg: 2 + (2 * (50 - score)) / 100,
    water: 3 + (3 * (50 - score)) / 100,
  };
}
```

- Each measure is placed among the HTTP Archive pages: a **quantile** 0 to 20
- **ghg** in gCO₂e, **water** in cl, per page view: a **linear** function of the score

<!--
From scripts/ecoindex.mjs. Point out: the GHG and water figures are derived from the score, not measured. Two pages with the same score have the same "carbon", whatever they load.
-->

---

# Where to get an EcoIndex

| Tool | For | Notes |
|---|---|---|
| **ecoindex.fr** | one public URL | runs a real browser, keeps a history |
| **GreenIT-Analysis** extension | the page in your browser | EcoIndex + the 115 good practices, works on localhost |
| **ecoindex-cli** | a list of URLs, a site | Python CLI, Docker image, CSV/HTML reports |
| **Lighthouse plugin** | Lighthouse reports and CI | EcoIndex next to the performance audits |
| `scripts/measure-url.mjs` | Trailhead's pages | `scripts/ecoindex.mjs` in a Chromium, with `--budget` |

<style>
table { font-size: 0.8em; }
</style>

<!--
ecoindex.fr cannot see localhost: use the extension or the CLI for development builds. The extension (CNumR) also lists the good practices that are missed, which makes it a teaching tool.
-->

---

# EcoIndex from the terminal

```bash
ecoindex-cli analyze --url http://localhost:3000/ --url http://localhost:3000/trails/42
```

```bash
node scripts/measure-url.mjs http://localhost:3000/ --top 5
```

```text
  EcoIndex     31.4 / 100   grade E
  DOM          2213 elements
  Requests     38
  Size         12840.7 kB

  ! 4 request(s) while the page was left alone: /api/trails

  The 5 heaviest files
      3120 kB  /photos/hero.png
      2047 kB  /photos/trail-0001.png
```

<!--
The figures above are illustrative of the shape of the output, not the exact baseline: workshop 02 produces the real ones. Check the ecoindex-cli options against its current README before the session: the CLI evolves.
-->

---

# GreenFrame

An **open-source CLI** by **Marmelab** that estimates the footprint of a
**scripted journey**, not of a single page.

- A **scenario** written with **Playwright**: open, search, click, scroll
- Runs the scenario, collects the **resource usage** of each container:
  - the **browser** — CPU, memory, screen time
  - the **network** — bytes exchanged
  - the **server** containers — API, **database**
- Turns it into **energy** (Wh) and **carbon** (gCO₂e), with a model of its own
- Made to run **in the CI** and compare branches

<!--
GreenFrame measures the server side too, which EcoIndex cannot. Its model converts resource usage to energy: it is an estimate, like every other carbon figure of the chapter.
-->

---

# A GreenFrame scenario

```js
const scenario = async (page) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Search trails' }).fill('lake');
  await page.getByRole('link', { name: /Lac Blanc/ }).click();
  await page.waitForNetworkIdle();
  await page.scrollToElement('footer');
};

module.exports = scenario;
```

```bash
greenframe analyze http://localhost:3000 ./scenarios/find-a-trail.js
```

<!--
The page object passed to the scenario is Playwright's, with a few helpers added by GreenFrame (like scrollToElement and waitForNetworkIdle). Check the README of the version you install for the exact helper names and for the .greenframe.yml options (containers to watch, threshold).
-->

---

# GreenFrame — limits

- The **project is less actively maintained** today: check the last release,
  pin a version, expect to fix things yourself
- Needs **Docker** and access to the containers to measure the server side
- Its energy model is **its own**: compare GreenFrame with GreenFrame, never
  with another tool
- Results vary with the **machine** that runs them: same runner, several runs

<br />

> Use it for **trends** between two versions of **your** journey, not as an
> absolute figure.

<!--
Be honest about the state of the project: an unmaintained measuring tool in the CI is a risk. The approach it embodies — a scripted journey, all containers measured — is the right one, whatever the tool.
-->

---

# What the scores do not see

- **What** is loaded: 2 MB of one image weigh **as much** as 2 MB of JavaScript
  to execute (EcoIndex)
- The **CPU** spent running the scripts (EcoIndex)
- The **video** played after the load, what happens **on scroll** and over time
- The **servers**: a static page and a page computed on every view (EcoIndex)
- The **device** that is replaced because the page became too slow
- **Whether the page is needed** at all

<br />

> A score is a **floor and a trend**, never a verdict.

<!--
Example to show: on the Trailhead home, removing the polling changes nothing to the EcoIndex measured at load, but saves 360 requests per hour of an open tab.
-->

---

# Reading a score critically

- **Same page, different scores**: logged in or not, cookie banner accepted
  or not, A/B test, ads
- **Gaming the score**: lazy-loading everything below the fold, canvas
  instead of DOM — the score goes up, the footprint does not go down
- **A small DOM can hide a big bundle**: a SPA renders a few nodes and ships
  1 MB of JS
- **Compare** what is comparable: same tool, same version, same protocol

<br />

> Ask of every figure: **which tool, which conditions, which page state?**

<!--
Developers tend to optimise the metric. Remind the room: the goal is fewer resources used, the score is only a proxy of it.
-->

---

# A reproducible protocol

1. **Build** in production mode: `npm run build && npm start`
2. **Fixed data**: the deterministic seed of Trailhead
3. **Empty cache**, a **mid-range phone** profile, a **4G** throttle
4. Same **pages** and **journeys** every time — written down
5. **Several runs** (3 to 5), keep the **median**
6. Write down the **tool**, its **version**, the **date**, the **commit**

<br />

> A measure without its protocol cannot be **compared** — so it is useless.

<!--
This protocol is the one of workshop 02, and it is re-used in workshop 07 to compare with the baseline. Do not measure the dev server: no minification, Vite's modules served one by one.
-->

---

# Pages and journeys

<div style="display: flex; gap: 2em;">
<div>

### Pages

- **Home** — the list
- **Trail** page — photo, map, video, reviews
- **About** — static content, FAQ

</div>
<div>

### Journeys

- **Find a trail**: home → search → trail → reviews
- **Near me**: home → "Near me" → a trail
- **Leave a review** on a trail

</div>
</div>

<br />

> The **journey** is closer to the functional unit: it is what users **do**.

<!--
Pick the journeys with the analytics: the most frequent ones first. A journey can be measured page by page with the EcoIndex, or as a whole with GreenFrame.
-->

---

# From baseline to budget

| Measure | Baseline (example) | Budget |
|---|---|---|
| Home — transferred | 12.8 MB | **≤ 500 kB** |
| Home — requests | 38 | **≤ 25** |
| Home — DOM | 2,213 | **≤ 800** |
| Home — EcoIndex grade | E | **≥ B** |
| Journey "find a trail" — requests | 120 | **≤ 60** |

- Start from the **baseline**, set a **target**, then **tighten** release after release
- **Several** limits: a score alone misses what it does not weigh

<style>
table { font-size: 0.8em; }
</style>

<!--
Example figures: workshop 02 replaces them with the real baseline of the group. The budget is a team decision, written in the repository, checked in the CI (chapter 06).
-->

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 02 — A baseline of Trailhead

workshops/02_baseline/

`workshops/02_baseline`

<!--
1 h 15. No code: run the production build of Trailhead, measure the three pages and two journeys with the devtools, the EcoIndex (extension or scripts/measure-url.mjs) and, for those with Docker, GreenFrame. Compare the tools, then set a page budget and a journey budget. Debrief: the gaps between the tools, and why.
-->
