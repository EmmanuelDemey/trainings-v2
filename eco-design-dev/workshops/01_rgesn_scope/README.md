# TP 1 — Scope Trailhead with the RGESN

> Run Trailhead, choose its functional unit and its key journeys, and map the RGESN 2024 criteria that apply to it, with their priority and difficulty.

**Duration**: 45 min · **Chapter**: 1 — Stakes and the RGESN

## Goal

Chapter 1 — Before measuring or fixing anything, decide **what** you assess and
**against what**. The RGESN 2024 has 78 criteria in 9 families: not all of them
apply to Trailhead, and not all of them are a developer's job. This workshop
produces the map you will use for the three days: the criteria in scope, the
**functional unit** every measure will be divided by, and the **key journeys**
you will measure in workshop 2 and re-measure in workshop 7.

There is no code in this workshop, and nothing to run `verify` on.

## Setup

Run Trailhead, in its baseline state (the starter of workshop 3):

```bash
cd workshops/03_frontend
npm ci
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). Walk through it for five
minutes: the list and the search, a trail page (photo, map, video, reviews),
the About page and its FAQ, the review form.

Open the **RGESN 2024** in a tab:
[ecoresponsable.numerique.gouv.fr](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/).
Each criterion has an objective, an implementation, a means of testing, a
**priority** (*priority*, *recommended*, *moderate*) and a **difficulty**
(*low*, *medium*, *high*).

What you cannot see in the app — its "specifications":

- **Users**: hikers preparing a walk, on their phone, often the evening before
  and sometimes on the trail itself, where the network is poor.
- **Devices**: none listed; tested on a recent laptop and a recent phone.
- **Hosting**: one VM at a large cloud provider, region chosen by default, on
  24/7; a preprod that is never switched off.
- **Data**: ~2,000 trails, ~40,000 reviews, every request logged and kept
  forever.
- **Third parties**: OpenStreetMap embed, a video platform embed, Google Fonts.
- **AI**: none.
- **Objectives**: no target of weight or of performance, no measure in the CI.

## Steps

1. **Functional unit** — write one sentence: the unit of service that every
   impact will be divided by. It must be something a user *gets*, not a
   technical count. Compare at least two candidates (a page view? a trail
   consulted? a planned hike?) and keep one.
2. **Key journeys** — list the journeys that deliver that unit. Use these
   three, and say if one is missing:
   1. search a trail and open it;
   2. read the About page;
   3. post a review.

   For each: the pages it goes through, and roughly how often it happens
   (which journey weighs most in a month?).
3. **Map the criteria** — go through the 9 families and keep **~25 criteria**.
   Spend most of your time on the families a developer acts on:
   **Architecture**, **UX/UI**, **Content**, **Front-end**, **Back-end**,
   **Hosting**, **Algorithms**. Keep a few of **Strategy** and
   **Specifications**: they decide what the others are measured against.
4. **Applicable or not** — for each criterion: *applicable* or *not
   applicable*, with a one-line justification. A *not applicable* must be
   argued from the service (no AI, no audio…), never from "we don't have time".
5. **First guess** — for each applicable criterion, your first guess of its
   status after five minutes in the app: *likely met*, *likely not met*,
   *don't know yet* (you will check with measures in workshop 2).
6. **Order** — sort the applicable criteria by priority, then by difficulty.
   Circle the *priority* + *low difficulty* ones: they are the first fixes.

## Deliverable

A short scope note:

- the **functional unit**, and why;
- the **key journeys**, their pages and their weight in a month;
- the **map**:

| # | Family | Criterion | Priority | Difficulty | Applicable | Why | First guess | Workshop |
|---|---|---|---|---|---|---|---|---|
| 4.1 | UX/UI | No autoplay of video, sound, animation | priority | low | yes | a video embed on each trail page | likely not met | 03 |

The last column is the workshop of the training that will deal with it
(03 front-end, 04 back-end, 05 mobile, 06 CI) — or *out of scope* if no
workshop does.

## Checking your work

Nothing automated. You are done when:

- the functional unit is a service delivered to a user, not a page or a request;
- the 7 developer families each have at least two criteria;
- every *not applicable* has a reason taken from the service;
- you have a short list of *priority* + *low difficulty* criteria.

Compare with the sample in `solutions/01_rgesn_scope/`.

## Going further

- Write the same functional unit in the vocabulary of the **SCI**
  (ISO/IEC 21031:2024): what is your *R*? What would you count in *E* and *M*?
- Open the **evaluation sheet** of the RGESN (`.ods` / `.xlsx`, on the same
  site) and fill it with your map: it is the starting point of workshop 7.
- Read the same criteria in the **GR491** of the INR: what does it add for a
  developer?

## Useful links

- [RGESN 2024](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
- [SCI — Green Software Foundation](https://sci.greensoftware.foundation/)
- [GR491 — INR](https://gr491.isit-europe.org/)
