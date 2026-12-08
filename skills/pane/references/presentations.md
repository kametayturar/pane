# Presentations – the consulting deck playbook

How the owner builds a strategy deck: one message per page, one focal point, a strict grid, calm and high contrast.
The style comes from his own deck design system, built for a five-year growth strategy shown to a senior client in
15 minutes. Use invented companies (Northwind, Harbor & Finch), never a real client.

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
- **Pieces**: `slide-cover`, `slide-agenda`, `slide-exec-summary`, `slide-issue-tree`, `slide-chart`, `slide-waterfall`,
  `slide-process`, `slide-matrix`, `slide-table`, `slide-options`, `slide-before-after`, `slide-roadmap`, `slide-workplan`,
  `slide-scorecard`, `slide-closing`,
  presented by `slide-deck`. Each exports its props type and `DEFAULT_<NAME>`, takes all words as plain data, and
  accepts the shared chrome props below. Usage notes sit in the JSDoc above each exported component.

## Shared chrome props (every slide piece)

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The action title. Cover also takes `string[]` (one line each); agenda treats it as `heading` |
| `titleKey` | `string` | A phrase inside `title` set in the accent (cover: replaces the last-line accent) |
| `takeaway` | `string \| { text, accent? }` | The takeaway bar; `accent` is a phrase inside `text` set in the accent |
| `takeawayKey` | `string` | Same as `accent`, for a plain-string `takeaway`; wins if both are given |
| `section` | `string` | The active section, by label (`"B Growth levers"`) or letter (`"B"`); on the agenda it lights that row |
| `sections` | `string[]` | Labels for the pill tracker; `[]` hides it |
| `source` | `string` | Footer source line, left |
| `page` | `number \| string` | Footer page number, right |
| `animate` | `boolean` | Build once on first view (default `true`); `false`, reduced motion or a `[data-slide-still]` ancestor show the finished page |

A prop given replaces its default; giving `title` or `takeaway` also drops the default key phrase. Cover, agenda and
closing are full-bleed pages: they accept every prop but draw only the title, key phrase and page they have room for.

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
| Agenda | Four lettered sections A–D and Q&A; with `section` (or `active`) it becomes each section's divider | `slide-agenda` |
| Issue tree | The key question split into 2–4 sub-questions and their hypotheses, each supported, open or rejected | `slide-issue-tree` |
| Executive summary | The whole talk on one page, in SCQ form (below) | `slide-exec-summary` |
| Status quo charts | Where the client stands: growth by year, concentration tiles, peers against the market | `slide-chart` |
| Process | A process or value chain as 4–6 chevrons (owner, metric, time in step), one bottleneck with a callout saying why, optional pain points | `slide-process` |
| Waterfall bridge | How today's number becomes the target, lever by lever; optional scenario lines | `slide-waterfall` |
| 2×2 matrix | Choosing where to play (demand against supply, value against effort); dots plus one highlighted quadrant | `slide-matrix` |
| Comparison table | Options or channels against criteria, with rating dots, one highlighted row, guardrails below | `slide-table` |
| Options | Three strategic options side by side, rated on the same criteria, the recommended one ringed, a banner with why | `slide-options` |
| Before and after | Today against the future state in 4–6 rows, a short delta per row ("−4 days", "2 → 1 systems"), at most one highlighted row | `slide-before-after` |
| Roadmap | Phases with gates, the investment, and the decisions needed now in a dark block | `slide-roadmap` |
| Work plan | A Gantt of 4–8 workstreams with owners, milestones, a today line and one critical path | `slide-workplan` |
| Risks table | Risk, early-warning metric, response; a guardrail strip under it | `slide-table` |
| Closing | "Thank you" and "Questions", the cover's graphic cropped at the edge | `slide-closing` |
| Scorecard (appendix) | 4–6 KPIs with value, target, trend, status by shape and the response; for a steering committee | `slide-scorecard` |

**Executive summary with SCQ**: the action title states the answer; a dark banner carries the governing thought
with its key phrase in the accent; three cards set it up as Situation (the stable facts), Complication (what changed
or what threatens it) and Question (what the client must decide); three big numerals give today, the target and the
growth a year; a short list of key lines points to the pages that prove each claim. Answer first, evidence after.

**Issue tree, process, options, before and after, work plan, scorecard** (the working pages around the answer):
- *Issue tree*: right after the agenda. The key question sits in the dark block; each sub-question gets at most three
  hypotheses, each with a status shown as a shape and a word (dot supported, ring open, cross rejected), never a
  coloured pill. Highlight the one branch the plan hinges on, and let the takeaway say how it will be settled.
- *Process*: in the status quo, when the problem sits in how work flows. 4–6 steps in order, each with an owner,
  one metric and the time spent in it; exactly one bottleneck (accent outline and the plain word), and the callout
  under the chain says why it stalls there in one sentence. Pain points, one per step, only if they add evidence.
- *Before and after*: after the options, to show what the recommendation changes. 4–6 dimensions, today in grey
  and the future in ink, a short delta per row; highlight the one row the audience will feel first. Mark the
  future column as an assumption.
- *Options*: before the roadmap. Exactly three real options, the same 3–4 criteria in the same order (more dots is
  always better), cost and impact under each. Only the recommended card changes: an accent ring and the plain word
  "Recommended". The banner says why in one sentence.
- *Work plan*: after the roadmap, for the first phase. Rows are workstreams, not tasks; initials on bars, a legend
  that names the owners' roles, one critical path in the accent, milestones only where a decision or a handover
  happens. Mark the dates as an assumption.
- *Scorecard*: an appendix page showing how the plan will be governed. Status by shape first (dot on track, triangle
  at risk, square off track); only off track takes the destructive tone. Every row says what is being done about it.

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
- **Editable PowerPoint** (the consulting deliverable): the recipe below, proven on the Northwind deck.

## Editable PowerPoint: `scripts/slides-to-pptx.mjs`

```bash
node scripts/slides-to-pptx.mjs docs/examples/northwind-deck.json output/<round>/<name>.pptx
```

- **Input** is JSON, because plain node cannot import the `DEFAULT_*` constants from `.tsx`:
  `{ deck: { title, author, company, sections, accent? }, slides: [{ type, notes, ...props }] }`. `type` is the piece
  name without `slide-` (`cover`, `agenda`, `exec-summary`, `issue-tree`, `chart`, `waterfall`, `matrix`, `table`,
  `options`, `before-after`, `process`, `roadmap`, `workplan`, `scorecard`, `closing`); the other fields are that piece's props, unchanged
  (the four consulting pages, issue tree, options, before-after, process, work plan and scorecard, take their `DEFAULT_*` shape). An agenda with `active` is a divider;
  `deck.sections` feeds every pill tracker; `page: "auto"` uses PowerPoint's slide-number field. Copy
  `docs/examples/northwind-deck.json` (the whole Northwind talk) and change the words and numbers.
- **Output**: 13.33 × 7.5 in, one to one with the 1920 canvas (144 px per inch, so a Pane size in px is half of it
  in pt). Arial throughout (in every Mac and Windows Office). Theme colours are the slide tokens; four layouts
  (content, cover, agenda, closing) hold the title placeholder; sections follow A–D; every slide has its notes.
  pptxgenjs is a devDependency of the repo, never imported by a piece.
- **Native and editable** (data in an embedded workbook, right-click Edit Data): the column/bar chart (highlight bar
  and its label in the accent); the waterfall as a stacked column with an invisible base series plus totals,
  largest-lever and lever series; scenarios as a line chart; the 2×2 as a scatter with one series per group and
  per-point label sides chosen to avoid collisions; the investment split as a one-row stacked bar; the comparison as
  a real table with rating dots as `●` runs in the accent, ink or pale grey.
  The before-and-after page is a real table (dimension, today, arrow, future, change; the highlighted row tinted).
  The scorecard is a real table too (value, target and status words are cell text; the status shapes and sparklines
  are shapes laid over the cells, so keep the row height when you edit). The issue tree (boxes, elbow connectors,
  status shapes), the options page (cards, rating dots, banner), the process page (chevrons, bottleneck outline, notched callout) and the work plan (bars, milestone diamonds, critical-path
  elbows, today line) are text boxes, shapes and lines placed from the same numbers: change a bar or a score by
  editing the JSON and rerunning, or move the shapes by hand.
- **Placed from the same numbers, not linked**: waterfall value labels and connectors, scenario end labels and
  chart callouts are text boxes and lines (PowerPoint cannot put stacked-bar labels past the bar end; `outEnd`
  corrupts the file). After Edit Data, move them by hand or rerun the script. Cover and closing art are shapes.
- **Check it**: run the pptx skill's `validate.py`, then read a picture of every page. LibreOffice is not on this
  Mac, and PowerPoint and Keynote stop on a file-access dialog when scripted from the sandbox, so: Quick Look
  draws text, shapes and tables (`qlmanage -t -s 1920 -o <dir> one-slide.pptx`, first slide only, so render one
  single-slide file per page) but leaves charts blank and ignores rotated text; draw each chart from its own XML
  on top of that image. Open the file in PowerPoint once before it goes to a client.
- **Limits found**: wrapping is only estimated, so keep titles to two lines (about 110 characters) and table
  cells short (the script warns when the table pushes the guardrails into the takeaway). pptxgenjs has no bullet
  colour or per-point label colour, and writes folder entries that break OneDrive co-editing; the script's post-pass
  fixes all three.
