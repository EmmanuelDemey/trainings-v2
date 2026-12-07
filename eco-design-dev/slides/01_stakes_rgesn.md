---
layout: cover
background: https://cover.sli.dev
---

# 01 - Stakes, RGESN and SCI

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Give** the orders of magnitude of the footprint of digital, tier by tier
- **Explain** why **making** the devices dominates, and how **code** drives
  their obsolescence
- **Tell** speed from sobriety, and spot a **rebound effect**
- **Describe** the **RGESN** 2024: origin, legal frame, 9 families, criteria
- **Pick** the families a developer acts on, and set a **functional unit**
- **Compute** a **Software Carbon Intensity** (SCI) score

---

# Digital is material

<div style="display: flex; gap: 2em;">
<div>

### Three tiers

- **Devices** — phones, laptops, screens, TVs, connected objects: the
  largest part, by far
- **Networks** — fixed and mobile, the boxes, the antennas
- **Data centres** — servers, storage, cooling

</div>
<div>

### Four phases

- **Extracting** the raw materials — metals, rare earths
- **Making** the components and the devices
- **Using** them — electricity
- **End of life** — collection, recycling… or not

</div>
</div>

<br />

> The cloud is a **building full of computers**, somewhere.

<!--
Draw the three tiers × four phases grid on the board: the rest of the chapter fills it in. Ask the room: in your app, which line of code touches which tier?
-->

---

# Orders of magnitude

| Scope | Figure | Source |
|---|---|---|
| World — share of greenhouse gas emissions | **≈ 2 to 4 %** | The Shift Project, GreenIT.fr |
| France — share of the carbon footprint (2022) | **4.4 %** | ADEME–Arcep, 2025 |
| France — share of the footprint due to **devices** | **≈ 50 %** | ADEME–Arcep, 2025 |
| France — share due to **data centres** | **≈ 46 %** | ADEME–Arcep, 2025 |
| World — electricity of data centres (2024) | **≈ 1.5 %**, ~415 TWh, growing fast with AI | IEA, *Energy and AI*, 2025 |

<br />

> Comparable to air transport — and growing, where most sectors must shrink.

<style>
table { font-size: 0.8em; }
</style>

<!--
Read the table for the orders of magnitude, not the decimals. The 2025 ADEME–Arcep study counts the data centres abroad serving French users: that is why their share jumped. Check the latest edition before the session.
-->

---

# Terminals, network, data centres

<div style="display: flex; gap: 2em;">
<div>

### Devices

- Mostly **manufacturing**
- What the developer controls: the **minimum device** the service needs, the
  **CPU** and **battery** it burns

</div>
<div>

### Network

- Infrastructure sized for the **peak**
- What the developer controls: **bytes** and **requests**, their
  **frequency**, the **cache**

</div>
<div>

### Data centres

- Servers, storage, cooling — and **AI**
- What the developer controls: **queries**, **processing**, **retention**,
  **sizing**, the **region**

</div>
</div>

<!--
This is the map of the three days: chapter 03 is mostly about the devices and the network, chapter 04 about the data centres, chapter 05 about the battery and the network of the phone.
-->

---

# Making weighs more than using

For a **smartphone** or a **laptop**, most of the footprint is spent **before it
is switched on**: extracting, refining, making, shipping.

- Typically **around 80 %** of a smartphone's carbon footprint comes from its
  manufacture (ADEME)
- The electricity of its use is small — and, in France, low-carbon
- The **ecological backpack** of a smartphone: about **150 g** in your hand,
  **≈ 70 kg** of materials moved to make it (ADEME)
- So the **first lever** is not the energy: it is **keeping devices longer**,
  and **not forcing anyone to replace theirs**

<!--
The key slide of the chapter. Come back to the ages of the devices of the round table. Both figures are orders of magnitude: they vary with the method.
-->

---

# Code drives obsolescence

A device is rarely replaced because it is **broken**. More often because it
became **too slow**, or **no longer supported**.

- Pages that need **more CPU and memory** every year
- Apps that drop **old OS versions** — or grow too big to install
- Features that require the **latest** browser API, with no fallback
- Updates that **fill** the storage

<br />

> A site that needs a recent phone to run **makes** phones obsolete.
> That is the developer's biggest lever — and it is in the code.

<!--
The median web page weighs about 2 MB today, several times more than ten years ago (HTTP Archive): the same old phone loads a heavier web every year. Ask: what is the oldest device your project is tested on?
-->

---

# Speed is not sobriety

<div style="display: flex; gap: 2em;">
<div>

### Performance

- **Faster** for the user: LCP, INP, TTFB
- Can be bought with **more resources**: CDN everywhere, prefetching,
  preloading the next pages, bigger servers
- A fast page can **download** what nobody will see

</div>
<div>

### Sobriety

- **Less**: fewer bytes, requests, queries, features
- Often **also** faster — not always
- Asks first: **is it needed?**

</div>
</div>

<br />

> Prefetching ten pages to make one click instant is **performance**, not
> **eco-design**.

<!--
The two often go together, which is the best argument to sell eco-design to a team. But not always: speculative loading, aggressive preloading, real-time updates make a page feel faster and cost more.
-->

---

# Rebound effects

The **Jevons paradox**: each efficiency gain is eaten by **more uses**.

- Lighter videos, so **more** videos, in **higher** definition
- Cheaper storage, so **nothing** is ever deleted
- A faster API, so the front-end calls it **every second**
- A cheaper model per query, so AI in **every** feature

<br />

> Efficiency alone does not reduce the footprint. **Sobriety** does: doing
> less, on purpose.

<!--
Efficiency: the same service with fewer resources. Sobriety: questioning the service itself. Eco-design needs both. Trailhead has a small rebound: the API is fast, so the home page polls it every 10 seconds.
-->

---

# Measure or estimate?

<div style="display: flex; gap: 2em;">
<div>

### Measure

- A **wattmeter**, a power monitor, RAPL counters
- **Bytes**, **requests**, **DOM**, **CPU time**, **queries**: measured exactly
- Precise, **local**: one device, one run

</div>
<div>

### Estimate

- A **model** turns measures into **energy**, **carbon**, **water**
- EcoIndex, GreenFrame, SCI, cloud carbon dashboards
- Comparable, **global** — and as good as its hypotheses

</div>
</div>

<br />

> Measure what you can measure; **estimate** the rest, and **say** it is an
> estimate.

<!--
Chapter 02 is about this distinction: the EcoIndex measures three numbers exactly and estimates the gCO2e. Developers can always measure proxies: bytes, requests, queries, CPU time.
-->

---

# The legal framework in France

<div style="display: flex; gap: 2em;">
<div>

### The AGEC law (2020)

*Anti-gaspillage pour une économie circulaire*

- **Repairability index** on phones and laptops, now a **durability index**
  on some products
- Information on the **carbon footprint** of data use by telecom operators

</div>
<div>

### The REEN law (2021)

*Réduire l'empreinte environnementale du numérique*, 15 November 2021

- Fighting the **planned obsolescence** of devices and **software**
- **Eco-design** of digital services: a general framework, the **RGESN**
- Municipalities over **50,000 inhabitants**: a **responsible digital
  strategy** (by 2025)

</div>
</div>

<!--
In Europe: the CSRD (sustainability reporting) and the Ecodesign for Sustainable Products Regulation (ESPR) push in the same direction. Check the state of these texts before the session: they move.
-->

---

# The RGESN

**Référentiel général d'écoconception de services numériques** — the general
framework for the eco-design of digital services.

- Written by the **DINUM**, the **MiNumEco** and the **ADEME**, with the **Inria**;
  the **2024** version is published by the **Arcep** and the **Arcom**
- **78 criteria**, in **9 families**
- Each criterion: an **objective**, an **implementation**, a **means of
  testing**, a **priority** and a **difficulty**
- Comes with a **statement of eco-design** (*déclaration d'écoconception*) to
  publish

<!--
The 2024 version added the "Algorithms" family, for AI. The criteria are the same for a site, a mobile app or an API: some apply, some do not.
-->

---

# Who has to apply it?

- **Public sector** — expected from public digital services; part of the
  State's responsible digital policy
- **Tenders** — public buyers can **require** RGESN criteria, and the
  statement, in their specifications
- **Private sector** — recommended; a **common language** with clients,
  suppliers, auditors
- **Your team** — a ready-made **checklist** for the whole life cycle

<br />

> Even when nobody requires it, it is the best checklist available in French
> — and it is free.

<!--
Agencies and IT services firms: RGESN questions show up more and more in public tenders. Knowing the grid is a commercial argument. Check the current state of obligations before the session.
-->

---

# The 9 families

| Family | What it covers |
|---|---|
| **Strategy** | the need, the users, the objectives, the steering |
| **Specifications** | the devices and networks supported, the lifespan |
| **Architecture** | what runs where, what is kept, what is computed |
| **UX/UI** | the journeys, the patterns: autoplay, infinite scroll |
| **Content** | images, videos, documents, their formats and their weight |
| **Front-end** | the weight of the page, the requests, the code |
| **Back-end** | caching, the queries, the processing |
| **Hosting** | the host, its energy, its PUE, the location |
| **Algorithms** | AI: is it needed, which model, how often |

<style>
table { font-size: 0.8em; }
</style>

<!--
Most impact is decided in the first three families, before a line of code. Front-end is where developers look first: it is far from the only lever.
-->

---

# The developer's families

| Family | In Trailhead | Chapter |
|---|---|---|
| **Architecture** | SPA for a static page, everything loaded upfront | 03, 04 |
| **UX/UI** | autoplay video, map loaded before anyone asks | 03 |
| **Content** | 1600 px PNG photos shown at 300 px | 03 |
| **Front-end** | `moment`, `lodash`, web fonts, polling | 03, 05 |
| **Back-end** | all trails returned, N+1, no cache, logs kept forever | 04 |
| **Hosting** | sizing, region, idle environments | 04 |
| **Algorithms** | data structures, batch jobs — and AI, if any | 04 |

<br />

> Strategy and Specifications: the developer **contributes**, the product **decides**.

<style>
table { font-size: 0.8em; }
</style>

<!--
Specifications is also partly a developer matter: the list of supported devices and browsers is in the browserslist, the minSdk, the tests.
-->

---

# A criterion, read closely

Each criterion is a **question** with a yes/no answer — and three tags:

<div style="display: flex; gap: 2em;">
<div>

### Example — Specifications

*Does the service run on **old devices**?*

- **Objective** — not force anyone to replace a device that still works
- **Implementation** — define the oldest devices and OS versions supported,
  and test on them
- **Test** — the list exists, and the service has been tested on it

</div>
<div>

### The tags

- **Priority** — what to address first
- **Difficulty** — the effort it asks
- **Applicability** — a criterion can be **not applicable**: no video, no
  AI, no mobile app… then it is **excluded** from the score

</div>
</div>

<!--
Read the real text of two criteria on the official site: numbers and wording change between versions, so the deck quotes no criterion number. Show that a criterion is a yes/no question: that is what makes a self-assessment possible.
-->

---

# Front-end: a weight and a request budget

The RGESN asks the service to **set limits** for each screen: a maximum
**weight**, a maximum number of **requests**.

- A limit needs a **functional unit**: per what?
- Per **page** (or screen): the home, a trail page, the About page
- Per **journey**: "find a trail near me and read its reviews"
- Then the limit becomes a **budget** checked in the **CI** (chapter 06)

<br />

| Unit | Example threshold for Trailhead |
|---|---|
| Page — home | ≤ 500 kB transferred, ≤ 30 requests |
| Journey — search → trail → reviews | ≤ 1.5 MB, ≤ 60 requests |

<style>
table { font-size: 0.8em; }
</style>

<!--
The thresholds are examples, not a norm: workshop 02 sets the real ones from the baseline. The RGESN does not give values: the team sets them, and justifies them.
-->

---

# The functional unit

The **functional unit** is the service rendered, used to **compare** and to
**divide**.

- "**One page view**" — easy to measure, says nothing of the value
- "**One trail found and read**" — a journey, closer to the need
- "**One API call**", "**one user per month**", "**one booking**"

<br />

> Without a functional unit, a lower footprint can just mean **less traffic**.
> With one, it means a **better service**.

<!--
The same notion is at the heart of LCA and of the SCI (the "R" of the formula). Pick it with the product owner: it is the unit of the service, not of the server.
-->

---

# The Software Carbon Intensity

**SCI** — a specification of the **Green Software Foundation**, now the
standard **ISO/IEC 21031:2024**.

$$
SCI = \frac{(E \times I) + M}{R}
$$

- **E** — the **energy** consumed by the software, kWh
- **I** — the **carbon intensity** of that electricity, gCO₂e/kWh, where and
  when it runs
- **M** — the **embodied** emissions of the hardware, the share used by the software
- **R** — the **functional unit**: per user, per API call, per journey…

<!--
SCI is a rate, not a total: it cannot go down by losing users, only by being more efficient per unit. It is not an offsetting tool: buying certificates does not change E, I or M.
-->

---

# SCI, worked on Trailhead

A rough estimate of the API, for one month:

| Term | Value | How |
|---|---|---|
| **E** | 2 servers × 30 W × 720 h ≈ **43 kWh** | measured, or the host's data |
| **I** | ≈ **50 gCO₂e/kWh** (example, low-carbon grid) | the grid of the region |
| **M** | 2 × 1 tCO₂e ÷ 48 months ≈ **42 kgCO₂e** | embodied carbon (hypothesis) ÷ lifespan |
| **R** | **1 million** API calls | the access logs |

$$
SCI \approx \frac{43 \times 50 + 42\,000}{10^6} \approx 0.044\ \text{gCO}_2\text{e per call}
$$

<style>
table { font-size: 0.75em; }
</style>

<!--
All values are illustrative hypotheses, to show the mechanics: do not quote them as Trailhead's real footprint. Note that M is far larger than E × I on a low-carbon grid: as for the devices, making the hardware weighs more than running it. Take the real embodied figure from the manufacturer's product carbon footprint if available. Each workshop lowers one term: fewer queries and less CPU lower E, fewer servers lower M, the region lowers I.
-->

---

# What we will do with all that

- **Workshop 01** — map the RGESN criteria that apply to **Trailhead**
- **Workshop 02** — measure its **baseline**, set its **budgets**
- **Workshops 03 to 06** — fix it, layer by layer, and **prove** it
- **Workshop 07** — fill the grid again, with **evidence**

<br />

> The grid of workshop 01 is the **backlog** of the three days.

---
layout: section
class: text-white bg-gradient-to-br from-emerald-600 to-teal-700
---

# Workshop 01 — The RGESN scope of Trailhead

workshops/01_rgesn_scope/

`workshops/01_rgesn_scope`

<!--
45 minutes. No code: run Trailhead, browse it, then go through the 9 families and mark each criterion applicable or not, with a one-line reason. Debrief: which families have the most applicable criteria, and which ones a developer can act on alone.
-->
