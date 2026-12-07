---
layout: cover
background: https://cover.sli.dev
---

# 08 - Conclusion

<!--
Last 45 minutes: 10 min recap, 20 min retro, 15 min final questionnaire.
-->

---

# What to remember

<div style="display: flex; gap: 2em;">
<div>

### The principles

- Digital is **material**: making the devices weighs the most
- **Code drives obsolescence**: design for **old devices** and **poor networks**
- The first lever is the **need**: the greenest feature is the one not built
- **Sobriety** before efficiency — beware the rebound effect
- **Measure** what you can, **estimate** the rest, **say** which is which

</div>
<div>

### In the code

- **Front**: images, fonts, no library for what the platform does, facades, no polling
- **Back**: pagination, no N+1, indexes, compression, cache, retention
- **Mobile**: offline, batch, location once, background work grouped
- **CI**: creedengo, budgets, journeys measured, a Definition of Done
- **Compliance**: the RGESN grid, with **evidence**, and a **plan**

</div>
</div>

---

# Seven habits for Monday

1. Open the **Network** panel with the cache disabled, on a **throttled** profile
2. **Count** the SQL queries of a request in a **test**
3. Ask "**does the platform do it?**" before `npm install`
4. Give every list endpoint a **default** and a **maximum**
5. Add a **retention** to every table that grows
6. Put **one budget** in the CI — then tighten it
7. Quote every figure with its **tool**, **scope** and **date**

<!--
Ask each participant to pick one habit for their next week of work, and say it aloud during the retro.
-->

---

# References

<div style="display: flex; gap: 2em; font-size: 0.85em;">
<div>

### Frameworks

- [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/) — the official framework, its evaluation sheet
- [115 good practices](https://github.com/cnumr/best-practices) — the CNumR repository
- [SCI](https://sci.greensoftware.foundation/) — Green Software Foundation, ISO/IEC 21031:2024
- [Green Software Foundation](https://greensoftware.foundation/) — patterns, Carbon Aware SDK
- [ADEME–Arcep](https://www.arcep.fr/la-regulation/grands-dossiers-thematiques-transverses/lempreinte-environnementale-du-numerique.html) — the footprint of digital in France
- [ADEME](https://www.ademe.fr/) — studies, guides, the Base Empreinte

</div>
<div>

### Tools

- [EcoIndex](https://www.ecoindex.fr/) and [GreenIT-Analysis](https://github.com/cnumr/GreenIT-Analysis)
- [ecoindex-cli](https://github.com/cnumr/ecoindex_python_fullstack) — EcoIndex from the terminal
- [GreenFrame](https://github.com/marmelab/greenframe-cli) — Marmelab
- [creedengo](https://github.com/green-code-initiative) — Green Code Initiative: SonarQube plugins, [@creedengo/eslint-plugin](https://www.npmjs.com/package/@creedengo/eslint-plugin)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
- [Electricity Maps](https://app.electricitymaps.com/) — carbon intensity of the grids

</div>
</div>

<!--
Check the links before the session: repositories move (ecoCode became creedengo, the ecoindex CLI repository changed several times).
-->

---

# Going further

- **Accessibility**: a light, simple, accessible service works on an old
  phone, on a poor network, for more people
- **Frugal AI**: the **AFNOR Spec 2314**, and the Algorithms family of the RGESN
- **Server-side measures**: Scaphandre, Kepler (Kubernetes), PowerJoular
- **Organisation**: the **GR491** of the INR, the Green IT training of this
  catalogue
- **Contribute**: the creedengo rules and the 115 practices are open source

---

# End-of-training retro

**20 minutes.** One round, everyone speaks.

<div style="display: flex; gap: 2em; font-size: 0.95em;">
<div>

### 1. What I take away

- The one thing that **clicked** — the share of manufacturing? the N+1? the budget?
- The **habit** I start on Monday

</div>
<div>

### 2. What is still fuzzy

- A notion to **revisit**
- A workshop step I could not finish

</div>
<div>

### 3. What we adjust

- Pace, depth, theory vs. code
- More time on a specific layer: front, back, mobile, CI?

</div>
</div>

<br />

> **ROTI** (Return On Time Invested) — everyone raises 1 to 5 fingers.
> Anything below 3 gets a "what would have made it a 4?" follow-up.

---

# End-of-training evaluation

**15 minutes, on your own.** The final questionnaire mirrors the
self-assessment you filled in **before** the session.

<div style="display: flex; gap: 2em; font-size: 0.95em;">
<div>

### It covers

- The impacts of digital, and how code drives them
- The RGESN and the SCI
- Measuring: devtools, EcoIndex, GreenFrame, and their limits
- Front-end, back-end and mobile practices
- Industrialising, and assessing compliance

</div>
<div>

### Afterwards

- Keep the **workshops and their solutions**: every step is in the `README`
- Your **RGESN grid** and **plan** of workshop 07
- The **Definition of Done** of workshop 06, for your team
- Questions in the coming weeks: ask your trainer

</div>
</div>

---
layout: statement
---

The greenest code
is the one that lets **old devices** keep running.

<!--
Thank everyone, remind them where the materials live, and close.
-->
