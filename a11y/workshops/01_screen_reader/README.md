# Workshop 01 — Screen readers

> Install a screen reader, learn its few essential shortcuts, then listen to
> Encore as shipped and to a well-built site. Same content, two very different
> experiences: by the end, you can hear the difference.

**Duration**: 40 min (+15 min if NVDA has to be installed first) · **Chapter**: 01 — Users and assistive technologies

## Goal

Chapter 01 — Every workshop after this one ends with *"check it with a screen
reader"*. This one makes sure you have one, and can use it well enough to tell a
good page from a broken one:

- **Browse mode and focus mode**: single letters jump (H, K, F…) or type
- **Headings, landmarks, links**: the three lists a user opens first
- **Role, name, state**: what is announced for each element — the accessibility tree
- **Mobile**: swipe and double tap, the rotor / reading controls

No code, nothing to run `verify` on.

## Setup

Pick the screen reader of your system:

- **Windows** — [NVDA](https://www.nvaccess.org/download/), free. No admin
  rights? The installer offers to **continue running** NVDA without installing it.
  Use it with Firefox or Chrome.
- **macOS** — VoiceOver is built in: **Cmd + F5** (Fn + Cmd + F5 on some laptops,
  or triple-press Touch ID). Use **Safari**, and tick *Settings → Advanced → Press
  Tab to highlight each item on a webpage*.
- **Linux** — **Orca** (`sudo apt install orca`, `sudo dnf install orca`), turned on
  with **Super + Alt + S** in GNOME.
- **Phone** — VoiceOver on iOS (*Settings → Accessibility → VoiceOver*; set the
  side-button triple-click shortcut first), TalkBack on Android
  (*Settings → Accessibility → TalkBack*; hold both volume keys 3 s once the
  shortcut is on). **Set the shortcut before you turn it on**: the gestures change.

Then serve Encore as it ships:

```bash
cd workshops/02_rgaa_audit
npx serve .          # Local: for the laptop — Network: for your phone, same Wi-Fi
```

Headphones on, speech rate down. Users run it much faster than you will.

**What you are about to hear** on Encore — nothing to fix today, just notice it:

- The page has no headings list worth the name, and no landmarks at all.
- The logo link, the cancel icons and the "Book a ticket" button sound wrong — or
  sound like nothing.
- Five "View details" buttons, and you cannot tell which event they are about.
- The list of bookings is read as a flat stream of words.

## The workshop at a glance

| # | What you do | Where | Done when |
|---|---|---|---|
| 1 | Learn the essential shortcuts | your screen reader | You read a page, stop the speech, jump by heading |
| 2 | Listen to Encore | `index.html`, `create.html` | You have a list of what is missing or confusing |
| 3 | Listen to a well-built site | gov.uk (or service-public.fr) | You can say what makes it easy |
| 4 | The same on a phone | VoiceOver iOS / TalkBack | You browse by headings with gestures |
| 5 | Write down what was hard | a text file | 5 lines, one problem each |

## Steps

### 1. The essential shortcuts

**NVDA** — the *NVDA key* is **Insert** (or Caps Lock):

| Keys | What it does |
|---|---|
| NVDA + Down arrow (laptop: NVDA + A) | read everything from here |
| Ctrl | stop speaking |
| NVDA + Space | switch browse mode / focus mode |
| H, 1 to 6 | next heading, next heading of that level |
| K / F / D / T | next link / form field / landmark / table |
| NVDA + F7 | elements list: headings, links, landmarks |

**VoiceOver (macOS)** — **VO** is **Ctrl + Option**:

| Keys | What it does |
|---|---|
| VO + A | read everything |
| Ctrl | stop speaking |
| VO + arrows | element to element |
| VO + U | the rotor: headings, links, landmarks, form controls |
| VO + Q | Quick Nav on/off: then H, L, J, T jump like NVDA's H, K, F, T |
| VO + Space | activate |

**Orca** — the *Orca key* is **Insert** (or Caps Lock): **H / K / F / T / M**
jump to heading / link / field / table / landmark, **Orca + A** switches browse
and focus mode, **Orca + H** is learn mode.

**Tab** still moves from focusable element to focusable element, as without a
screen reader. A screen reader user uses it far less than H or K.

**Check it**: open any page, read it all, stop the speech, list its headings.

→ **Done when** you do it without looking at the table.

### 2. Listen to Encore — `workshops/02_rgaa_audit/`

Mouse aside. On `index.html`, then `create.html`:

1. List the **headings** (H, NVDA + F7, VO + U). How many? Which page are you on?
2. List the **landmarks** (D, M, rotor). Is there a *navigation*, a *main*?
3. Jump from **link** to link (K). What is the first one called?
4. Move through the **list of bookings**. Do you hear the column for each value?
5. Tab to the **cancel icon** and the **Book a ticket** button. Can you even reach them?
6. On `create.html`, fill in the form **with your eyes closed**. Is each field
   announced with its label? Which are required? Submit it empty: what do you hear?

**Check it**: open the devtools *Accessibility* pane (Chrome: *Elements →
Accessibility*, Firefox: *Accessibility* tab) on the logo link. Its *name* is
empty — that is what you heard.

→ **Done when** you have at least 5 problems written down, each with where it is.

### 3. Listen to a well-built site

Do the same six moves on [gov.uk](https://www.gov.uk/) (or
[service-public.fr](https://www.service-public.fr/)): headings, landmarks, links,
a form (the search field, a *"Check if you need…"* tool).

**Check it**: compare, side by side. What does the good site give you that
Encore does not? An `<h1>` that names the page, landmarks, links that say where
they go, labels read with the fields.

→ **Done when** you can name 3 things the good site does that Encore does not.

### 4. The same on a phone

Open the *Network* address printed by `npx serve` on your phone (or gov.uk):

| Gesture | VoiceOver (iOS) | TalkBack (Android) |
|---|---|---|
| next / previous element | swipe right / left | swipe right / left |
| activate | double tap | double tap |
| read everything | two-finger swipe up | TalkBack menu → *Read from top* |
| jump by headings, links | rotor (two-finger twist), then swipe up/down | reading controls (swipe up/down), then swipe |

**Check it**: on gov.uk, set the rotor / reading control to *Headings* and jump
through the page.

→ **Done when** you reached the third heading of a page without looking.

### 5. *(Bonus)* Zoom and high contrast

- Zoom Encore to **400 %** (Ctrl/Cmd + +). What scrolls sideways, what disappears?
- Windows: turn on a **contrast theme** (*Settings → Accessibility → Contrast
  themes*). macOS: *Increase contrast*. What is left of the status dots?

## Definition of Done

**It works**

- [ ] A screen reader starts, reads a page, and stops with Ctrl
- [ ] You switched between browse mode and focus mode at least once

**By hand, mouse aside**

- [ ] You listed the headings and the landmarks of a page, and jumped to one
- [ ] You filled in and submitted a form without looking
- [ ] You browsed a page by headings on a phone

**You can explain**

- [ ] Why H types an "h" in a field and jumps to a heading elsewhere
- [ ] What *role*, *name* and *state* are, with one element of Encore as example
- [ ] Three things that made Encore hard to use, and what the good site does instead

## Going further

- Try a **second** screen reader on the same page: NVDA and VoiceOver do not
  announce the same things the same way.
- Turn on **Voice Control** (macOS, iOS) or **Voice Access** (Android) and say
  *"Click Cancel"* on Encore. Why does nothing happen?
- Keep your list from step 2: workshop 02 turns it into an audit, workshops 03 to
  10 fix it.

## Useful links

- [NVDA user guide](https://www.nvaccess.org/files/nvda/documentation/userGuide.html)
- [VoiceOver user guide for Mac](https://support.apple.com/guide/voiceover/welcome/mac)
- [VoiceOver gestures on iPhone](https://support.apple.com/guide/iphone/use-voiceover-gestures-iph3e2e2281/ios)
- [TalkBack gestures](https://support.google.com/accessibility/android/answer/6151827)
- [Orca help](https://help.gnome.org/users/orca/stable/)
- [WebAIM — Using NVDA to evaluate web accessibility](https://webaim.org/articles/nvda/)
- [WebAIM — Using VoiceOver to evaluate web accessibility](https://webaim.org/articles/voiceover/)
