---
layout: cover
background: https://cover.sli.dev
---

# 01 - Users and assistive technologies

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Define** accessibility as a mismatch between a person and a design
- **Name** the four families of impairments and what each needs from a page
- **Recognise** the main assistive technologies and how they reach a page
- **Explain** how a screen reader reads the **accessibility tree**: role,
  name, state, value
- **Drive** a screen reader on desktop and on a phone — workshop 01

---

# Disability is a mismatch

> Disability is a mismatch between the needs of a person and the design of
> the environment.

- **Accessibility** (a11y): content usable by everyone, whatever the
  device, the input or the abilities
- About **1.3 billion** people (16 %) live with a significant disability (WHO)
- The barrier is **in the page**, not in the person: a missing label, an
  unreachable button

<!--
Ask the room: "who is accessibility for?" Most answer "blind people".
The next slide widens that.
-->

---

# Four families of impairments

| | Examples | What they need |
|---|---|---|
| **Visual** | blindness, low vision, colour blindness | text alternatives, contrast, zoom, colour never alone |
| **Auditory** | deafness, hard of hearing | captions, transcripts, visual alerts |
| **Motor** | paralysis, tremor, arthritis | keyboard, large targets, no precise gestures |
| **Cognitive** | dyslexia, ADHD, memory | plain language, consistency, enough time |

- Also **temporary** (a broken arm) and **situational** (sunlight on the
  screen, a noisy train, a baby in one arm)

<style>
table { font-size: 0.85em; }
</style>

---

# It helps everyone

| Situation | The feature that helps |
|---|---|
| One hand busy | keyboard, voice control |
| Noisy place, silent office | video **captions** |
| Bright sunlight | **contrast** |
| Slow connection | text alternatives, simple layouts |
| Getting older | zoom, larger targets |

- The **curb-cut effect**: built for wheelchairs, used by prams and suitcases
- Accessible pages are also easier to **test** (by role) and to **index**

---

# Assistive technologies

| Technology | Used by | What it needs from you |
|---|---|---|
| **Screen readers** — NVDA, JAWS, VoiceOver, TalkBack, Orca | blind users | roles, names, structure |
| **Magnifiers / browser zoom** | low vision | a layout that reflows |
| **High contrast / forced colours** | low vision, migraine | no meaning in background images or colour only |
| **Voice control** — Dragon, Voice Control | motor | visible text = accessible name |
| **Switch access** | severe motor | everything reachable in sequence |
| **Keyboard only** | motor, power users | focusable, visible focus, no trap |

- Most of them **emulate a keyboard**: a page that works with Tab, Enter,
  Space and the arrows works with all of them

<style>
table { font-size: 0.8em; }
</style>

---

# Voice control — say what you see

```html
<!-- ❌ the user says "click Send" — nothing happens -->
<button aria-label="Submit form">Send</button>

<!-- ✅ the name starts with the visible text -->
<button>Send</button>
```

- **WCAG 2.5.3** Label in Name (A): the accessible name **contains** the
  visible label, ideally at the start
- Dragon (Windows), Voice Control (macOS, iOS), Voice Access (Android)
- Icon-only buttons: users say "show numbers" — a name still helps

---

# The accessibility tree

```html
<label for="name">Name</label>
<input id="name" value="Marie">
<div><button aria-expanded="false">Filters</button></div>
```

```text
textbox   name="Name"     value="Marie"
button    name="Filters"  expanded=false
```

- The browser builds it from the DOM: **role**, **name**, **state**, **value**
- It exposes it through the OS accessibility API; the screen reader reads it
- The `<div>` has no role: it disappears. **CSS is never read**
- Inspect it: DevTools → Elements → **Accessibility** pane

<!--
Demo: Chrome, "Enable full-page accessibility tree". Show that a
<div onclick> is "generic", a <button> is "button".
-->

---

# Browse mode, focus mode

<div style="display: flex; gap: 2em;">
<div>

### Browse mode (NVDA, JAWS)

- Arrows **read** the page line by line
- Single letters **jump**: H heading, D landmark, K link, F field, T table
- **Insert + F7** (NVDA): list of headings, links, landmarks

</div>
<div>

### Focus mode

- Keys go **to the page**: typing in a field, arrows in a widget
- Switches on in fields, or with **Insert + Space** (NVDA)
- VoiceOver has no modes: **VO + U** opens the rotor

</div>
</div>

- No headings, no landmarks: **nothing to jump to** — the user listens to
  everything

---

# How users actually browse

- **Headings first**: the most common way to find content on a long page
- Then **landmarks**, links lists, the search field
- Tab only goes through **interactive** elements: text between them is
  read with the arrows
- Fast listeners: speech at several hundred words per minute

```html
<!-- ❌ a heading that is only big text -->
<div class="title">My tickets</div>
<!-- ✅ -->
<h1>My tickets</h1>
```

- **WCAG 1.3.1** Info and Relationships (A), RGAA 9.1 — chapter 03

---

# On mobile

| Action | VoiceOver (iOS) | TalkBack (Android) |
|---|---|---|
| Turn on | Settings → Accessibility | hold **both volume keys** |
| Next / previous | swipe right / left | swipe right / left |
| Activate | **double-tap** | **double-tap** |
| Jump by type | **rotor**: two-finger rotation | reading controls |
| Scroll | three-finger swipe | two-finger swipe |

- The swipe follows the **DOM order**, not the visual one
- No hover, no Tab key: everything must work with a tap
- Test on a **real phone**

<style>
table { font-size: 0.85em; }
</style>

<!--
Gestures vary with TalkBack versions and phone makers: check on the device
you demo with. iOS screen curtain (three-finger triple-tap) is a good demo.
-->

---

# Checklist — users and assistive technologies

| ✅ Do | ❌ Avoid |
|---|---|
| Test with the keyboard, then a screen reader | Testing with the mouse only |
| Inspect the accessibility tree | Trusting what the page looks like |
| Real headings and landmarks | Big bold `<div>`s |
| Visible text inside the accessible name | `aria-label` that differs from the text |
| DOM order = visual order | Reordering with CSS |
| Check on a phone | Assuming hover exists |

---

# Quiz — Users and assistive technologies

**What does a screen reader read?**

- A) The CSS
- B) The raw HTML source
- C) The accessibility tree
- D) The pixels on the screen

<v-click>

**Answer: C** — Role, name, state and value of each node, built from the DOM.

</v-click>

---

# Quiz — Users and assistive technologies

**A button shows "Send" but has `aria-label="Submit form"`. Who is blocked?**

- A) Nobody
- B) Voice control users
- C) Keyboard users
- D) Colour-blind users

<v-click>

**Answer: B** — They say "click Send" and the name does not match (WCAG 2.5.3).

</v-click>

---
layout: section
class: workshop-cover text-white bg-gradient-to-br from-emerald-700 to-teal-800
---

# Workshop 01 — Screen readers

workshops/01_screen_reader/

<!--
40 min, no code, no verify. Pair up people whose laptop cannot run a screen
reader. Early finishers: VoiceOver or TalkBack on their phone.
-->
