# Workshop 10 — A dialog and tabs — the solution

> The worked answer of `workshops/10_components/`. Compare **after** trying:
> diff the two folders to see every change.

```bash
diff -r workshops/10_components solutions/10_components
pnpm run verify --tp 10          # every line OK
```

## Where learners get stuck

- **`dialog.show()` or the `open` attribute** instead of `showModal()`: it
  shows, but it is not modal — no `inert`, no Escape, no backdrop. `verify`
  reports *"it is modal"* and *"Tab never reaches the page behind"*.
- **The focus given back in the Close button's handler only**: Escape bypasses
  it. The `close` event covers every way out.
- **`aria-labelledby` kept on the `<h2>` for the tab panels**: the panel is
  then named *"Bookings"* by luck, but *"Statistics"* too — fine for `verify`,
  wrong for the pattern. Point it at the tab.
- **`preventDefault()` on every key** in the tablist: Tab stops working and the
  user is trapped (2.1.2). Only the four keys handled.
- **`tabindex` set only on the new tab**: two tabs end up with `0`, and Tab
  stops twice. `select()` sets all of them.
- **A `keydown` on each tab**, with the index captured at creation: works, but
  the tablist listener reading `document.activeElement` is simpler and survives
  a change in the list of tabs.

## Explaining the choices

- **Native `<dialog>` + `showModal()`**: focus in, Escape, `inert` page behind,
  backdrop and the dialog role, for one method call. Writing the same contract by
  hand takes about 40 lines and is easy to get subtly wrong.
- **`<form method="dialog">`**: the Close button needs no script, and still
  fires `close`.
- **The opener passed in, not read from `document.activeElement`**: a click on a
  button does not focus it in Safari; the click handler knows which button it was.
- **Automatic activation**: both panels are already in the DOM, switching is
  instant — APG recommends it then. Manual activation is for panels that are
  slow to show.
- **`tabindex="0"` on the Statistics panel only**: it holds no focusable
  element; the Bookings panel starts with the search field, which is enough.
- **`aria-label="Views"` on the tablist**: a screen reader announces the group
  when entering it.
