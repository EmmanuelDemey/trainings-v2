# Workshop 03 — Page structure — the solution

> The worked answer of `workshops/03_structure/`. Compare **after** trying: diff
> the two folders to see every change.

```bash
diff -r workshops/03_structure solutions/03_structure
pnpm run verify --tp 03          # every line OK
```

## Where learners get stuck

- **`aria-current="page"` on *My tickets* in both pages**: copied from `index.html`.
  In `create.html` it goes on *Book a ticket*. `verify` names the page and the link.
- **`class="active"` kept beside `aria-current`**: harmless, but two sources of
  truth. The CSS already styles `[aria-current="page"]`.
- **`<nav aria-label="Main navigation menu">`**: heard as *"Main navigation menu
  navigation"*. The role is announced already.
- **`id="main"` dropped** when `<div class="content">` becomes `<main>`: nothing
  fails today, workshop 07's skip link breaks.
- **`<h4>Statistics</h4>` turned into `<h3>`** because it "is smaller": the level
  follows the outline, not the size — *Bookings* and *Statistics* are siblings.
- **The `<header>` put inside `<main>`**: it is no longer a banner landmark.

## Explaining the choices

- **`My tickets - Encore`**: the specific part first; a user with ten tabs
  open hears the page before the site.
- **`aria-label="Main menu"`** on the `<nav>`: one navigation needs no name, but
  a breadcrumb or a footer menu will come; naming now costs nothing.
- **A `<ul>`**: *"list, 2 items"* tells the size of the menu before entering it.
- **`<section aria-labelledby>`**: two named regions match the two parts of the
  page, the same name as their heading — no extra text to maintain.
- **The details title as `<h2>`**: the box sits outside `<main>`, and becomes a
  `<dialog>` in workshop 10, which takes its name from this heading.
