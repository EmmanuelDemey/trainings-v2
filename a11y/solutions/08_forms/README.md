# Workshop 08 — The "Book a ticket" form — the solution

> The worked answer of `workshops/08_forms/`. Compare **after** trying: diff the
> two folders to see every change.

```bash
diff -r workshops/08_forms solutions/08_forms
pnpm run verify --tp 08          # every line OK
```

## Where learners get stuck

- **`for` pointing at the `name`, not the `id`**: `for="lastName"` ties nothing.
  Clicking the label is the quickest test: the field must take the focus.
- **`autocomplete="name"` on *Last name***: `name` is the full name, in one
  field; split fields need `family-name` and `given-name`. The browser then
  fills each one with the right half — check it with a saved address.
  `autocomplete="email"` on *Email*.
- **`novalidate` forgotten**: the browser bubble shows first and the submit
  handler never runs; `verify` then fails on `aria-invalid`.
- **The summary built once and only toggled**: an alert region already in the
  page, its content swapped, is not always re-read. Removing it and inserting a
  new one on each submit is the reliable way.
- **Old messages piling up**, or **`aria-describedby` left on a fixed field**:
  `setFieldError` removes the previous `#…-error` first, and clears both
  attributes when the field is valid.
- **The alert cut short by the focus move**: NVDA and VoiceOver may read the
  focused field over the summary. Expected: the field's message is still read
  through `aria-describedby`, and the summary is one Shift+Tab away.

## Explaining the choices

- **`required` and a visible `*` hidden with `aria-hidden`**: the screen reader
  already says *"required"*; *"star"* would be noise. The sentence above the
  form explains the `*` to sighted users (RGAA 11.10).
- **`autocomplete` on *Your details***: these are the user's own data — the
  one who books is the one who types — so 1.3.5 applies. The tokens let the
  browser fill them in, and let assistive tools recognise each field.
- **`(optional)` in `.sr-only` on *Email***: it is the only field of *Your
  details* a user may wonder about; the hint says what happens without it, and
  the visible label stays short.
- **Messages in words that say what to do** (*"Enter your last name"*), not
  *"Invalid"* — 3.3.3.
- **A 2px border on `[aria-invalid="true"]`**: the style follows the state the
  screen reader hears, so the two cannot disagree; the thickness is a second cue
  besides the colour (1.4.1).
- **`role="status"` on the success, `role="alert"` on the summary**: the success
  can wait for the screen reader to finish; the errors block the user and
  interrupt. The status is in the HTML from the start, so it is a live region
  before its text changes.
- **Same success twice is silent**: writing the same text into a status region
  does not trigger a new announcement. That is why the script empties it on a
  failed submit.
