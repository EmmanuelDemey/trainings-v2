# trainings-v2

The material for the trainings: **slide decks** (Slidev) and **hands-on
workshops** (plain folders, one per exercise), plus the site that publishes them.

```
javascript/          the JavaScript training — a training-kit project, its own Netlify site
vuejs-advanced/      the Advanced Vue.js training — a training-kit project, its own Netlify site
angular/             the Angular training — a training-kit project, its own Netlify site
react/               the React training, 3 days — a training-kit project, its own Netlify site
zod/                 the Zod training, half a day — a training-kit project, its own Netlify site
typescript/          the TypeScript training, 2 days — a training-kit project, its own Netlify site
typescript-react/    TypeScript for React developers, 2 days — the same content with React snippets
typescript-common/   what the two TypeScript trainings share: the slides without code, the parity check
vitest/              the Vitest training, 1 day — a training-kit project, its own Netlify site
a11y/                the Digital Accessibility training — a training-kit project, its own Netlify site
greenit/             the Green IT training, 1 day — a training-kit project, its own Netlify site
elasticsearch/       the Elasticsearch training, 3 days — a training-kit project, its own Netlify site
elastic-security/    Elastic Security for SIEM, 3 days — same
elasticsearch-common/     what those two share: slide fragments, images, the CI's Elasticsearch
opensearch/          the OpenSearch training, 1 day — a training-kit project, its own Netlify site
tanstack-query-react/     React Query, 1 day — a training-kit project, its own Netlify site
tanstack-query-angular/   TanStack Query for Angular, 1 day — same
tanstack-query-vue/       TanStack Query for Vue, 1 day — same
tanstack-query-common/    what those three share: slide fragments, the fake API, the workshop specs
sentry-react/             Sentry for React, 1 day — a training-kit project, its own Netlify site
sentry-nestjs/            Sentry for NestJS, 1 day — same
sentry-common/            what those two share: slide fragments, the test kit of the workshop specs
training/            the other decks and workshops
  chapters/<training>/tp/     one folder per workshop — this is where learners work
  solutions/<training>/       the worked answers, published as a ZIP
site/                the workshops site of the other trainings (Astro + Starlight)
scripts/             the build that assembles it
```

`javascript/`, `vuejs-advanced/`, `angular/`, `react/`, `zod/`, `typescript/`, `typescript-react/`, `vitest/`, `a11y/`, `greenit/`, `elasticsearch/`, `elastic-security/`, `opensearch/`, the three `tanstack-query-*/` and the two `sentry-*/` trainings are
built by [training-kit](https://www.npmjs.com/package/@emmanueldemey/training-kit):
each folder is self-contained (its own `package.json`, lockfile and
`netlify.toml`), and its README says how to write, build and deploy it. The three
TanStack Query trainings also read `tanstack-query-common/`, written once for all
three — its [README](tanstack-query-common/README.md) says how; the two Elastic
trainings read `elasticsearch-common/` the same way ([README](elasticsearch-common/README.md)), and the two
Sentry trainings `sentry-common/` ([README](sentry-common/README.md)). Everything below
is about the other trainings.

## Build everything

```bash
pnpm install                    # once, at the root
pnpm run build                  # or: node scripts/build-all.mjs
pnpm run preview                # serves build/ as Netlify does
```

It produces a single deployable folder:

```
build/
  index.html          the workshops site
  <slug>/             its workshop pages
  slides/
    <slug>/           the Slidev deck
  downloads/                    all linked from the training's Resources page
    <slug>-slides.pdf           the deck, exported
    <slug>-workshops.pdf        the TPs, as one printable handbook
    <slug>-participants.zip     the two PDFs + the workshop folders, no solutions
  _redirects          SPA fallback, one rule per deck
```

The site is at the root, the decks under `/slides/<training>/`. Partial builds:
`--only site`, `--only slides`, and `--no-pdf` to skip the slow PDF export.

Both PDF exports — the deck via Slidev, and the workshop handbook via
[`training/scripts/workshops-pdf.mjs`](training/scripts/workshops-pdf.mjs) —
drive a real browser. On CI it downloads one; locally, point `SLIDEV_CHROME` at a
Chrome you already have:

```bash
SLIDEV_CHROME=~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome pnpm run build
```

Both are **non-fatal**: a deck that fails to export simply loses its PDF link on
the Resources page, and the participant kit ships without it.

## Adding a training to the site

One entry in [`scripts/trainings.mjs`](scripts/trainings.mjs). It is the only
list: the workshop pages, the deck build, the downloads, the sidebar and the
per-training menu all read from it. Three things are still written by hand:

- a card (and a hero action) on the home page,
  [`site/src/content/docs/index.mdx`](site/src/content/docs/index.mdx);
- `src/content/docs/<slug>/` in [`site/.gitignore`](site/.gitignore) — those pages
  are generated from the workshop READMEs on every build and must not be committed;
- a Lighthouse audit path in [`netlify.toml`](netlify.toml), if you want the new
  overview scored with the others.

Each training is its own space on the site: inside `/<slug>/` the menu shows
that training's workshops and nothing else, with one link back to the picker. That
narrowing lives in
[`site/src/starlightRouteData.js`](site/src/starlightRouteData.js).

**No training is published here any more**: Angular, the last one, moved to its
own training-kit project in `angular/`. `TRAININGS` is empty, and the other decks
under `training/` are still built one at a time with `pnpm run dev <deck>.md`.

`solutions` is optional: a training without it gets no solutions ZIP, the
Resources page drops the link on its own.

## Deploying

**The training-kit projects** — every top-level folder holding a
`training.config.mjs` — each get their own Netlify site, built and deployed from
GitHub Actions by [`deploy-trainings.yml`](.github/workflows/deploy-trainings.yml).
There is no list to maintain: [`scripts/trainings-to-deploy.mjs`](scripts/trainings-to-deploy.mjs)
finds the trainings a push touched (their folder, or a sibling folder their
`package.json` scripts reach with `../`, like `tanstack-query-common/`), and the
site — named `$NETLIFY_SITE_PREFIX<slug>` — is created on its first deploy. A new
training is online as soon as its folder is pushed to `main`; a pull request gets
preview deploys, linked from the run summary. Run the workflow by hand to
redeploy them all.

One-time setup, in the repository settings: the `NETLIFY_AUTH_TOKEN` secret (a
Netlify personal access token), the `NETLIFY_SITE_PREFIX` variable (site names
are global on Netlify) and, with several Netlify teams, `NETLIFY_TEAM`. These
sites must **not** be linked to the repository in the Netlify UI, or each push
would deploy twice.

**Dependency updates.** [`dependabot.yml`](.github/dependabot.yml) gives each
training its own npm block (its `package.json`, its workshops and solutions): a
pull request touches a single training, so the CI above checks that training
only. [`dependabot-auto-merge.yml`](.github/workflows/dependabot-auto-merge.yml)
squash-merges it once that run is green, then dispatches the production deploy
of what it changed (a merge made with the `GITHUB_TOKEN` triggers no push run).
A pull request someone pushed to is left to be merged by hand. A new training
needs its block: `pnpm test` fails until it has one.

**The other trainings** share one Netlify site, built by Netlify itself from
[`netlify.toml`](netlify.toml) at the repository root. It skips its deploy when a
commit only touches the training-kit projects. The rest of this section is
about that site.
`training/netlify.toml` is a leftover of an older setup and only applies if the
Netlify *base directory* is set to `training` — it must be left empty.

Two build plugins run on every deploy, both declared in the root
`package.json`:

- **`netlify-plugin-checklinks`** crawls the published site from `index.html`
  and fails the deploy on a broken internal link or a missing asset — a renamed
  workshop, a `/downloads/` file the build did not produce. Roughly 1500 checks
  in a few seconds. External links are not checked, and the hosts the Slidev
  decks pull their fonts from are skipped so a slow third party cannot fail a
  deploy.
- **`@netlify/plugin-lighthouse`** audits the home page on the live
  deploy and posts the scores to the deploy summary. It is
  report-only; `netlify.toml` shows how to turn it into a gate.

Two things are collected through **Netlify Forms**, and both need form detection
enabled for the project in the Netlify UI:

- a **theory quiz** at the top of every workshop page, answered on a correction
  page the form redirects to. Only JavaScript and Advanced Vue.js had questions
  ([`scripts/quizzes/`](scripts/quizzes/)), and training-kit does not publish
  quizzes: since their move, no page of this site carries one.
- an end-of-training **feedback form**, one per training.

Both are described in [`site/README.md`](site/README.md#the-theory-quiz). Mind
the free plan's cap on submissions.
