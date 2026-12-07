# TP 1 — Scope Trailhead with the RGESN: a sample

> The expected outcome of workshop 1: Trailhead's functional unit, its three key journeys, and 37 RGESN 2024 criteria mapped — applicable or not, with priority, difficulty and the workshop that deals with them.

Use this sample to check the **form** of your map: one criterion per line, a
reason for every decision. Your choices may differ and still be right, as long
as they are argued. Numbers, titles, priorities and difficulties are those of
the RGESN 2024 (May 2024 version): check the exact wording there, it changes
between versions.

## The functional unit

> **One trail consulted**: a hiker finds a trail and reads its page, enough to
> decide whether to walk it.

Candidates rejected:

- **a page view** — technical, and it rewards splitting a page in three; it
  says nothing of what the user gets;
- **a planned hike** — closer to the real need, but Trailhead cannot see it
  (the hike happens outside the app), so it cannot be counted.

"One trail consulted" can be counted (a trail page opened after a search or a
link), and every journey can be related to it.

## The key journeys

| # | Journey | Pages and calls | Weight in a month (assumption) |
|---|---|---|---|
| 1 | Search a trail and open it | home → typing in the search → trail page | **most of the traffic**: it *is* the functional unit |
| 2 | Read the About page | home → About → open two FAQ items | rare, but a static page client-rendered: a cheap win |
| 3 | Post a review | trail page → form → submit | rare, but done on the trail, on a poor network: the case where offline matters |

Missing journey worth adding: **"Near me"** (home → geolocation → list). It
uses the GPS, so it costs on the battery more than on the network; it is
covered by workshop 5.

## The map

P = priority, R = recommended, M = moderate. Difficulty: L = low, M = medium, H = high.

| # | Family | Criterion | Prio. | Diff. | Applicable | Why | First guess | Workshop |
|---|---|---|---|---|---|---|---|---|
| 1.2 | Strategy | Target users, needs and expectations defined | P | L | yes | hikers on phones, partly on the trail: it changes everything below | likely not met (not written down) | this one |
| 1.5 | Strategy | Impact reduction objectives set | P | H | yes | no target of weight or performance | not met | 02 (budget), 06 |
| 1.6 | Strategy | Responsible, limited data collection | R | M | yes | every request logged and kept forever | not met | 04 |
| 2.1 | Specifications | Supported hardware profiles listed | P | M | yes | no list of devices | not met | this one, 05 |
| 2.2 | Specifications | Usable on old devices | P | M | yes | a heavy SPA on a 5-year-old phone | don't know yet | 02, 05 |
| 2.3 | Specifications | Usable on low bandwidth or offline | R | M | yes | the network is poor on the trail | not met (nothing offline) | 05 |
| 2.5 | Specifications | Adapts to different display types | P | M | yes | phones first | likely met (responsive layout), to check | 02 |
| 2.10 | Specifications | Impact of third-party services considered | P | H | yes | map embed, video embed, Google Fonts | not met | 03 |
| 3.1 | Architecture | Architecture built to reduce its own impact | P | H | yes | SPA for static pages, whole catalogue sent to the client | not met | 03, 04 |
| 3.2 | Architecture | Resources scale with the load | R | H | yes | one VM on 24/7 whatever the traffic | not met | out of scope (discussed in 04) |
| 3.7 | Architecture | Dev, preprod and test environments optimised | M | M | yes | preprod never switched off | not met | 04 (going further) |
| 4.1 | UX/UI | No autoplay of animation, video, sound | P | L | yes | video embed with autoplay on every trail page | not met | 03 |
| 4.2 | UX/UI | No infinite scroll | P | M | yes | the list is long | likely met (pages), to check | 03 |
| 4.4 | UX/UI | User decides third-party activation | R | L | yes | map and video load without being asked | not met | 03 |
| 4.5 | UX/UI | Mostly native components | M | M | yes | FAQ accordion in JS | not met | 03 |
| 4.8 | UX/UI | Limited number of downloaded fonts | M | L | yes | 2 Google families, several weights | not met | 03 |
| 4.9 | UX/UI | Limited server requests during user input | M | L | yes | search box | don't know yet | 03, 04 |
| 4.13 | UX/UI | Limited notifications | P | M | **no** | Trailhead sends no notification | — | — |
| 5.1 | Content | Suitable image format | R | L | yes | photos in PNG | not met | 03 |
| 5.2 | Content | Suitable image compression | R | M | yes | uncompressed PNGs | not met | 03 |
| 5.3 | Content | Suitable video definition | P | L | yes | video embed | don't know yet (decided by the platform) | 03 |
| 5.5 | Content | Audio-only mode for videos | P | H | **no** | the trail videos show a landscape: the sound alone carries nothing | — | — |
| 5.6 | Content | Suitable audio compression | M | L | **no** | no audio content | — | — |
| 5.7 | Content | Suitable document format | M | M | **no** | no PDF or document to download | — | — |
| 6.1 | Front-end | Max weight and requests per screen | R | M | yes | no budget | not met | 02, 06 |
| 6.2 | Front-end | Client-side caching | R | M | yes | no Cache-Control, no service worker | not met | 04, 05 |
| 6.3 | Front-end | Compression of transferred resources | M | L | yes | no HTTP compression | not met | 04 |
| 6.4 | Front-end | Image size matches display | R | M | yes | 1600 px shown at ~300 px | not met | 03 |
| 6.5 | Front-end | No unused resources loaded | R | H | yes | moment with all locales, all of lodash, one bundle | not met | 03, 05 |
| 6.6 | Front-end | Sensors used only as needed | M | M | yes | `watchPosition` with high accuracy for "Near me" | not met | 05 |
| 7.1 | Back-end | Server cache for most-used data | R | M | yes | regions, trail pages: read far more than written | not met | 04 |
| 7.2 | Back-end | Retention periods, then delete | R | M | yes | access logs never purged | not met | 04 |
| 7.4 | Back-end | Low-resource consensus (blockchain) | P | H | **no** | no blockchain | — | — |
| 8.1 | Hosting | Host with a footprint-reduction approach | P | M | yes | large provider, not chosen on it | don't know yet | out of scope (04, going further) |
| 8.6 | Hosting | Low-carbon location | R | M | yes | region chosen by default | don't know yet | 04 (going further) |
| 9.1 | Algorithms | Need for a training phase questioned | P | L | **no** | no AI | — | — |
| 9.7 | Algorithms | Resource-optimised inference | P | L | **no** | no AI — becomes applicable the day someone adds a "smart search" | — | — |

37 lines: **30 applicable**, **7 not applicable**.

Kept out of the map on purpose (*not applicable* or not a developer's job for
this service): 1.7–1.10 (encryption, open source, interoperability, hardware
APIs), 2.7–2.9, 3.3–3.6 (updates of installed software: Trailhead is a web
app), 4.10–4.12, 4.14, 4.15, 5.4, 5.8, 6.7, 7.3, 8.2–8.5, 8.7–8.10, 9.2–9.6. Look at them
once with the team: "not my job" is not "not applicable".

## By family

- **Strategy and Specifications** — not met because **not written**: no
  users, no devices, no target. A product decision, no code, and it makes all
  the rest measurable. Start there (this workshop and the budget of workshop 2).
- **UX/UI, Content, Front-end** — the most *not met*, the most visible, and
  many are **low difficulty**: autoplay, fonts, images, third parties on demand.
- **Back-end** — invisible in the page, but paid on every request: full
  catalogue, N+1, no cache, logs kept forever.
- **Hosting and Algorithms** — few levers for the team on Trailhead; argue the
  *not applicable* and move on.

## First fixes: priority + low difficulty

| # | Criterion | Why first |
|---|---|---|
| 4.1 | No autoplay | one attribute, on the page every user opens |
| 1.2 | Users and needs defined | one page of text; decides 2.1–2.5 |
| 4.4 | Third parties on demand | a facade for the map and the video: two components |
| 5.3 | Video definition | comes for free with 4.1 and 4.4: nothing loads until asked |

Then the *recommended* + *low/medium* of Content and Front-end (5.1, 5.2, 6.3,
6.4): the bulk of the weight, a few hours of work.
