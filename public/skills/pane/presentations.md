# Presentations – the consulting deck playbook

How the owner builds a strategy deck: one message per page, one focal point, a strict grid, calm and high contrast.
The style comes from his own deck design system (`deck-prompt.md` in his consulting track: a five-year growth
strategy for a senior client, 15 minutes). Use invented companies (Northwind, Harbor & Finch), never a real client.

## The slide system (shared by every Pane slide piece)

- **Canvas**: every slide is a fixed 1920×1080 canvas scaled to its container with a ResizeObserver
  (`transform: scale(width / 1920)`), so it is identical in a gallery tile, a deck and a screenshot. Never reflow a slide.
- **Tokens** on the slide root: `--sl-ink #0f1419` (covers, dividers, message banners), `--sl-paper #fff`,
  `--sl-accent var(--pane-accent, #0060e2)` (key phrases, key numbers), `--sl-warm #a8742c` (step numbers, small
  labels), greys `--sl-g1 #4a5260` body, `--sl-g2 #8a919c` secondary, `--sl-g3 #e4e7eb` hairlines and light cards,
  `--sl-tint #eef3fb` sequence cards. On dark pages mix accent and warm toward white so they keep contrast.
  Mono: accent and warm become ink. Glass: the deck's controls frost; the slide itself stays a solid page.
- **Type**: one sans. Titles 56–64px bold, two lines max. Body 26–28px. Key numerals 88–120px bold in the accent.
  Small labels 22px in the warm colour. Margins 96px at the sides, 80px at the top.
- **Content chrome**: pill-tab section tracker (active section a dark pill, the rest outlined), the action title,
  the body on a 12-column grid, a takeaway bar (ink on `--sl-g3`, optional accent phrase), a footer with the source
  left and the page number right.
- **Cards only for separate objects**: hairline white cards, light grey cards, pale tint cards for sequences, one
  dark banner for the governing message. No gradients, no drop shadows, no stock images, no logos.
- **Pieces**: `slide-cover`, `slide-agenda`, `slide-exec-summary`, `slide-chart`, `slide-waterfall`, `slide-matrix`, `slide-table`,
  `slide-roadmap`, `slide-closing`, presented by `slide-deck`. Each exports its props type and `DEFAULT_<NAME>`, takes
  all words as plain data, and accepts `section`, `sections`, `takeaway`, `source`, `page`.

## Action titles

The title is the message, written as a full sentence a reader could repeat without seeing the chart. If the
audience read only the titles, in order, they would get the whole argument.

How to write one:
1. Write what the page proves, not what it shows ("Revenue by year" shows; "Revenue grew…" proves).
2. Put the subject first and a number or a consequence in it.
3. Keep it to two lines at 60px (about 110 characters). Cut adjectives before cutting the claim.
4. Make the body prove exactly that sentence and nothing else; move extra findings to their own page.

| Weak | Strong |
| --- | --- |
| Market overview | The home-goods market is flattening, so Northwind's current formula will slow on its own |
| Revenue bridge | Refits, compact stores, the app and trade sales take Northwind from $1.2B to $2.0B by FY31 |
| Channel analysis | Each channel gets one job, and new spend goes to the app, where Northwind keeps the customer |
| Risks | Five risks could stall the plan; each has an early-warning metric and a response |
| Next steps | A 90-day pilot in two metros proves the compact store before anything else is funded |

## One message, one focal point

- Each page has one thing the eye lands on first: the accent bar in a bridge, the highlighted quadrant, the one
  highlighted row. Everything else is grey.
- Charts: one highlighted series in the accent, the rest grey, direct data labels, light gridlines or none, one callout
  on the key data point, a short chart title inside the card.
- Fewer boxes than you think. If two cards say related things, they are one card.

## Page types and when to use each

| Page | Use it for | Pane piece |
| --- | --- | --- |
| Cover | Title as three lines (last in the accent), kicker, two chips (status, month), abstract hero graphic in rings | `slide-cover` |
| Agenda | Four lettered sections A–D and Q&A; with `active` it becomes each section's divider | `slide-agenda` |
| Executive summary | The whole talk on one page, in SCQ form (below) | `slide-exec-summary` |
| Status quo charts | Where the client stands: growth by year, concentration tiles, peers against the market | `slide-chart` |
| Waterfall bridge | How today's number becomes the target, lever by lever; optional scenario lines | `slide-waterfall` |
| 2×2 matrix | Choosing where to play (demand against supply, value against effort); dots plus one highlighted quadrant | `slide-matrix` |
| Comparison table | Options or channels against criteria, with rating dots, one highlighted row, guardrails below | `slide-table` |
| Roadmap | Phases with gates, the investment, and the decisions needed now in a dark block | `slide-roadmap` |
| Risks table | Risk, early-warning metric, response; a guardrail strip under it | `slide-table` |
| Closing | "Thank you" and "Questions", the cover's graphic cropped at the edge | `slide-closing` |

**Executive summary with SCQ**: the action title states the answer; a dark banner carries the governing thought
with its key phrase in the accent; three cards set it up as Situation (the stable facts), Complication (what changed
or what threatens it) and Question (what the client must decide); three big numerals give today, the target and the
growth a year; a short list of key lines points to the pages that prove each claim. Answer first, evidence after.

## Takeaway bar, sources, assumptions

- **Takeaway bar**: one sentence at the bottom saying what to do about this page ("Fund the core regions first…").
  It is the "so what", not a repeat of the title.
- **Sources**: every page has a footer source, short and specific ("Northwind plan model; team analysis"). A table of
  every source goes in the appendix.
- **Assumptions**: mark every illustrative number with the word "assumption" in small text next to it (or once on a
  chart title when all of its numbers are). Say it out loud once in the talk. Never let a model number pass as reported.

## A 15-minute talk

| Minutes | Pages | What happens |
| --- | --- | --- |
| 0–1 | Cover, agenda | Who you are, the one ask, the four parts |
| 1–3 | Executive summary | The whole answer; if they remember one page, it is this one |
| 3–5 | Status quo (A) | Why change: the narrow base and the slowing market |
| 5–10 | Growth plan (B) | Bridge, where to play, how (channels, customers) |
| 10–12 | Risks (C) | The risks the room worries about, each with its early warning |
| 12–14 | Roadmap (D) | Phases, investment, the decisions needed now; pause after them |
| 14–15 | Closing | Questions; keep the executive summary one key away |

About ten main pages for 15 minutes; everything else goes to the appendix (assumptions, scoring, benchmarks,
research, the full risk register, architecture, sources) behind a divider.

## Speaker notes

Per slide, two or three sentences: the time budget ("Two minutes."), where to point ("Stop on the biggest bar."), and
the line to land. Notes are what you say, not what the slide already says. In `slide-deck`, `N` opens them beside the
stage with the next slide's title under them; the timer runs against the talk's length.

## Presenting with `slide-deck`

```tsx
<SlideDeck label="Northwind growth plan" minutes={15} slides={[
  { title: "Northwind Home: five years to twice the size", notes: "Thirty seconds…", content: <SlideCover /> },
  { title: "Agenda", content: <SlideAgenda /> },
  { title: DEFAULT_SLIDE_WATERFALL.title, content: <SlideWaterfall page={3} /> },
  { title: "Six risks could stall the plan…", kicker: "C Risks", points: ["…"] }, // plain text slide, same system
]} />
```

Keys: Right/Space/PageDown next, Left/PageUp back, Home/End, `G` overview grid (arrows, Enter, Esc), `N` notes,
`F` fullscreen. Each move is a 200ms cross-cut (instant with reduced motion) and is announced to screen readers.

## Exporting

- **Web deck**: compose the pieces in React as above; deploy like any page. Screenshot a slide at 1920 wide for a
  pixel-exact PNG (the canvas is 1920×1080, so a 1920px container is scale 1).
- **Editable PowerPoint**: use the `pptx` skill. Rebuild each page natively, not as a picture: 16:9 slide, the same
  tokens as theme colours, a PowerPoint-safe sans (Arial or Calibri on Windows and Mac), titles 28–32pt, body
  12–14pt, numerals 44–60pt. Charts must be native and editable (waterfall as a stacked column with an invisible base,
  matrix as a scatter, scenarios as lines), all text in real text boxes, speaker notes in the notes field, sources
  in a footer text box. Check the export by rendering it to images and reading every page.
