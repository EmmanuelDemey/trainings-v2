---
layout: cover
background: https://cover.sli.dev
---

# 11 - Multimedia, motion and time limits

---

# Learning objectives

At the end of this chapter, you will be able to:

- **Provide** captions, audio description and a transcript for video and audio
- **Add** a WebVTT caption track with `<track kind="captions">`
- **Let** users pause, stop or hide what moves, and avoid flashes
- **Honour** `prefers-reduced-motion`
- **Design** time limits users can turn off, adjust or extend

---

# Video and audio — who needs what

| Media | Needs | WCAG | RGAA |
|---|---|---|---|
| Audio only | A **transcript** | 1.2.1 (A) | 4.1 |
| Video with sound | **Captions**: dialogue **and** meaningful sounds | 1.2.2 (A) | 4.3 |
| Video | **Audio description** of what is only seen | 1.2.5 (AA) | 4.5 |
| Live video | Live captions | 1.2.4 (AA) | — |

<br />

- A transcript also helps search, skimming, slow connections
- Audio description is the one most often forgotten — and it is AA

<style>
table { font-size: 0.85em; }
</style>

---

# Captions — `<track>` and WebVTT

```html
<video controls>
  <source src="ada.mp4" type="video/mp4" />
  <track kind="captions" src="ada.en.vtt" srclang="en" label="English" default />
</video>
```

```text
WEBVTT

00:00:09.000 --> 00:00:11.000
<v Ada>The engine might compose music.

00:00:12.000 --> 00:00:13.000
[a door slams]
```

- ✅ `kind="captions"`: for deaf users — speech **and** sounds
- ❌ `kind="subtitles"` for that: it is a **translation** of the dialogue
- WebVTT is the format browsers read; convert SRT before using it

---

# Audio description and transcript

```html
<!-- ✅ the transcript, next to the media -->
<video controls src="ada.mp4">…</video>
<details>
  <summary>Transcript of “Ada Lovelace, the first programmer”</summary>
  <p><strong>Narrator:</strong> London, 1843. Ada writes her notes…</p>
  <p>[On screen: Note G, a table of Bernoulli numbers.]</p>
</details>
```

- Audio description: a second soundtrack, or a described version of the video
- Or write the script so the visuals are **said** — no description needed
- `<track kind="descriptions">` exists, but players and screen readers rarely
  read it: do not rely on it alone

---

# No autoplay with sound — and real controls

```html
<video autoplay src="intro.mp4"></video>           <!-- ❌ sound starts on load -->
<video autoplay muted loop src="intro.mp4"></video> <!-- ⚠️ still moves: 2.2.2 -->
<video controls src="intro.mp4"></video>            <!-- ✅ the user starts it -->
```

- Sound over 3 s on its own: a way to pause or stop it, or a volume control —
  **WCAG 1.4.2** Audio Control (A), RGAA 4.10
- It covers the screen reader's voice: the user cannot hear how to stop it
- Custom player: every control is a named `<button>`, reachable with the
  keyboard — **WCAG 2.1.1** (A), **4.1.2** (A), RGAA 4.11

---

# Moving content — pause, stop, hide

```html
<!-- ❌ scrolls forever -->
<div class="news-ticker">…</div>

<!-- ✅ -->
<button type="button" aria-pressed="false" id="pause-ticker">Pause news</button>
<div class="news-ticker">…</div>
```

- Moving, blinking or scrolling for more than **5 s**, started on its own,
  shown with other content: **pause, stop or hide** it —
  **WCAG 2.2.2** Pause, Stop, Hide (A), RGAA 13.8
- Same for content that **updates** on its own (a live score): pause or set
  how often
- Users with attention disorders cannot read the rest of the page

---

# Flashes and reduced motion

```css
/* ✅ animate only for users who did not ask for less motion */
@media (prefers-reduced-motion: no-preference) {
  .banner { animation: pulse 2s infinite; }
}

/* ✅ or a safety net */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- No more than **3 flashes per second**: seizures — **WCAG 2.3.1** (A), RGAA 13.7
- Parallax, zoom, large motion: dizziness, nausea (vestibular disorders) —
  **WCAG 2.3.3** Animation from Interactions (AAA)
- DevTools → Rendering → emulate `prefers-reduced-motion`

---

# Time limits — turn off, adjust, extend

```js
// ❌ the session ends without warning
setTimeout(logout, 15 * 60_000);

// ✅ warn first, and let the user ask for more time
setTimeout(() => {
  status.textContent = 'Your session ends in 2 minutes.';
  extendDialog.showModal();                    // "Stay signed in" button
}, 13 * 60_000);
```

- **WCAG 2.2.1** Timing Adjustable (A), RGAA 13.1: the user can **turn off**,
  **adjust** (×10) or **extend** (warned, ≥ 20 s to answer, at least 10 times)
- Exceptions: real-time events (an auction), essential limits (an exam), over 20 h
- Messages that disappear by themselves are time limits too

---

# Auto refresh, redirects, new windows

```html
<meta http-equiv="refresh" content="30" />                  <!-- ❌ reloads every 30 s -->
<meta http-equiv="refresh" content="5; url=/tickets" />      <!-- ❌ timed redirect -->
<meta http-equiv="refresh" content="0; url=/tickets" />      <!-- ✅ instant redirect -->
```

- A refresh or redirect on a timer: the screen reader restarts, the reading
  is lost — RGAA 13.1, **WCAG 2.2.1** (A)
- A new window or pop-up opened **without** a user action: ❌ — RGAA 13.2;
  opened on focus: **WCAG 3.2.1** On Focus (A)
- A link that opens a new tab says so in its text: *"(new tab)"*

---

# Documents — PDF and office files

- A PDF is a page too: tagged structure, headings, `alt`, reading order,
  language, title — check with **PAC** (PDF Accessibility Checker)
- Better: publish the content as **HTML**, offer the PDF as a download
- Give the format and size in the link: *"Annual report (PDF, 2 MB)"*
- RGAA 13.3: a downloadable office document has an accessible version

---

# Checklist — multimedia, motion and time

| ✅ Do | ❌ Avoid |
|---|---|
| Captions with `kind="captions"`, sounds included | `kind="subtitles"` for deaf users |
| A transcript next to audio and video | Audio-only content with no text |
| Audio description, or visuals said aloud | Key information shown and never said |
| `controls`, user-started playback | `autoplay` with sound |
| Pause button on anything moving > 5 s | An endless ticker or carousel |
| Animations behind `prefers-reduced-motion` | Flashes, large parallax |
| Warn and extend before a timeout | A session that ends without warning |
| Instant redirects only | `<meta http-equiv="refresh">` on a timer |

<style>
table { font-size: 0.85em; }
</style>

---

# Quiz — Multimedia, motion and time limits

**Which `<track>` serves deaf and hard-of-hearing viewers?**

- A) `kind="subtitles"`
- B) `kind="captions"`
- C) `kind="descriptions"`
- D) `kind="chapters"`

<v-click>

**Answer: B** — Captions carry dialogue **and** meaningful sounds; subtitles are a translation.

</v-click>

---

# Quiz — Multimedia, motion and time limits

**A session expires after 15 minutes. What makes it compliant with WCAG 2.2.1?**

- A) A countdown shown in the header
- B) A longer limit, 30 minutes
- C) A warning before the end, with a way to extend it
- D) Nothing: security limits are always exempt

<v-click>

**Answer: C** — Warn the user and let them extend the time, at least 10 times.

</v-click>

<!--
Transition: no workshop here. Next chapter: testing tools — what they catch on all of this, and what they miss.
-->
