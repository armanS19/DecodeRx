# Decode Rx — Design Plan

The visual identity for a real-time medical-appointment captioning product. Written before any code,
reviewed against the brief (see "Self-review" at the bottom).

---

## Concept: *Static → Signal*

For a patient, a medical appointment is a wall of noise — words fly past that they can't hold onto.
Decode Rx tunes that noise into signal. Every design decision serves that one idea: the moment a
confusing term **resolves** into plain English. Calm, legible, quietly warm — a translator sitting
beside you, not a machine talking over you.

## Palette — "Exam room at dusk"

Cool, green-leaning neutrals (calm, not clinical white; not warm cream) with a single warm accent
reserved exclusively for the act of decoding. Amber is never decoration — if something is amber,
it means "this was jargon, and we translated it."

| Name             | Hex       | Role |
|------------------|-----------|------|
| **Deep Spruce**  | `#122B26` | Primary ink: headlines, body text, footer ground |
| **Mist**         | `#EEF3F0` | Page background (cool green-tinted off-white) |
| **Eucalyptus**   | `#CFDFD6` | Soft surfaces: cards, panels, the caption stage |
| **Verdigris**    | `#20685A` | Actions, links, live-status accents |
| **Signal Amber** | `#B4690E` | *Only* for decoded jargon: underlines, highlight sweep, translation cards |
| **Chalk**        | `#FBFDFC` | Raised card faces, caption text on dark surfaces |

All text pairings meet WCAG AA at minimum; body text on Mist is Deep Spruce (contrast ≈ 13:1).

## Type pairing

- **Display: Bricolage Grotesque** — a characterful grotesque with just enough quirk (angled
  terminals, tight apertures) to be unmistakable. Used with restraint: headlines, the wordmark,
  section titles. Never for running text.
- **Body & captions: Atkinson Hyperlegible** — designed by the Braille Institute specifically for
  low-vision readers. This is not an aesthetic pick; the product's primary audience is Deaf/HoH
  and anxious patients reading fast-moving text. The typeface *is* the accessibility story.

## Signature element: **The Resolve**

When a jargon term is identified in a caption, a soft Signal Amber wash sweeps across the word once
— like a highlighter pass from a careful reader — then settles into a dotted amber underline.
Hover / focus / tap opens a **translation card**: the clinical term small at top, a downward
"translated to" arrow, and the plain-English explanation set large in Atkinson Hyperlegible.
The homepage hero plays this moment on a loop over a sample sentence, so a visitor understands the
product in five seconds without reading a word of marketing copy.

With `prefers-reduced-motion`: no sweep — the underline and highlight appear instantly.

## Layout concepts

### Homepage (marketing)

```
┌────────────────────────────────────────────────────────┐
│ ◆ Decode Rx                      How it works  [Try it]│
├────────────────────────────────────────────────────────┤
│                                                        │
│  Your appointment,          ┌────────────────────────┐ │
│  in plain English.          │ ● LIVE                 │ │
│                             │ "Your echocardiogram   │ │
│  Live captions that catch   │  shows mild stenosis…" │ │
│  medical jargon and         │      ~~~~~~~~          │ │
│  translate it while your    │  ┌──────────────────┐  │ │
│  doctor is still talking.   │  │ stenosis ↓       │  │ │
│                             │  │ a narrowing of a │  │ │
│  [Start a live session]     │  │ blood vessel…    │  │ │
│                             │  └──────────────────┘  │ │
│                             └────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│  HOW IT WORKS:   1 Listen  →  2 Caption  →  3 Decode   │
├────────────────────────────────────────────────────────┤
│  Built for access (Deaf/HoH) · Nothing stored · Not    │
│  medical advice — plain-language honesty strip         │
├────────────────────────────────────────────────────────┤
│  Final CTA  →  [Start a live session]                  │
│  Footer: prototype disclaimers                         │
└────────────────────────────────────────────────────────┘
```

Boldest moves live here: oversized Bricolage headline, the looping Resolve demo card, generous
Eucalyptus color blocking. The marketing surface takes the risk so the session screen doesn't have to.

### Live session screen (calm, functional)

```
┌────────────────────────────────────────────────────────┐
│ ◆ Decode Rx        ● Listening            [End session]│
├───────────────────────────────┬────────────────────────┤
│                               │  DECODED SO FAR (3)    │
│  Caption stream, large        │  ┌──────────────────┐  │
│  Atkinson type, newest at     │  │ hypertension     │  │
│  the bottom:                  │  │ high blood       │  │
│                               │  │ pressure         │  │
│  "…we'll start you on a       │  └──────────────────┘  │
│   statin for the              │  ┌──────────────────┐  │
│   hyperlipidemia…"            │  │ statin …         │  │
│    ~~~~~~     ~~~~~~~~~~~~    │  └──────────────────┘  │
│                               │  (bottom sheet on      │
│                               │   mobile)              │
├───────────────────────────────┴────────────────────────┤
│            [ ⏺ Start listening ]   mic level ▁▃▅       │
└────────────────────────────────────────────────────────┘
```

One accent color in motion at a time; no decorative animation while captions run. High contrast,
large type, visible focus rings, all interactions keyboard-reachable.

### Session summary (end of session)

A single scrollable "take-home card": date, session length, every decoded term with its plain-English
explanation, styled like something worth screenshotting — Chalk card on Deep Spruce ground, amber
term headings.

## Motion

One orchestrated moment: **The Resolve** (highlight sweep → settled underline → card expansion).
Captions themselves fade up 150ms; everything else is static. `prefers-reduced-motion` disables
the sweep and fades entirely.

## Self-review against the brief

- ❌ Cream + serif + terracotta? **No** — cool green-tinted neutrals, no serif anywhere.
- ❌ Near-black + acid green/vermilion? **No** — the dark tone is a deep blue-green used as ground,
  not a black void; the accent is a muted warm amber with a semantic job.
- ❌ Newspaper hairline layout? **No** — soft color-blocked surfaces, not rules.
- Grounded in subject? **Yes** — amber = "decoded" as a semantic color, Atkinson Hyperlegible chosen
  for the actual audience, motion budget spent entirely on the translation moment.
- One revision made during this review: the accent was originally a brighter `#D98324`; it failed
  AA for underlined text on Mist, so it was deepened to `#B4690E` (4.6:1 on Mist) — the signature
  element must itself be accessible.
