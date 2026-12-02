# Workshop 08 — The "Book a ticket" form

> Workshop 07's app, with a form made of placeholders and `<div>`s, and errors
> shown by a red border only. Make every field labelled, every group named,
> every error heard, and the success announced.

**Duration**: 50 min · **Chapter**: 08 — Forms

## Goal

Chapter 08 — A form is where a user who cannot see it, or cannot use a mouse,
gives up. In this workshop you make sure that:

- **every field has a visible `<label>`**, tied by `for`/`id` — WCAG 1.3.1, 3.3.2 Labels or Instructions (A), 4.1.2; RGAA 11.1, 11.2
- **related fields are grouped** with `<fieldset>`/`<legend>` — WCAG 1.3.1; RGAA 11.5, 11.6
- **required fields are marked**, in the code (`required`) and on screen — WCAG 3.3.2; RGAA 11.10
- **the user's own data has an `autocomplete` token** — WCAG 1.3.5 Identify Input Purpose (AA); RGAA 11.13
- **errors are identified and described**, in words, tied to their field — WCAG 3.3.1 Error Identification (A), 3.3.3 Error Suggestion (AA), 1.4.1 Use of Color (A); RGAA 11.10, 11.11
- **the success is announced** without moving the focus — WCAG 4.1.3 Status Messages (AA)

## Setup

```bash
cd workshops/08_forms
npx serve .
```

Open `create.html`. The places to work on are marked `TODO workshop 8` in
`create.html`, `index.html`, `script.js` and `style.css`.

**The bugs you are about to fix**, all visible (or audible) as shipped:

- With a screen reader, Tab into the form: *"edit text, edit text…"*. The
  placeholders vanish as soon as you type, and many screen readers skip them.
- *Standard* and *Reduced* are bare text next to the radios: clicking the word does
  nothing, and the screen reader says *"radio button, 1 of 2"* — of what?
- *Required* only shows as a `*` in a placeholder.
- Submit the empty form: two borders turn red. That is all. A screen reader
  user hears nothing; a colour-blind user may see nothing.
- Fill it in and submit: the success message appears, silently.
- On `index.html`, the search field has a placeholder, no label.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Labels, fieldsets, `required`, input types | `create.html`, `index.html` | Every field is announced by its name and group |
| 2 | `autocomplete` on your details, a hint for the email | `create.html` | The browser fills in your name and email, the hint is read |
| 3 | Errors on each field: `aria-invalid` + message | `script.js`, `style.css` | An empty field is announced *invalid*, with its message |
| 4 | An error summary, and the focus | `script.js` | Submit reads the summary, the focus lands on the first error |
| 5 | Announce the success | `create.html` | *"Thank you Ada Lovelace…"* is spoken |

## Steps

### 1. Labels and groups — `create.html`, `index.html`

1. Replace each placeholder by a `<label for="…">` pointing at the field's
   **`id`** (not its `name`). Keep the `id`s already there: the script uses them.
2. Turn each `<div class="group">` + `<div class="group-title">` into a
   `<fieldset>` + `<legend>`: *Event*, *Ticket type*, *Your details*. The
   *Number of tickets* is a number: `type="number"`.
3. Each radio gets its own label: `<input type="radio" id="type-standard" …><label for="type-standard">Standard</label>`.
4. Add `required` to *Last name* and *First name*, and show it: a `*` in the
   label, hidden from screen readers (they already hear *"required"*), and a
   sentence above the form that explains it:

   ```html
   <p>Fields marked with <span aria-hidden="true">*</span> are required.</p>
   …
   <label for="last-name">Last name <span aria-hidden="true">*</span></label>
   <input type="text" id="last-name" name="lastName" required />
   ```

5. Add `novalidate` on the `<form>`: the script validates, with messages you
   control. Without it the browser's bubble shows first and your code never runs.
6. On `index.html`, give the search a visible `<label for="search">Search by
   event</label>`, and `type="search"`.

**Check it**: click each label: its field takes the focus. With a screen reader,
Tab into *Standard*: *"Ticket type, grouping, Standard, radio button, 1 of 2"*.

→ **Done when** no field relies on a placeholder.

### 2. `autocomplete`, the right way — `create.html`

WCAG 1.3.5 asks for an `autocomplete` token on fields that collect **the
user's own information**. Everything in *Your details* is: the person who books
is the one who types. The token tells the browser (and assistive tools) what
the field is for, so it can fill it in — fewer keystrokes, fewer typos, and a
lot less effort for a user with motor or cognitive difficulties.

1. *Last name*: `autocomplete="family-name"`; *First name*:
   `autocomplete="given-name"`. Not `"name"`: that token is the full name, in
   one field.
2. *Email*: `type="email"`, `autocomplete="email"`, a label.
3. Turn its hint into a `<p id="email-hint">` and tie it to the field with
   `aria-describedby="email-hint"`.

**Check it**: Tab to *Email*: the screen reader reads its label, then, after a
pause, *"We send your tickets to this address…"* The browser offers your name
and your email.

→ **Done when** the three fields of *Your details* have their token and the hint is
read with the field.

### 3. Errors on each field — `script.js`, `style.css`

For each required field left empty:

1. Insert a message right after the field, with an id: `<p class="error-message"
   id="last-name-error">Enter your last name</p>`.
2. On the field: `aria-invalid="true"` and `aria-describedby="last-name-error"`.
3. When the field is fixed, on the next submit: remove the message,
   `aria-invalid` and `aria-describedby`. Remove the old message **before**
   adding a new one, or they pile up.
4. In `style.css`, replace the `.invalid` rule: an error must not rely on
   colour alone. Style `input[aria-invalid="true"]` with a **thicker** border
   (2px or more) in `var(--color-error)` — the message does the rest.

Build the elements with `createElement`/`textContent` (the `el()` helper at the
top of `script.js` does it for you), never `innerHTML`.

**Check it**: submit empty, Tab back to *Last name*: *"Last name, required,
invalid entry, Enter your last name"*.

### 4. A summary, and the focus — `script.js`

1. On a failed submit, insert at the top of the form a summary with
   `role="alert"`: a heading (*"The form has 2 errors"*) and one link per error,
   `href="#last-name"`. Remove the previous summary first, and insert a new one
   each time: an alert region is announced when it is **added**.
2. Move the focus to the first field in error.
3. When everything is valid, remove the summary.

**Check it**: submit empty: the summary is read, the focus is on *Last name*.
Fill in *Last name* only, submit: the summary lists one error. Click a link of
the summary: the field takes the focus.

→ **Done when** each submit tells you how many errors, which ones, and puts
you where to act.

### 5. Announce the success — `create.html`

The `<p id="form-status">` already gets the success text. Give it `role="status"`:
a polite live region, read when its text changes, without moving the focus. It
must be in the page **from the start**, empty.

**Check it**: fill *Lovelace* / *Ada*, submit. The screen reader says *"Thank
you Ada Lovelace, your tickets are booked."*

### 6. *(Bonus)* Errors as you leave a field

Validate a required field on `blur`, only once it has been touched. Do not
announce on every keystroke.

## Checking your work

```bash
pnpm run verify --dir workshops --tp 08
```

On top of the checks of workshops 03 to 07, it checks:

- `index.html`: **the search field has a visible label "Search by event"**
- **"Last name" and "First name" are labelled fields**, **they are required**,
  and **they declare their purpose: `autocomplete` `family-name` and `given-name`**
- **a labelled "Event" select**, and **a labelled "Number of tickets" field, `type="number"`**
- **a fieldset "Event"**, **a fieldset "Ticket type" with 2 labelled radios**, **a fieldset "Your details"**
- **a labelled "Email" field, `type="email"`**, with **`autocomplete="email"`**,
  and **its hint tied with `aria-describedby`**
- after an empty submit: **the page is not left**, **both fields are
  `aria-invalid="true"`**, **the error message of "Last name" is tied to it**,
  **an error summary, `role="alert"`**, that **links to each field in error**,
  **the focus is on the first field in error**, and **a field in error has a
  thicker border, not just another colour**
- after fixing *Last name*: **it loses `aria-invalid`**, and **the summary only lists what is left**
- after a valid submit: **the summary is gone**, and **the success is announced
  in a `role="status"` region**
- **no error in the page**

## Definition of Done

**It works**

- [ ] `pnpm run verify --dir workshops --tp 08` prints only `OK`
- [ ] `grep -rn "TODO workshop 8" .` returns nothing but this README
- [ ] No error in the browser console

**By hand, mouse aside**

- [ ] Each field is announced with its label, its group, and *required* when it is
- [ ] An empty submit is heard: the summary, then the first field and its message
- [ ] The success is heard, the focus stays where it was
- [ ] Without colours (DevTools *Rendering* > *Emulate vision deficiencies* > *Achromatopsia*), errors are still obvious

**You can explain**

- [ ] Why a placeholder is not a label
- [ ] Which fields 1.3.5 covers, and why *Last name* is `family-name`, not `name`
- [ ] The difference between `role="alert"` and `role="status"`
- [ ] Why the live region must be in the page before its text changes

## Going further

- **3.3.7 Redundant Entry (A, WCAG 2.2)**: when the user books a second time,
  offer the details they already gave instead of making them type them again.
- **3.3.8 Accessible Authentication (AA, WCAG 2.2)**: what would a login form
  for Encore need? (`autocomplete="username"` / `"current-password"`, paste
  allowed, no cognitive test.)
- Remove `novalidate` and listen to the browser's own messages with your screen
  reader. Better? Worse? Can you style them?

## Useful links

- [WAI Forms tutorial](https://www.w3.org/WAI/tutorials/forms/)
- [WCAG 1.3.5 Identify Input Purpose — Understanding](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose)
- [HTML `autocomplete` tokens](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill)
- [GOV.UK Design System — Error summary](https://design-system.service.gov.uk/components/error-summary/)
- [MDN — ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)
