# trainings-v2

The material for the trainings: **slide decks** (Slidev) and **hands-on
workshops** (plain folders, one per exercise), each training published on its own site.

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
eco-design-dev/      Eco-design for developers (RGESN), 3 days — a training-kit project, its own Netlify site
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
training/            the older decks, not published: run one by hand
scripts/             the checks the CI runs on the trainings, and which trainings to deploy
```

`javascript/`, `vuejs-advanced/`, `angular/`, `react/`, `zod/`, `typescript/`, `typescript-react/`, `vitest/`, `a11y/`, `greenit/`, `eco-design-dev/`, `elasticsearch/`, `elastic-security/`, `opensearch/`, the three `tanstack-query-*/` and the two `sentry-*/` trainings are
built by [training-kit](https://www.npmjs.com/package/@emmanueldemey/training-kit):
each folder is self-contained (its own `package.json`, lockfile and
`netlify.toml`), and its README says how to write, build and deploy it. The three
TanStack Query trainings also read `tanstack-query-common/`, written once for all
three — its [README](tanstack-query-common/README.md) says how; the two Elastic
trainings read `elasticsearch-common/` the same way ([README](elasticsearch-common/README.md)), and the two
Sentry trainings `sentry-common/` ([README](sentry-common/README.md)).

The decks left in `training/` (Vue.js, Node.js, Git, Green IT…) are not
published anywhere: run one with `pnpm run dev <deck>.md` from that folder.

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

The scripts of `scripts/` have their tests: `pnpm test` at the root.
