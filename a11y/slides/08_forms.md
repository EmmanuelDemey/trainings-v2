---
layout: cover
background: https://cover.sli.dev
---

# 08 - Forms

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Name** every field with a `<label>` — and know why `placeholder` is not one
- **Group** radios and related fields with `<fieldset>` and `<legend>`
- **Help** the user fill in: input types, `autocomplete`, hints
- **Mark** required fields, visibly and for screen readers
- **Announce** errors and success: `aria-invalid`, `aria-describedby`,
  error summary, focus, `role="status"`

---

# Every field has a `<label>`

```html
<!-- ❌ A text next to the field: no name, clicking it does nothing -->
First name <input name="firstName" />

<!-- ✅ Explicit: for + id -->
<label for="first-name">First name</label>
<input id="first-name" name="firstName" />

<!-- ✅ Implicit: the input inside -->
<label>First name <input name="firstName" /></label>
```

- The label gives the field its **accessible name**; clicking it focuses the field
- **WCAG 1.3.1** Info and Relationships (A), **3.3.2** Labels or Instructions (A),
  **4.1.2** Name, Role, Value (A) — RGAA 11.1, 11.2

---

# `placeholder` is not a label

```html
<!-- ❌ Gone as soon as you type, low contrast, unreliable as a name -->
<input type="email" placeholder="Email" />

<!-- ✅ A label, and an example if you need one -->
<label for="email">Email</label>
<input type="email" id="email" placeholder="name@example.com" />
```

- A placeholder disappears: the user must remember what the field was
- Default placeholder colours often fail the **4.5:1** contrast

---

# When there is no visible label

```html
<!-- The text is visible elsewhere: a heading -->
<h2 id="search-title">Search by event</h2>
<input type="search" aria-labelledby="search-title" />

<!-- No visible text at all: a real label, visually hidden -->
<label for="q" class="sr-only">Search by event</label>
<input type="search" id="q" />

<!-- Last resort: not translated by most tools -->
<input type="search" aria-label="Search by event" />
```

- `aria-labelledby` and `aria-label` **override** the `<label>` (chapter 09)
- **WCAG 2.5.3** Label in Name (A): the name **contains** the visible text —
  voice users say what they see

---

# `<fieldset>` + `<legend>` name a group

```html
<!-- ❌ "Reduced, radio button" — reduced what? -->
<p>Ticket type</p>
<input type="radio" id="std" name="type" value="standard" /><label for="std">Standard</label>

<!-- ✅ "Ticket type, grouping — Standard, radio button, 1 of 2" -->
<fieldset>
  <legend>Ticket type</legend>
  <input type="radio" id="std" name="type" value="standard" /><label for="std">Standard</label>
  <input type="radio" id="red" name="type" value="reduced" />
  <label for="red">Reduced (students, job seekers)</label>
</fieldset>
```

- **Mandatory** for radio and checkbox groups; useful for a set of fields
  (your details, an address)
- **WCAG 1.3.1** (A) — RGAA 11.5, 11.6

---

# Help the user fill in

```html
<label for="email">Email</label>
<input type="email" id="email" autocomplete="email" />

<label for="tel">Phone</label>
<input type="tel" id="tel" autocomplete="tel" />

<label for="given">First name</label>
<input id="given" autocomplete="given-name" />
```

- The right `type`: `email`, `tel`, `url`, `number`, `date` — mobile keyboards
  and native checks
- `autocomplete` on fields **about the user**: the browser fills them in —
  **WCAG 1.3.5** Identify Input Purpose (AA), RGAA 11.13
- ⚠️ A friend you offer a ticket to is not the user: `autocomplete` only applies to
  the user's own data

---

# Required fields

```html
<p>Fields marked with <span aria-hidden="true">*</span> are required.</p>

<label for="last-name">Last name <span aria-hidden="true">*</span></label>
<input id="last-name" name="lastName" required />
```

- `required`: announced *"required"*, and native validation
- The asterisk is **explained once**, then hidden from screen readers
- `aria-required="true"` only for custom widgets, or with `novalidate`
- **WCAG 3.3.2** Labels or Instructions (A), RGAA 11.10

---

# Hints are tied with `aria-describedby`

```html
<label for="date">Date</label>
<input type="text" id="date" aria-describedby="date-hint" />
<p id="date-hint">Format: DD/MM/YYYY</p>
```

- Read **after** the name, role and state: *"Date, edit text, Format:
  DD/MM/YYYY"*
- The hint stays **visible** for everyone — the attribute only ties it
- Give the format **before** the user submits

---

# An error a screen reader can hear

```html
<!-- ❌ A red border, nothing else -->
<input id="last-name" class="error" />

<!-- ✅ State + message tied to the field -->
<label for="last-name">Last name</label>
<input id="last-name" required aria-invalid="true" aria-describedby="last-name-error" />
<p id="last-name-error">Enter your last name.</p>
```

- `aria-invalid="true"`: *"invalid entry"*. Fixed? Remove it **and** the message
- The message says **how to fix** — **WCAG 3.3.3** Error Suggestion (AA)
- In **text**, not by colour alone — **WCAG 3.3.1** Error Identification (A),
  **1.4.1** Use of Color (A) — RGAA 11.10, 11.11

---

# On submit — summary and focus

```html
<div id="error-summary" role="alert" tabindex="-1">
  <h2>2 errors in the form</h2>
  <ul>
    <li><a href="#last-name">Enter your last name.</a></li>
    <li><a href="#first-name">Enter your first name.</a></li>
  </ul>
</div>
```

```js
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const invalid = validate(form);           // sets aria-invalid + messages
  if (invalid.length > 0) invalid[0].focus(); // or focus the summary
});
```

- Each link moves the focus to its field
- Focus the **first** error, or the summary — not both

---

# Success, announced — `role="status"`

```html
<!-- In the page from the start, empty -->
<div role="status" id="form-status"></div>
```

```js
status.textContent = 'Thank you Ada Lovelace, your tickets are booked.';
```

- A message without a focus change: read when the screen reader is idle
- **WCAG 4.1.3** Status Messages (AA) — live regions in chapter 09
- `novalidate` on the form: your messages instead of the browser bubbles —
  you own **every** check

---

# WCAG 2.2 — less typing, less memory

<div style="display: flex; gap: 2em;">
<div>

### 3.3.7 Redundant Entry (A)

- Don't ask **twice** in the same process
- Pre-fill it, or offer *"Same as the shipping address"*

</div>
<div>

### 3.3.8 Accessible Authentication (AA)

- No cognitive test to log in: no memorising, no puzzle
- Never block **paste**; keep `autocomplete="current-password"` for
  password managers

</div>
</div>

- New in WCAG 2.2: not in RGAA 4.1.2 yet

---

# Checklist — Forms

| ✅ Do | ❌ Avoid |
|---|---|
| `<label for>` on every field | `placeholder` as the only label |
| `<fieldset>` + `<legend>` for radios | A `<p>` above the radios |
| `autocomplete` on the user's data | Retyping what the browser knows |
| `required` + an explained asterisk | A red star with no explanation |
| Hints with `aria-describedby` | Format given only after the error |
| `aria-invalid` + a tied text message | A red border alone |
| Focus on the first error, a summary | Errors the user has to hunt for |
| Success in a `role="status"` region | A toast nobody hears |

<style>
table { font-size: 0.85em; }
</style>

---

# Quiz — Forms

**Which element names a group of radio buttons?**

- A) A `<label>` on the first radio
- B) `<fieldset>` and its `<legend>`
- C) A heading above the radios
- D) `aria-label` on each radio

<v-click>

**Answer: B** — The legend is read when the focus enters the group.

</v-click>

---

# Quiz — Forms

**How is an error message tied to its field?**

- A) A red border on the field
- B) `role="alert"` on the field
- C) `aria-invalid="true"` + `aria-describedby` pointing to the message
- D) A `title` on the field

<v-click>

**Answer: C** — The state says "invalid", the description says how to fix it.

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 08 — The "Book a ticket" form

workshops/08_forms/

<!--
Labels, fieldsets, required, autocomplete, error summary, aria-invalid,
aria-describedby, focus on the first error, role="status".
`pnpm run verify --dir workshops --tp 08`.
-->
