# Eco-design statement — Trailhead (draft)

> Draft of the technical part. Lines in *[brackets]* are for the organisation
> to fill. Figures are indicative, measured on the instructor's machine with
> the protocol below; they are an order of magnitude, not a certification.

## 1. The service

| | |
|---|---|
| Service | Trailhead — a catalogue of hiking trails: list and search, trail pages (photo, map, video, reviews), About page |
| Scope assessed | the web application (front-end, API, database), all pages; hosting assessed on what the team could document |
| Users | hikers preparing a walk, mostly on phones, partly on the trail on a poor network |
| Functional unit | **one trail consulted**: a hiker finds a trail and reads its page |
| Key journeys | 1. search a trail and open it · 2. read the About page · 3. post a review |
| Supported devices | Android phones of 5 years and more, mid-range; Safari 16+; 4G and slower — *[tested on a real device: not yet, see plan]* |
| Framework | RGESN 2024 (Arcep, Arcom, May 2024 version) |
| Assessment date | *[date]* |
| Person in charge | *[name, role, contact]* |

## 2. Results

| | |
|---|---|
| Criteria assessed | 37 |
| Not applicable | 7 |
| Compliant | 20 |
| Non-compliant | 10 |
| **Score** | **20 / 30 applicable ≈ 67 %** |

The grid, with the evidence of every line, is published with this statement:
`rgesn-grid.csv`.

Not applicable, and why: 4.13 (no notification), 5.5 and 5.6 (no audio
content), 5.7 (no document), 7.4 (no blockchain), 9.1 and 9.7 (no AI).

## 3. Measures

**Protocol** — production build; Chromium; cache disabled (first visit); pages
`/`, `/trails/1`, `/about`; 3 runs, median kept; EcoIndex method (DOM,
requests, size) with the scripted measure of the project; Slow 4G and a
360 px viewport for load times. Same protocol before and after.

| Page | Before | After |
|---|---|---|
| Home | ≈ 6–8 MB, ≈ 30 requests, grade ≈ E–F | ≈ 200–400 kB, ≈ 10–15 requests, grade ≈ A–B |
| Trail page | ≈ 4–6 MB, ≈ 40–60 requests, grade ≈ E–F | ≈ 150–300 kB, ≈ 10–15 requests, grade ≈ A–B |
| About | ≈ 2–3 MB, grade ≈ C–D | ≈ 100–200 kB, grade ≈ A–B |

Server side: list page from ≈ 2,000 SQL queries to ≤ 2; API responses
paginated and compressed; access logs purged after the retention period.

**Limits** — these figures describe the transfer and the rendering of a page
on one machine. They do not include the manufacturing of the users' devices,
the hosting, nor the traffic. No reduction of emissions is claimed from them.

## 4. Non-regression

- a budget per page (weight, requests, DOM, grade) checked on every build;
- an EcoIndex threshold in the CI on the key pages;
- static analysis with the creedengo rules, at zero;
- the RGESN criteria in the Definition of Done.

## 5. Plan for the non-compliant criteria

| Criterion | Action | Owner | Deadline |
|---|---|---|---|
| 2.1, 2.2 | Test the key journeys on a real 5-year-old phone, each release | dev | *[date]* |
| 3.7 | Switch preprod off outside working hours | ops | *[date]* |
| 8.6 | Document the region's carbon intensity; move if needed | ops | *[date]* |
| 8.1 | Obtain PUE and energy data from the host | ops + purchasing | *[date]* |
| 1.6 | Reduce the data logged per request | dev | *[date]* |
| 3.1 | Serve the About page as static HTML | dev | *[date]* |
| 5.3 | Lower the default video definition | dev + content | *[date]* |
| 7.1 | Decide on a server cache from a measure of its hit rate | dev | *[date]* |
| 3.2 | Size the infrastructure on the measured load | ops | *[date]* |

## 6. Strategy and governance

*[For the organisation: eco-design referent (1.3), review cadence (1.4),
supplier requirements (2.8). Not assessed by the technical
team.]*
