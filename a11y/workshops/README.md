# Accessibility workshops — Encore

For the whole training you will work on **Encore**, a small ticketing app for
your concert, play and film bookings: a page that lists your tickets
(`index.html`, "My tickets") and a page that books one (`create.html`, "Book a
ticket"). You will start with a page that looks fine
and fails most of its keyboard and screen reader users, and make it accessible
one chapter at a time.

Everything is **plain HTML, CSS and JavaScript**: no framework, no
`npm install`, no build step. What you learn here applies to any framework
afterwards; chapter 13 shows how.

## The workshops

**Each folder is self-contained.** It holds the full app (`index.html`,
`create.html`, `style.css`, `script.js`) as it stands at the end of the
previous workshop, so you can start any workshop even if you skipped or broke
the one before. The places to work on are marked with `TODO workshop N`
comments.

| # | Folder | Chapter | Duration |
|---|--------|---------|----------|
| 1 | `01_screen_reader` | 1 - Users and assistive technologies | 40 min |
| 2 | `02_rgaa_audit` | 2 - WCAG, RGAA and the law | 40 min |
| 3 | `03_structure` | 3 - Page structure | 30 min |
| 4 | `04_images_links` | 4 - Images, links and buttons | 30 min |
| 5 | `05_tables` | 5 - Data tables | 20 min |
| 6 | `06_design` | 6 - Colours, contrast and CSS | 35 min |
| 7 | `07_keyboard_focus` | 7 - Keyboard and focus | 30 min |
| 8 | `08_forms` | 8 - Forms | 50 min |
| 9 | `09_aria` | 9 - ARIA | 30 min |
| 10 | `10_components` | 10 - Rich components | 50 min |
| 12 | `12_automated_audit` | 12 - Testing tools | 35 min |

**Workshop N goes with chapter N.** Chapters 0 (Introduction), 11 (Multimedia,
motion and time limits) and 13 (SPAs, frameworks and conclusion) have no
workshop. Workshops 1 and 2 have no code: you install a screen reader, then
audit the app against a selection of RGAA criteria.

**Each starter has bugs you can see** — or hear: it is the solution of the
previous workshop, plus what this one fixes still broken. Its README lists
them under *The bugs you are about to fix*. Workshop 12 is the exception: its
regressions are not listed, you find them with the tools.

## Before the training: check your laptop

Run this about a week before day 1, from the `workshops/` folder (it needs
nothing but Node.js):

```bash
node check-env.mjs              # Node, pnpm, browser, screen reader, axe DevTools
node check-env.mjs --offline    # skip the network checks
node check-env.mjs --help
```

Every line is `✔` (ok), `!` (warning, usable) or `✘` (blocker). If there is a
blocker, send the whole output to your trainer.

## How to run a workshop

The pages are best served over a real `http://` origin. From inside the
workshop folder, pick whichever you have:

```bash
cd workshops/03_structure

# Node.js (recommended)
npx serve .

# Python
python -m http.server 3000

# PHP
php -S localhost:3000
```

Then open the printed address (http://localhost:3000 with Python or PHP) in
your browser.

## Knowing when you are done

**By hand, first.** Unplug the mouse — or just stop touching it — and go
through the page with **Tab**, **Shift+Tab**, **Enter**, **Space** and the
arrows. Then do it again with your screen reader on (workshop 1). That is how
your users meet the page, and no tool replaces it.

**From the terminal**, for workshops 3 to 12. A script drives each workshop folder
in a real Chromium, the way a keyboard or screen reader user would: it finds
elements by their **role and accessible name**, never by a CSS class. It
presses Tab, submits the form empty, opens the dialog, measures contrasts, and,
in workshop 12, runs **axe-core**, the engine behind Lighthouse and axe DevTools. From the
training folder (the one that contains `workshops/`):

```bash
pnpm install
pnpm exec playwright install chromium        # once

pnpm run verify --dir workshops --tp 05      # one workshop
pnpm run verify --dir workshops              # all of them
```

Each line is a criterion: `OK`, or `KO -> what was found instead`. On a starter,
most lines are `KO`, and that is the to-do list. Each workshop also replays the
checks of the workshops before it, so you know you did not break what was done
earlier.

## Solutions

Every workshop has a worked answer in `solutions/<folder>/`. `pnpm run verify`
with no `--dir` runs the checks on the solutions, and every one of them passes.
Do not open a solution before you have tried the workshop yourself.
