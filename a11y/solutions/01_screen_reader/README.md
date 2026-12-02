# Workshop 01 — Screen readers — the solution

> No code: what a few minutes behind a screen reader should have taught you, on
> Encore as shipped (`workshops/02_rgaa_audit/`) and on a well-built site.

There is nothing to diff and nothing to `verify`. Compare your list from step 2
with the observations below.

## What Encore sounds like

**`index.html`**

- **The page name**: the tab title is *"Encore"* on both pages. Switching tabs
  or windows, you cannot tell which page you are on.
- **No headings at all.** *"My tickets"* and *"Bookings"* are styled `<div>`s:
  the headings list holds a single *"Statistics, heading level 4"*. No `<h1>`.
- **No landmarks.** No *banner*, *navigation*, *main* or *contentinfo*: D / M /
  the rotor say *"no landmark"*. The two header links are loose, not a list.
- **The logo link has no name.** NVDA says *"link"*, or reads the file name
  (*"logo.svg"*); VoiceOver may say *"link, image"*. Nobody knows it goes home.
- **Odd focus order.** The first Tab goes straight to the **search field**
  (`tabindex="3"`), then back to the logo. The header links come in the reverse of
  their visual order (`row-reverse`).
- **No visible focus**: `outline: none` everywhere. A sighted keyboard user is lost.
- **"Book a ticket" and the cancel icons cannot be reached with Tab**: they are
  clickable `<div>`s. With a screen reader in browse mode you can land on the
  text *"Book a ticket"*, but Enter may or may not trigger it — it is announced as
  plain text, not as a button or link.
- **Five "View details, button"**: the details of which event? Out of context, in a list
  of buttons, they are identical.
- **"Read more, link"** in the banner: read more about what?
- **The list of bookings** is a grid of `<div>`s: T finds no table, and the values
  come as a stream — *"Jazz on the Docks 2027-02-12 View details"* — with no column
  name. The **status** is a coloured dot: it is not announced at all.
- **The search field** is announced as *"edit, Search by event…"* (from the
  placeholder) — and nothing tells you how many results are shown after typing.
- **The details** open a box that is not announced: the focus stays on the
  button, the *"Close"* is a `<div>`, Escape does nothing.

**`create.html`**

- Fields announced by their **placeholder** only (*"edit, Last name star"*), when
  it is read at all; it vanishes as soon as you type.
- *"Number of tickets"* is a loose `<span>`: its field is announced as *"edit,
  1"* with no name.
- The *"Event"* select is announced as *"combo box"* with no name either.
- The radios are *"radio button, not checked"* — *Standard* / *Reduced* are loose
  text, and there is no group name (*Ticket type*).
- Nothing is announced as required, apart from a star you may not hear.
- **Submit empty: silence.** The fields get a red border, nothing is said, the
  focus does not move. Submit filled: the success text appears, but is not
  announced.

## What a well-built site (gov.uk) sounds like

- **One `<h1>`** that names the page, then `<h2>`s: the headings list is a table
  of contents.
- **Landmarks**: *banner*, *navigation*, *search*, *main*, *contentinfo*. A
  *"Skip to main content"* link is the first Tab stop.
- **Links that say where they go**, read fine out of context.
- **Each field read with its label and hint**; errors in a summary at the top,
  announced, with links to each field.
- A **visible**, thick, yellow focus indicator.

## On a phone

- Swipe right goes element by element — slow on a long page. The **rotor**
  (VoiceOver) or **reading controls** (TalkBack) set to *Headings* are how users
  move: on Encore, there is nothing to jump to.
- Double tap activates what has the focus — even a clickable `<div>` (the
  screen reader sends a click), which is why "it works on mobile" proves little.

## Where learners get stuck

- **Stuck in focus mode**: letters type into a field instead of jumping. **Esc**,
  or NVDA + Space / Orca + A, goes back to browse mode.
- **H, K do nothing with VoiceOver**: Quick Nav is off (VO + Q), or use the rotor (VO + U).
- **Tab skips links in Safari**: *Settings → Advanced → Press Tab to highlight
  each item*, or Option + Tab.
- **Cmd + F5 does nothing**: the F keys are media keys — Fn + Cmd + F5, or
  triple-press Touch ID.
- **NVDA key does not work** in a VM or remote desktop: Insert is captured; choose
  Caps Lock (*Preferences → Settings → Keyboard*).
- **Phone gestures stop working**: VoiceOver / TalkBack was turned on before its
  shortcut was set. Ask for help, or use Siri / Google Assistant: *"turn off VoiceOver"*.

## Explaining the choices

- **Encore first, gov.uk second**: the contrast does the teaching. Most
  people only realise what headings and landmarks give once they miss them.
- **Browse mode over Tab**: screen reader users navigate by headings, links and
  landmarks far more than by Tab. Every workshop after this one is checked that way.
- **Keep the list**: it is the to-do list of the next workshops. Structure
  (03), images, links and buttons (04), tables (05), visual design (06), keyboard
  (07), forms (08), ARIA (09), the dialog (10).

## Running the workshop

- Check before the session that learners can install software; ask for headphones.
- Show browse mode and H on the projector in the first 5 minutes: most
  first-timers press Tab only.
- Pair up people whose laptop cannot run a screen reader. Early finishers: phone.
- Keep 5 minutes at the end to collect the lists: they feed workshop 02.
