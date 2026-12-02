# Workshop 04 — Images, links and buttons — the solution

> The worked answer of `workshops/04_images_links/`. Compare **after** trying:
> diff the two folders to see every change.

```bash
diff -r workshops/04_images_links solutions/04_images_links
pnpm run verify --tp 04          # every line OK
```

## Where learners get stuck

- **`alt="Encore logo"`**: describes the picture, not the destination. A
  link's name says where it goes: *"Encore - home"*.
- **The `<button>` built without `type="button"`**: harmless here, but inside a
  `<form>` it submits. Make it a habit.
- **`aria-label` on *View details***: it hides the visible text from the name,
  and *"click View details"* no longer works with voice control (2.5.3). The
  `.sr-only` span keeps the visible words first.
- **`alt="Cancel"` on the cancel image *and* `aria-label` on the button**: the
  `aria-label` wins, the `alt` is dead text. With a named button, the image is
  decorative: `alt=""`.
- **The class lost on the new `<button>`**: the click handler finds the row with
  `.closest('.btn-cancel')`, and `data-id` tells which booking — both must stay.
- **`role="button" tabindex="0"` on the `<div>`**: Tab reaches it, Enter and
  Space still do nothing. The native element brings all three for free.

## Explaining the choices

- **`<a class="button" href="create.html">`**: it navigates, so a link; the
  class only keeps the look. Middle-click, *copy link*, history all work.
- **`aria-label` for *Cancel*, `.sr-only` for *View details***: an icon has no
  visible text to keep, so `aria-label` is the simplest; a visible label must
  stay the start of the accessible name.
- **The name in the button**: in a table, the row header gives context to a
  screen reader that reads cells — not to one listing buttons, nor to voice control.
- **"Read more about mobile tickets" visible**: helps everyone skimming, not just screen
  reader users. RGAA 6.1 accepted the context; this goes beyond.
