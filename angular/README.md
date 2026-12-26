# Angular

The material of the **Angular** training (Angular 22): a slide deck, hands-on
workshops, and the site that publishes them — built by
[training-kit](https://www.npmjs.com/package/@emmanueldemey/training-kit).

```
slides/            one Markdown file per chapter (Slidev), in French
workshops/         one folder per workshop: its README.md
training.config.mjs
```

## Write

```bash
pnpm install
pnpm run list       # what the numbering picks up, and what it leaves out
pnpm run dev        # the deck and the site, live — http://localhost:3030 and :4321
pnpm run slides     # the deck alone, with Slidev's keyboard shortcuts
pnpm run site       # the workshops site alone
pnpm run check      # what would break, without building
```

**The number at the start of a name is its place.** `slides/03_….md` is
chapter 3, `workshops/03_…/` is workshop 3; `10_…` comes after `9_…`. A
name that starts with `_` is turned off — kept on disk, left out of the deck, the
site, the PDFs and the ZIPs. There is no list to maintain anywhere else.

The chapters and the workshops are **not** numbered alike: the twelve chapters
(introduction, templates, signals, components, directives, forms, services, RxJS,
HTTP, router, tests, tooling) are covered by six workshops that build **one**
application, from `ng new` to a shared state service — see
[`workshops/README.md`](workshops/README.md). Signals, forms, directives,
tests and tooling have no workshop of their own.

There are **no solutions** (`solutions: false` in
[`training.config.mjs`](training.config.mjs)): the first workshop *is* creating
the project with the CLI, and each one continues the previous one, so there is no
starter nor solution to hand out per exercise.

## Build

```bash
pnpm run build          # everything, into build/
pnpm run build:fast     # without the PDF exports (the slow part)
pnpm dlx serve build    # serve it as Netlify will
```

The downloads are `angular-slides.pdf`, `angular-workshops.pdf` and
`angular-participants.zip`, plus a starter ZIP per workshop under
`downloads/tp/`.

The PDF exports print with Chromium. To use one already on the machine instead
of downloading Playwright's, set `TRAINING_KIT_CHROME` to its path.

## Deploy

A Netlify site of its own, built and deployed by
[`deploy-trainings.yml`](../.github/workflows/deploy-trainings.yml): every push to
`main` that touches this folder deploys it, and a pull request gets
a preview. Nothing to set up in the Netlify UI — the site is created on its first
deploy. [`netlify.toml`](netlify.toml) only carries the headers.
