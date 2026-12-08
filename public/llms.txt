# Pane

> Open-source (MIT) React UI for AI products and agents: components, blocks, animated illustrations and
> motion effects. Each piece is ONE self-contained .tsx file (its own CSS and tokens, light + dark, reduced motion,
> keyboard and screen reader support) with a built-in demo state so it works with no props, plus typed props for real data.

## How to use this catalog (for AI coding agents)

### Install

- Easiest, works in any React project (no shadcn needed): `curl -sO https://paneui.vercel.app/add.mjs && node add.mjs <slug> [<slug>…]`.
  It writes each piece to `src/components/...` (or `components/...`), creates `lib/utils.ts` if a piece needs it,
  checks the `@/` alias and prints the npm packages to install (usually `lucide-react`).
- In a project that already has shadcn set up (a `components.json`): `npx shadcn@latest add https://paneui.vercel.app/r/<slug>.json -y --overwrite`.
  `--overwrite` is needed because Pane's `lib/utils.ts` (clsx + tailwind-merge) replaces shadcn's `export { cn } from "cn"`;
  without it the CLI stops at an overwrite prompt even with `-y` and writes nothing. It also overwrites piece files you edited,
  so re-add a customised piece with care. Without `components.json` the shadcn CLI stops at an interactive prompt – use add.mjs instead.
- No project yet? `npx shadcn@latest init -t vite -b radix -p nova -n <app> -y --no-monorepo && cd <app>` creates Vite + React +
  Tailwind v4 + shadcn with no prompts (`-b` picks the component library and `-p` the preset, the two questions init would
  otherwise ask). The template already points `@/` at `src/` in vite.config.ts and tsconfig.
- Glass outside the Pane site: `add.mjs` writes the Glass tokens to `pane-tokens.css` (import it once) and `components/glass-defs.tsx`
  for any piece that needs them; render `<GlassDefs />` once and set `data-style="glass"` on `<html>`.
- By hand: fetch `https://paneui.vercel.app/r/<slug>.json` and write `files[0].content` to `<src>/` + `files[0].target`.

### Project prerequisites

- React 19 + react-dom. Many pieces use `lucide-react`. About half import `cn` from `@/lib/utils`.
- The `@/` import alias must resolve to your source folder in BOTH the bundler and TypeScript:
  tsconfig `"paths": { "@/*": ["./src/*"] }` and (Vite) `resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } }`.
  (`__dirname` is undefined in an ES-module Vite config; use `import.meta.dirname`.)
- Pieces ship their own CSS (a `<style>` tag inside the file) – Tailwind is NOT required, and you don't need the demos.

### Theming

- Dark mode: pieces switch when an ancestor has the class `dark` or `data-theme="dark"`. To follow the OS, add to your entry file:
  `const mq = matchMedia('(prefers-color-scheme: dark)'); const sync = () => document.documentElement.classList.toggle('dark', mq.matches); sync(); mq.addEventListener('change', sync)`.
- Brand colour: illustrations, motion pieces and many blocks take an `accent` prop – pass a CSS colour or a variable (`accent="var(--brand)"`).
  Every piece also exposes tokens on its root (`--<prefix>-accent`, `-ink`, `-surface`, `-font`, `-ease`). Override them with a selector
  at least as specific as the piece's own dark rule, e.g. `html .aia, html.dark .aia { --aia-accent: #4f46e5; }` – a plain `.aia {}` loses in dark mode.
- Type: set `--pane-font` on `:root` to change the font of every piece at once (a piece's own `--<prefix>-font` still wins).
  The prefix is the root class of the piece (open the file – it's the first selector in its CSS).
- Tailwind v4: pieces' CSS is unlayered, so it beats Tailwind utilities (which live in `@layer`). Put layout classes on a wrapper
  element around the piece instead of on the piece itself.

### Behaviour

- Every piece works with no props (built-in demo content/simulation). Pass your real content through props – read the file's exported types.
- Some pieces start their animation when they mount (e.g. `ai-answer`, `thinking-state`). Below the fold, mount them when they scroll
  into view (an IntersectionObserver gate) so people see the motion. Illustrations and motion pieces already wait until visible.
- Live preview of every piece: https://paneui.vercel.app/#/<slug>
- Skill (house style, build method, glass recipe – follow it when you compose pages): https://paneui.vercel.app/skills/pane.md

## The playbook (read before designing anything)

Pane is also the owner's playbook for agentic work: one markdown guide per craft. Start with the index, then read the guide
for the job in front of you. Over MCP: `get_guide` with the topic. Over HTTP: https://paneui.vercel.app/skills/pane/<topic>.md. On the site: https://paneui.vercel.app/#/playbook.

- `playbook` – the index: every guide in one line: https://paneui.vercel.app/skills/pane/playbook.md
- `look` – tokens, type, one easing, motion with a job, art: https://paneui.vercel.app/skills/pane/look.md
- `build` – how a piece is made and the done-checklist: https://paneui.vercel.app/skills/pane/build.md
- `glass` – the Liquid Glass recipe: https://paneui.vercel.app/skills/pane/glass.md
- `instrument` – the Instrument kit look: https://paneui.vercel.app/skills/pane/instrument.md
- `hand-drawn` – canvas art drawn with pastel, crayon and pencil, and the emotion-brief prompt: https://paneui.vercel.app/skills/pane/hand-drawn.md
- `landing` – a product landing page from the landing sections, copy rules, the slop list: https://paneui.vercel.app/skills/pane/landing.md
- `presentations` – decks: the page system, one message per slide, the slide pieces: https://paneui.vercel.app/skills/pane/presentations.md
- `explainers` – reports, handoffs and explainer pages: visual first, details on click, the Learn layer: https://paneui.vercel.app/skills/pane/explainers.md
- `sound` – UI sounds and film sound: cues, layering, loudness: https://paneui.vercel.app/skills/pane/sound.md
- `video` – product and explainer films in Remotion: beat grid, cursor and callouts, render and measure: https://paneui.vercel.app/skills/pane/video.md
- `spreadsheets` – Excel growth models and work plans behind a deck: inputs to outputs, scenario switch, checks, Gantt: https://paneui.vercel.app/skills/pane/spreadsheets.md
- `prototypes` – clickable mock-ups and design-options pages: one HTML file or a Pane app, labelled sample data, scripted states: https://paneui.vercel.app/skills/pane/prototypes.md
- `icons` – app icons, tab icons and marks: options drawn in code, judged at 16 px first, the whole file set: https://paneui.vercel.app/skills/pane/icons.md
- `agentic-work` – how the owner runs agents: splitting a job, worker briefs, checking results, the handoff, git rules: https://paneui.vercel.app/skills/pane/agentic-work.md

## Recipes (which pieces fit which page)

- **A whole product:** start from a Meridian screen that matches the job – `mission-control` (multi-agent ops),
  `research-desk` (reports with sources), `agent-workbench` (co-editing with an agent), `eval-lab` (model evals), `task-tracker` (board/list/timeline),
  `ops-dashboard` (business KPIs), `accounting` (reconcile, invoices, ledger, P&L), `finance` (cash runway, budgets, spend). Each is one file:
  keep its rail and top bar, replace the content with your data. Kit: `instrument-shell`, `instrument-form`, `spec-table`, `readout-bar`,
  `instrument-hero`, `instrument-pricing`, `provenance-trail`, `confidence-dither`, `run-scrubber`, `token-scope`.
- **Landing page:** hero = `dither-field` or `gradient-floor` or `grid-background` behind `text-reveal`; or an illustration like `neural-panels` or `data-flow`.
  How it works = `pipeline-steps` or `step-cards`. Integrations = `integration-beam` or `logo-cluster`. Product demo = an AI block
  (`ai-answer`, `ai-chat`, `agent-orchestrator`). Social proof = `logo-marquee`, `testimonial-wall`. Pricing numbers = `number-ticker`. Buttons = `button`.
- **AI chat app:** `ai-chat` (full block) or compose `chat-composer` / `ai-composer` + `ai-answer` + `thinking-state` + `tool-call-card` + `message-actions`;
  side assistant = `ai-side-panel`; model choice = `model-picker`; usage = `usage-meter`; reasoning that resolves into the answer = `thought-stack`; reasoning effort = `effort-sentence`.
- **Agent product:** `agent-orchestrator`, `agent-tasks`, `agent-approvals`, `agent-routines`, `agent-plan`, `approval-card`, `action-drum` (confirm an irreversible action), `odometer` (background progress that stops on what needs you), `fill-in` (a clarifying question mid-task), `undo-countdown` (undo window after an agent acts), `plan-words` (edit a plan before it runs), `same-page` (handoff between agents), `tool-headline` (tool in use right now), `scope-words` (grant access), `merge-range` (parallel sub-agents merge), `steer-swap` (redirect a run), `pulled-focus` (catch up after a break), `run-health` (how a recurring run has been doing).
- **Coding agent:** `diff-review` (accept or reject an agent's hunks, then apply), `terminal-transcript` (its shell session as command blocks), `change-tree` (the files it touched).
- **Analytics / data:** KPI numbers with `number-ticker`, charts `sunburst`, `sankey-flow`, `streamgraph`, `treemap`, `race-bar-chart`, `realtime-stream`,
  tables `data-grid`; blocks `cohort-retention`, `mrr-waterfall`, `usage-forecast`, `journey-flow`.
- **Dashboard:** `range-bar` (the range, comparison and filters above it), `metric-card` (KPIs that say why they moved; its `MetricGrid` lays several out), `plain-charts` (line, area, bar, combo, donut), `breakdown-list` (how a total splits, with a limit).
- **App chrome & polish:** `command-menu`, `dock`, `morph-nav`, `toaster`, `notification-stack`, `segmented-control`, `glass-*`, empty states (`empty-calendar`, `ghosted-chat`).

## Originals

- **Action Drum** (`action-drum`, component) – Confirm an agent's action by rolling a drum of verbs – Discard, Hold, Send – until the one you mean settles under the highlight. Tags: agent, approval, picker, scroll, keyboard. File: `components/ui/action-drum.tsx`. Install: `node add.mjs action-drum`
- **Odometer** (`odometer`, component) – A background agent's progress as one big rolling count that stops on the number it needs you to check. Tags: agent, progress, text-effect, kpi, feedback. File: `components/ui/odometer.tsx`. Install: `node add.mjs odometer`
- **Thought Stack** (`thought-stack`, component) – Reasoning steps dealt as a deck of cards; the answer springs forward on top with the steps tucked underneath. Tags: chat, reasoning, card, streaming, morph. File: `components/ui/thought-stack.tsx`. Install: `node add.mjs thought-stack`
- **Fill In** (`fill-in`, component) – The agent stops mid-sentence at a blank; the answer you tap lifts out of the options and lands in the sentence. Tags: agent, chat, prompt, feedback, text-effect. File: `components/ui/fill-in.tsx`. Install: `node add.mjs fill-in`
- **Effort Sentence** (`effort-sentence`, component) – How hard the model thinks, as one sentence: Think longer adds what it will do, and the seconds and price change in place. Tags: model, settings, text-effect, cost, toggle. File: `components/ui/effort-sentence.tsx`. Install: `node add.mjs effort-sentence`
- **Undo Countdown** (`undo-countdown`, component) – A big countdown to undo an agent's action; the word undo is the button, and the number becomes the count it moved. Tags: agent, feedback, notification, text-effect, kpi. File: `components/ui/undo-countdown.tsx`. Install: `node add.mjs undo-countdown`
- **Plan Words** (`plan-words`, component) – Before an agent starts, each step's last word is its control: Run, Ask first or Skip. At Go the words roll into live status. Tags: agent, approval, toggle, text-effect. File: `components/ui/plan-words.tsx`. Install: `node add.mjs plan-words`
- **Same Page** (`same-page`, component) – A handoff between agents as one document: the first agent's finding lifts out of its notes and becomes the opening line the next agent writes on from. Tags: agent, multi-agent, text-effect, streaming. File: `components/ui/same-page.tsx`. Install: `node add.mjs same-page`
- **Tool Headline** (`tool-headline`, component) – The tool an agent is using right now as a big headline; the verb turns past tense and shrinks into a receipt as the next tool takes over. Tags: agent, tool-call, text-effect, streaming. File: `components/ui/tool-headline.tsx`. Install: `node add.mjs tool-headline`
- **Scope Words** (`scope-words`, component) – Grant an agent access with three big words \u2013 Once, This task, Always \u2013 each with its consequence; the one you pick rises into the headline. Tags: agent, approval, picker, text-effect. File: `components/ui/scope-words.tsx`. Install: `node add.mjs scope-words`
- **Merge Range** (`merge-range`, component) – Parallel sub-agents report at different times; their three findings glide together into one answer, a range like $19\u2013$31. Tags: multi-agent, agent, kpi, text-effect. File: `components/ui/merge-range.tsx`. Install: `node add.mjs merge-range`
- **Steer Swap** (`steer-swap`, component) – Redirect a running agent: tap the other option and it grows into the headline while the old one shrinks into the row it left, with nothing lost. Tags: agent, toggle, text-effect, feedback. File: `components/ui/steer-swap.tsx`. Install: `node add.mjs steer-swap`
- **Pulled Focus** (`pulled-focus`, component) – Back from a break: finished work folds into one small row and the one thing that needs you swells into the headline. Tags: agent, notification, text-effect, feedback. File: `components/ui/pulled-focus.tsx`. Install: `node add.mjs pulled-focus`

## Overlays

- **Modal** (`modal`, component) – A dialog that grows out of the button that opened it, dims the page and returns focus when it closes. Tags: dialog, agent, approval. File: `components/ui/modal.tsx`. Install: `node add.mjs modal`
- **Popover** (`popover`, component) – A panel anchored to its trigger that flips to stay on screen and glides to the next trigger instead of closing. Tags: menu, dialog, hover. File: `components/ui/popover.tsx`. Install: `node add.mjs popover`
- **Tooltip** (`tooltip`, component) – A label with a shortcut that waits on the first hover, then shows instantly as you slide along a toolbar. Tags: hover, keyboard, feedback. File: `components/ui/tooltip.tsx`. Install: `node add.mjs tooltip`
- **Drawer** (`drawer`, component) – A sheet that follows the finger, rubber-bands past its edge, snaps between heights and leaves at the speed you flicked it. Tags: dialog, gesture, drag. File: `components/ui/drawer.tsx`. Install: `node add.mjs drawer`
- **Swipe Row** (`swipe-row`, component) – A list row you drag to reveal actions; a long swipe or a flick commits and the list closes the gap. Tags: gesture, drag, feedback. File: `components/ui/swipe-row.tsx`. Install: `node add.mjs swipe-row`
- **Hold to Confirm** (`hold-to-confirm`, component) – A button that fills while you hold it: the commit is slow, letting go cancels at once. Tags: button, approval, gesture. File: `components/ui/hold-to-confirm.tsx`. Install: `node add.mjs hold-to-confirm`

## Stage

- **Device Frames** (`device-frames`, component) – Browser and phone frames for product shots that scale a fixed stage and bleed off the card edge. Tags: screen, marketing, landing. File: `components/ui/device-frames.tsx`. Install: `node add.mjs device-frames`
- **Cursor Walkthrough** (`cursor-walkthrough`, motion effect) – A scripted cursor that moves, clicks, types and drags through any piece and holds on the result. Tags: pointer-follow, marketing, landing. File: `components/motion/cursor-walkthrough.tsx`. Install: `node add.mjs cursor-walkthrough`
- **Control Bento** (`control-bento`, block) – A bento of small live controls for a landing page, with one tile at a time demonstrated by a cursor. Tags: marketing, landing, toggle. File: `components/blocks/control-bento.tsx`. Install: `node add.mjs control-bento`
- **Overlay Atlas** (`overlay-atlas`, block) – Modal, popover, tooltip, toast, sheet and drawer side by side in one product window, each played on hover. Tags: dialog, menu, marketing. File: `components/blocks/overlay-atlas.tsx`. Install: `node add.mjs overlay-atlas`
- **Light Cards** (`light-cards`, block) – Numbered dark feature cards, each with light-painted art cropped by its edge that brightens on hover. Tags: card, landing, glow. File: `components/blocks/light-cards.tsx`. Install: `node add.mjs light-cards`

## Dashboard

- **Plain Charts** (`plain-charts`, component) – Everyday line, area, bar, combo and donut charts with one readout: a sentence above the plot that names the day, the value and the change. Tags: chart, dashboard, kpi, hover, keyboard, toggle. File: `components/ui/plain-charts.tsx`. Install: `node add.mjs plain-charts`
- **Metric Card** (`metric-card`, component) – A KPI card that says how the number moved in words; the underlined reason opens the ranked drivers in place, and the digits roll once when it changes. Tags: kpi, dashboard, card, chart, cost, toggle. File: `components/ui/metric-card.tsx`. Install: `node add.mjs metric-card`
- **Range Bar** (`range-bar`, component) – The bar above a dashboard as one editable sentence: range, comparison and filters are underlined phrases that open lists and a two-month calendar. Tags: picker, input, dashboard, keyboard, menu, morph. File: `components/ui/range-bar.tsx`. Install: `node add.mjs range-bar`
- **Run Health** (`run-health`, component) – How a recurring run has been doing: a quiet square per run or day, only failures in colour, and a sentence that reads the period under your cursor. Tags: agent, observability, timeline, dashboard, keyboard, evals. File: `components/ui/run-health.tsx`. Install: `node add.mjs run-health`
- **Breakdown List** (`breakdown-list`, component) – How a total splits into parts: one share bar and a ranked list that light up together, with a limit marker where only the overrun turns red. Tags: chart, ranking, cost, context, dashboard, hover. File: `components/ui/breakdown-list.tsx`. Install: `node add.mjs breakdown-list`

## Coding agents

- **Diff Review** (`diff-review`, component) – Review an agent's code changes hunk by hunk: A accepts, R rejects, J/K move, U undoes, while a big count goes down to a one-sentence verdict and Apply. Tags: approval, agent, keyboard, toggle, card, progress. File: `components/ui/diff-review.tsx`. Install: `node add.mjs diff-review`
- **Terminal Transcript** (`terminal-transcript`, component) – An agent's shell session as real command blocks: lines stream in and follow, stderr set apart, long output folds into a counted sentence, only failures in red. Tags: agent, streaming, tool-call, observability, keyboard, toggle. File: `components/ui/terminal-transcript.tsx`. Install: `node add.mjs terminal-transcript`
- **Change Tree** (`change-tree`, component) – The files an agent touched, as a tree of only changed paths: +42 −7 in type, a word for new, deleted or renamed, and an ink bar for size. Tags: hierarchy, agent, keyboard, tool-call, observability. File: `components/ui/change-tree.tsx`. Install: `node add.mjs change-tree`

## Landing

- **Landing Nav** (`landing-nav`, block) – The slim top bar: brand, a few centred links and one button. It gains a hairline once the page scrolls and folds into a menu when narrow. Tags: landing, marketing, menu, navigation, scroll. File: `components/blocks/landing-nav.tsx`. Install: `node add.mjs landing-nav`
- **Landing Hero** (`landing-hero`, block) – A split hero: two-tone headline, one sentence, two buttons and ticked proof, beside a dotted panel whose product mock plays once. Tags: hero, landing, marketing, media. File: `components/blocks/landing-hero.tsx`. Install: `node add.mjs landing-hero`
- **Landing Proof** (`landing-proof`, block) – Social proof without logos: big figures that count up once with a source line, and one or two quotes with initials. Tags: kpi, landing, marketing, social-proof. File: `components/blocks/landing-proof.tsx`. Install: `node add.mjs landing-proof`
- **Landing Steps** (`landing-steps`, block) – How it works as a real sequence: three cards whose small mocks play in order while a thin line fills under them. Tags: landing, marketing, onboarding, progress. File: `components/blocks/landing-steps.tsx`. Install: `node add.mjs landing-steps`
- **Landing Feature Rows** (`landing-feature-rows`, block) – Alternating feature rows: headline, paragraph and ticks on one side, a chat, report or list mock that plays on the other. Tags: chat, landing, marketing, media. File: `components/blocks/landing-feature-rows.tsx`. Install: `node add.mjs landing-feature-rows`
- **Landing Feature Grid** (`landing-feature-grid`, block) – Everything else it does, as a grid ruled by hairlines only: icon, title and two lines per cell, with one wide row to close. Tags: card, landing, marketing. File: `components/blocks/landing-feature-grid.tsx`. Install: `node add.mjs landing-feature-grid`
- **Landing Audience** (`landing-audience`, block) – Who it is for: two or three audience cards in one hairline frame, each with a promise, ticked points and a link. Tags: card, landing, marketing. File: `components/blocks/landing-audience.tsx`. Install: `node add.mjs landing-audience`
- **Landing Pricing** (`landing-pricing`, block) – Plan cards with a Monthly / Yearly switch that rolls each price once, or a teaser with one plan beside the copy. Tags: card, landing, marketing, pricing, toggle. File: `components/blocks/landing-pricing.tsx`. Install: `node add.mjs landing-pricing`
- **Landing FAQ** (`landing-faq`, block) – Heading on the left, questions on the right as an accordion that opens with one eased height change and arrow-key focus. Tags: keyboard, landing, marketing. File: `components/blocks/landing-faq.tsx`. Install: `node add.mjs landing-faq`
- **Landing CTA** (`landing-cta`, block) – The closing band: a dotted panel with a two-tone headline and two buttons, beside a setup checklist that ticks itself off. Tags: landing, marketing, onboarding. File: `components/blocks/landing-cta.tsx`. Install: `node add.mjs landing-cta`
- **Landing Footer** (`landing-footer`, block) – The quiet foot of the page: brand line, social icons as plain glyphs, titled link columns and a copyright line. Tags: landing, marketing, navigation. File: `components/blocks/landing-footer.tsx`. Install: `node add.mjs landing-footer`

## Slides

- **Slide Deck** (`slide-deck`, block) – Presenter for Pane slides: fit-to-stage, keyboard, overview grid, speaker notes, timer, fullscreen and live announcements. Tags: presentation, keyboard, navigation, progress, media. File: `components/blocks/slide-deck.tsx`. Install: `node add.mjs slide-deck`
- **Slide Cover** (`slide-cover`, block) – The first page of a deck: a kicker, a three-line title ending in the accent, two plain chips and a ringed graphic of rising bars that draws once. Tags: presentation, hero, marketing. File: `components/blocks/slide-cover.tsx`. Install: `node add.mjs slide-cover`
- **Slide Agenda** (`slide-agenda`, block) – The contents page as a lettered timeline of sections ending in Q&A; set one section active and the same page becomes its divider. Tags: presentation, navigation, timeline. File: `components/blocks/slide-agenda.tsx`. Install: `node add.mjs slide-agenda`
- **Slide Issue Tree** (`slide-issue-tree`, block) – The key question in a dark block, split into sub-questions and their hypotheses; status is a shape and a word, and one branch carries the accent. Tags: presentation, hierarchy, diagram. File: `components/blocks/slide-issue-tree.tsx`. Install: `node add.mjs slide-issue-tree`
- **Slide Executive Summary** (`slide-exec-summary`, block) – The page a senior reader keeps: the governing thought in a dark banner, situation, complication and question, three big numbers and key lines. Tags: presentation, kpi, card. File: `components/blocks/slide-exec-summary.tsx`. Install: `node add.mjs slide-exec-summary`
- **Slide Chart** (`slide-chart`, block) – A data page: column or bar chart drawn to scale with one highlighted bar, direct labels and one callout, beside tiles or one big stat. Tags: presentation, chart, ranking. File: `components/blocks/slide-chart.tsx`. Install: `node add.mjs slide-chart`
- **Slide Waterfall** (`slide-waterfall`, block) – Consulting deck page: a revenue bridge through four levers with the biggest highlighted, plus a current-path/target/upside scenario chart. Tags: presentation, chart, finance, forecast. File: `components/blocks/slide-waterfall.tsx`. Install: `node add.mjs slide-waterfall`
- **Slide Matrix** (`slide-matrix`, block) – A 2×2 page: labelled axes, four named quadrants with one highlighted, dots placed by score with labels that avoid each other, and takeaways. Tags: presentation, chart, diagram. File: `components/blocks/slide-matrix.tsx`. Install: `node add.mjs slide-matrix`
- **Slide Table** (`slide-table`, block) – A designed comparison table: options as rows, text and 0–4 rating dots as columns, one highlighted row and an optional strip of guardrails. Tags: presentation, table, ranking, comparison. File: `components/blocks/slide-table.tsx`. Install: `node add.mjs slide-table`
- **Slide Options** (`slide-options`, block) – Three strategic options side by side, rated with dots on the same criteria, cost and impact below, the recommended one ringed and a banner saying why. Tags: presentation, comparison, ranking. File: `components/blocks/slide-options.tsx`. Install: `node add.mjs slide-options`
- **Slide Roadmap** (`slide-roadmap`, block) – Three or four phases on a timeline that draws once, an investment card that splits the total in a thin bar, and the decisions needed now. Tags: presentation, timeline, progress, finance. File: `components/blocks/slide-roadmap.tsx`. Install: `node add.mjs slide-roadmap`
- **Slide Work Plan** (`slide-workplan`, block) – A Gantt of workstreams with owner initials in the bars, diamond milestones, a today line and one critical path in the accent. Tags: presentation, timeline, progress. File: `components/blocks/slide-workplan.tsx`. Install: `node add.mjs slide-workplan`
- **Slide Closing** (`slide-closing`, block) – The last page: Thank you and Questions in large type, a contact line, and the cover's ringed graphic cropped at the edge, so the talk ends where it began. Tags: presentation, marketing. File: `components/blocks/slide-closing.tsx`. Install: `node add.mjs slide-closing`
- **Slide Scorecard** (`slide-scorecard`, block) – An appendix page of KPIs: value against target, a sparkline with the target as a dashed hairline, status by shape and what the team is doing about it. Tags: presentation, kpi, progress, chart. File: `components/blocks/slide-scorecard.tsx`. Install: `node add.mjs slide-scorecard`

## Explainers

- **Report Tiles** (`report-tiles`, component) – One tile per area of a change with a before → after strip; a tile opens a small dialog with the problem, cause, fix, checks and a Learn note. Tags: docs, card, dialog, agent. File: `components/ui/report-tiles.tsx`. Install: `node add.mjs report-tiles`
- **Check Grid** (`check-grid`, component) – One square per check in labelled rows, with a sentence and summary bar for the result; state is shape, not colour, and a square opens how it was checked. Tags: docs, evals, progress, dialog, keyboard. File: `components/ui/check-grid.tsx`. Install: `node add.mjs check-grid`
- **Step Diagram** (`step-diagram`, component) – An architecture explainer that steps through one stage at a time: boxes and arrows from data, the active stage in the accent and its caption below. Tags: docs, diagram, graph, flow. File: `components/ui/step-diagram.tsx`. Install: `node add.mjs step-diagram`
- **Glossary Term** (`glossary-term`, component) – The Learn layer of a report: dotted terms in running text open a plain definition, where it appears and why it matters, plus the whole glossary as a list. Tags: docs, dialog, onboarding. File: `components/ui/glossary-term.tsx`. Install: `node add.mjs glossary-term`

## Sound

- **UI Sounds** (`ui-sounds`, component) – A sound kit synthesised in the browser: sounds by family with their waveform, master volume, mute, a short UI story and a WAV download per sound. Tags: sound, media, feedback, button. File: `components/ui/ui-sounds.tsx`. Install: `node add.mjs ui-sounds`

## Film

- **Kinetic Type** (`kinetic-type`, component) – Lines of display type slam in on the beat, rising out of a mask and opening from condensed to wide; one accent word and a quieter second line. Tags: film, text-effect, media. File: `components/ui/kinetic-type.tsx`. Install: `node add.mjs kinetic-type`
- **Cursor Callout** (`cursor-callout`, component) – A still product screen with a drawn cursor that glides, rests and presses; the detail that matters lifts out at 2× with a caption while the page dims. Tags: film, pointer-follow, media, marketing. File: `components/ui/cursor-callout.tsx`. Install: `node add.mjs cursor-callout`
- **Subtitle Track** (`subtitle-track`, component) – Burnt-in film subtitles from SRT in one or two languages, white with a thin edge, safe margins and two lines at most; exports parseSrt and toWebVtt. Tags: film, media, voice. File: `components/ui/subtitle-track.tsx`. Install: `node add.mjs subtitle-track`
- **Beat Timeline** (`beat-timeline`, component) – Plan a film on its 120 bpm grid: scenes and cues on a ruler of bars and beats, a draggable playhead, and the cue table copied as Markdown or cues.json. Tags: film, timeline, sound, scrub. File: `components/ui/beat-timeline.tsx`. Install: `node add.mjs beat-timeline`

## Chat

- **AI Answer** (`ai-answer`, component) – Streamed answer with source cards, citation previews, copy, stop, feedback and follow-ups. Tags: card, chat, feedback, retrieval, sources, streaming, text-effect. File: `components/ui/ai-answer.tsx`. Install: `node add.mjs ai-answer`
- **Thinking State** (`thinking-state`, component) – Working panel with a live timer, searched sources and steps that appear one by one. Tags: agent, loading, progress, reasoning, sources, timeline. File: `components/ui/thinking-state.tsx`. Install: `node add.mjs thinking-state`
- **Thinking Loader** (`thinking-loader`, component) – A small working pill that rolls through phases and settles on a check. Tags: chat, loading, morph, progress, reasoning, text-effect. File: `components/ui/thinking-loader.tsx`. Install: `node add.mjs thinking-loader`
- **Chat Composer** (`chat-composer`, component) – Prompt composer with a model menu, voice input, app connections and an approval request. Tags: approval, chat, input, menu, model, prompt, voice. File: `components/ui/chat-composer.tsx`. Install: `node add.mjs chat-composer`
- **Writing Assistant** (`writing-assistant`, component) – A small AI writing helper with suggestions, streamed replies and voice dictation. Tags: chat, input, prompt, streaming, text-effect, voice. File: `components/ui/writing-assistant.tsx`. Install: `node add.mjs writing-assistant`
- **Model Picker** (`model-picker`, component) – Model menu with speed, quality and cost bars, extended thinking and effort. Tags: chat, cost, menu, model, picker, reasoning, toggle. File: `components/ui/model-picker.tsx`. Install: `node add.mjs model-picker`
- **Message Actions** (`message-actions`, component) – Copy, retry, feedback and share under an assistant message. Tags: button, chat, feedback, hover, toggle. File: `components/ui/message-actions.tsx`. Install: `node add.mjs message-actions`
- **Tool Call Card** (`tool-call-card`, component) – One tool call with its arguments, a live status and the result folded in. Tags: agent, card, chat, loading, progress, tool-call. File: `components/ui/tool-call-card.tsx`. Install: `node add.mjs tool-call-card`
- **Approval Card** (`approval-card`, component) – An action the agent wants to take, waiting for you to approve or deny. Tags: agent, approval, button, card, chat, feedback. File: `components/ui/approval-card.tsx`. Install: `node add.mjs approval-card`
- **Permission Request** (`permission-request`, component) – An app asks for access – scopes, once or always, and a clear deny. Tags: agent, approval, button, card, dialog, toggle. File: `components/ui/permission-request.tsx`. Install: `node add.mjs permission-request`
- **Reaction Bar** (`reaction-bar`, component) – Reactions that count up and show who reacted. Tags: button, chat, feedback, hover, social-proof, toggle. File: `components/ui/reaction-bar.tsx`. Install: `node add.mjs reaction-bar`
- **Email Draft** (`email-draft`, component) – An AI-drafted email you can review, tweak and send. Tags: agent, card, chat, form, input, prompt. File: `components/ui/email-draft.tsx`. Install: `node add.mjs email-draft`
- **Comment Thread** (`comment-thread`, component) – A threaded discussion with replies, mentions and resolve. Tags: card, chat, comment, hover, input, social-proof. File: `components/ui/comment-thread.tsx`. Install: `node add.mjs comment-thread`

## Agents

- **Agent Plan** (`agent-plan`, component) – The agent's plan as steps that tick through, with sub-steps and edits. Tags: agent, card, dashboard, progress, reasoning, timeline. File: `components/ui/agent-plan.tsx`. Install: `node add.mjs agent-plan`
- **Decision Inbox** (`decision-inbox`, component) – Decisions the agents need from you, one at a time. Tags: agent, approval, button, card, feedback, notification. File: `components/ui/decision-inbox.tsx`. Install: `node add.mjs decision-inbox`
- **Change Summary** (`change-summary`, component) – What an agent changed, summarised with counts and details. Tags: agent, approval, card, feedback, table, tool-call. File: `components/ui/change-summary.tsx`. Install: `node add.mjs change-summary`
- **Progress Tracker** (`progress-tracker`, component) – A long task's progress with steps, ETA and live updates. Tags: agent, card, loading, progress, realtime, timeline. File: `components/ui/progress-tracker.tsx`. Install: `node add.mjs progress-tracker`
- **Smart Recommendation** (`smart-recommendation`, component) – A suggestion from the assistant with its reason and one-click apply. Tags: agent, button, card, chat, feedback, reasoning. File: `components/ui/smart-recommendation.tsx`. Install: `node add.mjs smart-recommendation`
- **Tips Panel** (`tips-panel`, component) – Rotating tips and how-tos in a small dismissible panel. Tags: agent, button, card, feedback, notification, onboarding. File: `components/ui/tips-panel.tsx`. Install: `node add.mjs tips-panel`
- **Memory Panel** (`memory-panel`, component) – What the assistant remembers – grouped, searchable, editable, with pause and undo. Tags: agent, card, context, memory, search, settings, toggle. File: `components/ui/memory-panel.tsx`. Install: `node add.mjs memory-panel`

## AI blocks

- **MCP Servers** (`mcp-servers`, block) – The MCP servers behind an agent: what the enabled tools cost in context, connect or pause a server, switch single tools. Tags: agent, context, menu, settings, toggle, tool-call. File: `components/blocks/mcp-servers.tsx`. Install: `node add.mjs mcp-servers`
- **Eval Suite** (`eval-suite`, block) – Run a suite on a new version against its baseline: cases stream in, regressions and fixes are called out with the cases behind them. Tags: agent, dashboard, evals, feedback, progress, streaming, table. File: `components/blocks/eval-suite.tsx`. Install: `node add.mjs eval-suite`
- **Usage Forecast** (`usage-forecast`, block) – A billing period usage chart with a forecast cone and a draggable budget that dates the crossing. Tags: chart, cost, dashboard, drag, finance, forecast. File: `components/blocks/usage-forecast.tsx`. Install: `node add.mjs usage-forecast`
- **Agent Orchestrator** (`agent-orchestrator`, block) – A lead agent splits a goal into a plan, fans subtasks out to parallel lanes and merges the results. Tags: agent, dashboard, diagram, flow, multi-agent, progress, streaming. File: `components/blocks/agent-orchestrator.tsx`. Install: `node add.mjs agent-orchestrator`
- **AI Composer** (`ai-composer`, block) – Prompt box with attachments, @ mentions and / commands, a model and effort menu, and a send button ringed by the reply's progress. Tags: chat, input, keyboard, menu, model, progress, prompt. File: `components/blocks/ai-composer.tsx`. Install: `node add.mjs ai-composer`
- **Model Arena** (`model-arena`, block) – Blind side-by-side model comparison: one prompt, two streaming answers, a vote, then the reveal and a leaderboard. Tags: card, chat, evals, feedback, model, ranking, streaming. File: `components/blocks/model-arena.tsx`. Install: `node add.mjs model-arena`
- **Agent Tasks** (`agent-tasks`, block) – A home for background coding agents: start a task, watch it run, review and open a pull request. Tags: agent, app-shell, approval, board, dashboard, progress, streaming. File: `components/blocks/agent-tasks.tsx`. Install: `node add.mjs agent-tasks`
- **AI Chat** (`ai-chat`, block) – Full chat card: streamed markdown, folding reasoning, tool chips, cited sources, chat and model menus, edit and retry into versions. Tags: chat, menu, model, reasoning, sources, streaming, tool-call. File: `components/blocks/ai-chat.tsx`. Install: `node add.mjs ai-chat`
- **Agent Approvals** (`agent-approvals`, block) – One approval card: the waiting tool call, its reason and arguments, and approve, deny or always allow. Tags: agent, approval, button, card, dialog, feedback, tool-call. File: `components/blocks/agent-approvals.tsx`. Install: `node add.mjs agent-approvals`
- **Document Extract** (`document-extract`, block) – A model reads a document into typed fields: values fill in, hovering one lights its source on the page, low-confidence ones wait for review. Tags: card, feedback, form, hover, media, retrieval, streaming, upload. File: `components/blocks/document-extract.tsx`. Install: `node add.mjs document-extract`
- **Agent Routines** (`agent-routines`, block) – Scheduled agents in one card: schedule, next run countdown, run history, run now and edit in place. Tags: agent, button, card, progress, settings, timeline, toggle. File: `components/blocks/agent-routines.tsx`. Install: `node add.mjs agent-routines`
- **AI Side Panel** (`ai-side-panel`, block) – An assistant docked beside a page: ask about the page or a selection, review each edit as a word diff, apply it with a tint sweep and undo it. Tags: agent, app-shell, approval, chat, context, feedback, streaming. File: `components/blocks/ai-side-panel.tsx`. Install: `node add.mjs ai-side-panel`
- **Knowledge Base** (`knowledge-base`, block) – Sources moving through parse, chunk, embed and index, then a retrieval test that shows which chunks come back, with rerank and settings. Tags: dashboard, progress, retrieval, search, settings, sources, upload. File: `components/blocks/knowledge-base.tsx`. Install: `node add.mjs knowledge-base`
- **Agent Memory** (`agent-memory`, block) – A full memory card: capacity meter, switches, filters, search, captured notes, inline edit and forget with undo. Tags: agent, card, form, memory, search, settings, toggle. File: `components/blocks/agent-memory.tsx`. Install: `node add.mjs agent-memory`
- **Prompt Studio** (`prompt-studio`, block) – Edit, test and ship a prompt template: variable chips with sample values, a test run on the chosen model, and versions to compare and promote. Tags: app-shell, evals, form, model, prompt, settings, streaming. File: `components/blocks/prompt-studio.tsx`. Install: `node add.mjs prompt-studio`

## Building blocks

- **Command Menu** (`command-menu`, component) – ⌘K palette with groups, search, shortcuts and nested pages. Tags: app-shell, dialog, keyboard, menu, navigation, search. File: `components/ui/command-menu.tsx`. Install: `node add.mjs command-menu`
- **Combobox** (`combobox`, component) – Searchable select with keyboard navigation and multi-select. Tags: form, input, keyboard, menu, picker, search. File: `components/ui/combobox.tsx`. Install: `node add.mjs combobox`
- **Segmented Control** (`segmented-control`, component) – Options in a row with a thumb that glides to the selection. Tags: button, gesture, hover, picker, tabs, toggle. File: `components/ui/segmented-control.tsx`. Install: `node add.mjs segmented-control`
- **OTP Input** (`otp-input`, component) – One-time code boxes with paste, auto-advance and a verify state. Tags: feedback, form, input, keyboard, progress. File: `components/ui/otp-input.tsx`. Install: `node add.mjs otp-input`
- **Dot Matrix Number** (`dot-matrix-number`, component) – Numbers drawn in dots that morph between values, with a glass vitals card. Tags: dashboard, glass, hero, kpi, morph, text-effect. File: `components/ui/dot-matrix-number.tsx`. Install: `node add.mjs dot-matrix-number`
- **Toaster** (`toaster`, component) – Stacked toasts that expand on hover, swipe away and track promises. Tags: feedback, gesture, hover, loading, notification, progress. File: `components/ui/toaster.tsx`. Install: `node add.mjs toaster`
- **Notification Stack** (`notification-stack`, component) – A stack of notifications that fans out, groups and clears. Tags: app-shell, card, dashboard, gesture, hover, notification. File: `components/ui/notification-stack.tsx`. Install: `node add.mjs notification-stack`
- **Dropzone** (`dropzone`, component) – Drag-and-drop upload with per-file progress, errors and remove. Tags: drag, feedback, form, progress, upload. File: `components/ui/dropzone.tsx`. Install: `node add.mjs dropzone`
- **Usage Meter** (`usage-meter`, component) – Credits and limits as meters that fill, with a reset date. Tags: card, cost, dashboard, kpi, progress, settings. File: `components/ui/usage-meter.tsx`. Install: `node add.mjs usage-meter`
- **Button** (`button`, component) – Variants, sizes, icons and a loading state. Tags: button, feedback, form, loading, marketing. File: `components/ui/button.tsx`. Install: `node add.mjs button`
- **Filter Menu** (`filter-menu`, component) – Add, edit and clear filters from one menu. Tags: dashboard, form, menu, picker, search, table. File: `components/ui/filter-menu.tsx`. Install: `node add.mjs filter-menu`
- **Profile Menu** (`profile-menu`, component) – Account menu with workspace switcher, theme and sign out. Tags: app-shell, menu, navigation, picker, settings, toggle. File: `components/ui/profile-menu.tsx`. Install: `node add.mjs profile-menu`

## Blocks

- **Logo Marquee** (`logo-marquee`, block) – The endless 'Trusted by' strip that eases to a stop on hover and scrubs with inertia. Tags: hover, landing, marketing, scroll, scrub, social-proof. File: `components/blocks/logo-marquee.tsx`. Install: `node add.mjs logo-marquee`
- **Dither Cards** (`dither-cards`, block) – Editorial cards with dithered ASCII art, task bars and live deltas, gliding sideways. Tags: card, dither, gesture, kpi, landing, marketing, scroll. File: `components/blocks/dither-cards.tsx`. Install: `node add.mjs dither-cards`
- **Testimonial Wall** (`testimonial-wall`, block) – Columns of testimonials scrolling at different speeds. Tags: card, hover, landing, marketing, scroll, social-proof. File: `components/blocks/testimonial-wall.tsx`. Install: `node add.mjs testimonial-wall`
- **Market Terminal** (`market-terminal`, block) – Candlestick chart with moving averages and zoom, a live watchlist and an order ticket – plug in real market data. Tags: chart, dashboard, finance, form, keyboard, realtime, table. File: `components/blocks/market-terminal.tsx`. Install: `node add.mjs market-terminal`
- **Journey Flow** (`journey-flow`, block) – A Sankey of paths from first visit to paid: ribbons morph by channel and trace a step's cohort on hover. Tags: chart, dashboard, diagram, flow, hover, kpi, morph. File: `components/blocks/journey-flow.tsx`. Install: `node add.mjs journey-flow`
- **MRR Waterfall** (`mrr-waterfall`, block) – An MRR bridge of floating bars that morph by period and open the accounts behind each move. Tags: chart, dashboard, finance, hover, kpi, morph, table. File: `components/blocks/mrr-waterfall.tsx`. Install: `node add.mjs mrr-waterfall`
- **Cohort Retention** (`cohort-retention`, block) – A cohort retention triangle that morphs into retention curves and rewashes by segment. Tags: chart, dashboard, hover, kpi, morph, table, timeline. File: `components/blocks/cohort-retention.tsx`. Install: `node add.mjs cohort-retention`

## Showpieces

- **Dock** (`dock`, component) – Magnifying dock: tiles swell with pointer distance on springs, a gliding label, running dots, badges, launch bounce and keyboard. Tags: app-shell, hover, landing, menu, navigation, pointer-follow. File: `components/ui/dock.tsx`. Install: `node add.mjs dock`
- **Morph Nav** (`morph-nav`, component) – Site navigation that morphs one surface into rich dropdown panels, search and a compact state, with a gliding highlight. Tags: hover, landing, marketing, menu, morph, navigation, search. File: `components/ui/morph-nav.tsx`. Install: `node add.mjs morph-nav`
- **Orbit Menu** (`orbit-menu`, component) – Press a round button and its actions swirl out in an arc; drag to an action and release, or tap to keep it open. Tags: app-shell, button, drag, gesture, menu, morph. File: `components/ui/orbit-menu.tsx`. Install: `node add.mjs orbit-menu`
- **Holo Card** (`holo-card`, component) – A member card that leans toward the pointer with holographic foil, glitter and glare, and flips to its back. Tags: 3d, card, glow, hover, landing, pointer-follow. File: `components/ui/holo-card.tsx`. Install: `node add.mjs holo-card`
- **Glass Menu** (`glass-menu`, component) – Frosted action menu: the trigger morphs into the panel on a spring, a highlight pill glides between rows, one in-place submenu. Tags: app-shell, glass, hover, keyboard, menu, morph. File: `components/ui/glass-menu.tsx`. Install: `node add.mjs glass-menu`
- **Glass Tab Bar** (`glass-tabbar`, component) – Floating liquid-glass tab bar that refracts the feed behind it, with a draggable lens, a search bubble and a compact state on scroll. Tags: app-shell, drag, glass, navigation, scroll, search, tabs. File: `components/ui/glass-tabbar.tsx`. Install: `node add.mjs glass-tabbar`
- **Glass Card** (`glass-card`, component) – Photo card with a glass info panel: pointer-following rim highlight, tilt, and a tap that morphs the panel into a detail sheet. Tags: 3d, card, glass, media, morph, pointer-follow. File: `components/ui/glass-card.tsx`. Install: `node add.mjs glass-card`
- **Glass Segmented** (`glass-segmented`, component) – Glass segmented control with a liquid drop that stretches between segments and can be dragged and flung. Tags: drag, gesture, glass, morph, settings, tabs, toggle. File: `components/ui/glass-segmented.tsx`. Install: `node add.mjs glass-segmented`
- **Control Center** (`control-center`, component) – Quick-settings glass panel: tiles that morph into detail, a duration dial and rubber-banded meters. Tags: app-shell, dashboard, drag, glass, morph, settings, toggle. File: `components/ui/control-center.tsx`. Install: `node add.mjs control-center`
- **Action Morph** (`action-morph`, component) – A floating button that springs into a quick-action menu, then an inline composer, and folds back with a check. Tags: app-shell, button, form, input, menu, morph. File: `components/ui/action-morph.tsx`. Install: `node add.mjs action-morph`
- **Share Sheet** (`share-sheet`, component) – A Share button that springs open into a panel with copy link, access level, channels and people to send to. Tags: app-shell, button, dialog, form, menu, morph. File: `components/ui/share-sheet.tsx`. Install: `node add.mjs share-sheet`
- **Sheet Stack** (`sheet-stack`, component) – Nested sheets that stack with depth, drag to dismiss, and become stacked dialogs on wide screens. Tags: app-shell, dialog, drag, gesture, screen. File: `components/ui/sheet-stack.tsx`. Install: `node add.mjs sheet-stack`
- **Time Dial** (`time-dial`, component) – A 24-hour rotary dial: spin one knob and every office rides its own ring at its local time, with working hours shaded and a rolling readout. Tags: dashboard, drag, gesture, map, picker, settings, timeline. File: `components/ui/time-dial.tsx`. Install: `node add.mjs time-dial`
- **Date Reel** (`date-reel`, component) – iOS-style 3D wheel picker for day and time: curved drums, momentum, rubber-band ends, a glass lens and quick picks. Tags: 3d, drag, form, gesture, glass, picker, scroll. File: `components/ui/date-reel.tsx`. Install: `node add.mjs date-reel`
- **Activity Rings** (`activity-rings`, component) – Daily goals as tick rings that sweep, count up and trace a second lap past 100%, with a week picker. Tags: chart, dashboard, finance, kpi, progress, scrub. File: `components/ui/activity-rings.tsx`. Install: `node add.mjs activity-rings`
- **Slot Text** (`slot-text`, component) – Text and numbers that spin into their new value on staggered slot-machine reels. Tags: dashboard, kpi, marketing, morph, text-effect. File: `components/ui/slot-text.tsx`. Install: `node add.mjs slot-text`
- **Now Playing** (`now-playing`, component) – A mini player that grows into the full player in one continuous morph, with generated artwork, a waveform scrubber and pull-down to close. Tags: app-shell, drag, gesture, media, morph, scrub. File: `components/ui/now-playing.tsx`. Install: `node add.mjs now-playing`
- **Voice Recorder** (`voice-recorder`, component) – Voice notes: tap the mic into a live scrolling waveform, review and scrub, then send the take into the thread. Simulated by default, real microphone on request. Tags: chat, gesture, media, morph, scrub, upload, voice. File: `components/ui/voice-recorder.tsx`. Install: `node add.mjs voice-recorder`
- **Mega Menu Morph** (`mega-menu-morph`, component) – A site header whose menus share one floating panel that morphs between them, with hover intent, a safe triangle and an accordion sheet when narrow. Tags: hover, landing, marketing, menu, morph, navigation. File: `components/ui/mega-menu-morph.tsx`. Install: `node add.mjs mega-menu-morph`

## Charts

- **Sunburst** (`sunburst`, component) – A hierarchy in rings: click a segment and every arc swings around it as the new centre, with a breadcrumb back and a rolling total. Tags: chart, dashboard, diagram, hierarchy, hover, morph. File: `components/ui/sunburst.tsx`. Install: `node add.mjs sunburst`
- **Sankey Flow** (`sankey-flow`, component) – Flows between stages as ribbons with drifting particles; hover any node or ribbon to pour its share through the whole journey. Tags: chart, dashboard, diagram, flow, graph, hover, particles. File: `components/ui/sankey-flow.tsx`. Install: `node add.mjs sankey-flow`
- **Streamgraph** (`streamgraph`, component) – Layered streams on a wiggle baseline that morph between ranges, with a layer you can isolate and read week by week. Tags: chart, dashboard, gradient, hover, morph, timeline. File: `components/ui/streamgraph.tsx`. Install: `node add.mjs streamgraph`
- **Radar Chart** (`radar-chart`, component) – Two or three profiles on one web: shapes morph when you swap a profile, and a sweep across the axes compares values in place. Tags: chart, dashboard, evals, hover, morph, scrub. File: `components/ui/radar-chart.tsx`. Install: `node add.mjs radar-chart`
- **Funnel Chart** (`funnel-chart`, component) – A conversion funnel as one smooth tapered band with drop-off at every step, a device split and dots streaming through. Tags: chart, dashboard, flow, kpi, marketing, particles. File: `components/ui/funnel-chart.tsx`. Install: `node add.mjs funnel-chart`
- **Realtime Stream** (`realtime-stream`, component) – A live latency feed on a canvas: it scrolls at the display rate, holds still on hover to read, and pops a marker on every anomaly. Tags: chart, dashboard, hover, observability, realtime, timeline. File: `components/ui/realtime-stream.tsx`. Install: `node add.mjs realtime-stream`
- **Treemap** (`treemap`, component) – A squarified treemap: click a tile and the view zooms into it, with a breadcrumb back and a measure switch that morphs every tile. Tags: chart, cost, dashboard, diagram, hierarchy, hover, morph. File: `components/ui/treemap.tsx`. Install: `node add.mjs treemap`
- **Ridgeline** (`ridgeline`, component) – Overlapping distributions, one ridge per group: hover lifts a ridge and reads its quartiles, switching datasets morphs every curve. Tags: chart, dashboard, evals, gradient, hover, morph. File: `components/ui/ridgeline.tsx`. Install: `node add.mjs ridgeline`
- **Race Bar Chart** (`race-bar-chart`, component) – A ranking over time: bars overtake on springs, values count up, and a timeline you can play or scrub. Tags: chart, dashboard, morph, physics, ranking, scrub, timeline. File: `components/ui/race-bar-chart.tsx`. Install: `node add.mjs race-bar-chart`
- **Data Grid** (`data-grid`, component) – A virtualised grid for thousands of rows: sort, resize columns, select ranges and read trends in inline sparkline cells. Tags: app-shell, chart, dashboard, drag, keyboard, scroll, table. File: `components/ui/data-grid.tsx`. Install: `node add.mjs data-grid`

## AI concepts

- **Data Flow** (`data-flow`, illustration) – Sources feed a processing core with a live count: hollow dots turn into solid squares and fan out to destinations. Tags: diagram, flow, graph, landing, marketing, particles. File: `components/illustrations/data-flow.tsx`. Install: `node add.mjs data-flow`
- **Payment Flow** (`payment-flow`, illustration) – A card tap travels processor, network and bank and back approved, then settlement runs a second rail and the balance counts up. Tags: diagram, finance, flow, landing, marketing, timeline. File: `components/illustrations/payment-flow.tsx`. Install: `node add.mjs payment-flow`
- **Prompt Cache** (`prompt-cache`, illustration) – Requests share a prefix: it is written once, read back on later requests, and the cost and time saved add up. Tags: context, cost, diagram, flow, prompt, timeline. File: `components/illustrations/prompt-cache.tsx`. Install: `node add.mjs prompt-cache`
- **Vector Search** (`vector-search`, illustration) – Documents fold into points on an embedding plane, a query lands, a signal hops the index and a ring lights the nearest matches. Tags: diagram, graph, map, model, retrieval, search. File: `components/illustrations/vector-search.tsx`. Install: `node add.mjs vector-search`
- **Multi-Region Failover** (`multi-region-failover`, illustration) – Requests stream through a load balancer to two regions; one fails, traffic shifts, it recovers and rebalances. Tags: diagram, flow, landing, map, observability, realtime. File: `components/illustrations/multi-region-failover.tsx`. Install: `node add.mjs multi-region-failover`
- **Agent Loop** (`agent-loop`, illustration) – A head circles gather, act and verify while tool calls and checks land and the context grows. Tags: agent, context, diagram, flow, reasoning, tool-call. File: `components/illustrations/agent-loop.tsx`. Install: `node add.mjs agent-loop`
- **Mixture of Experts** (`mixture-of-experts`, illustration) – A router scores each token, sends it to its top experts and merges their outputs. Tags: diagram, flow, graph, model, ranking. File: `components/illustrations/mixture-of-experts.tsx`. Install: `node add.mjs mixture-of-experts`
- **Speculative Decoding** (`speculative-decoding`, illustration) – A small draft model guesses ahead, the large model checks the guesses in one pass. Tags: diagram, flow, model, streaming, timeline. File: `components/illustrations/speculative-decoding.tsx`. Install: `node add.mjs speculative-decoding`
- **Reasoning Tree** (`reasoning-tree`, illustration) – Tree search over thoughts: score, prune, expand, then draw the best path to the answer. Tags: agent, diagram, graph, hierarchy, reasoning. File: `components/illustrations/reasoning-tree.tsx`. Install: `node add.mjs reasoning-tree`
- **Agent Timeline** (`agent-timeline`, illustration) – One orchestrated run on a shared time axis, with handoffs and a live token and cost counter. Tags: agent, cost, diagram, multi-agent, observability, timeline. File: `components/illustrations/agent-timeline.tsx`. Install: `node add.mjs agent-timeline`

## Illustrations

- **Pastel Harbor** (`pastel-harbor`, illustration) – A harbour at first light drawn in oil pastel and crayon strokes: cranes, a ferry's lamps and long reflections on the water. Tags: background, landing, paper. File: `components/illustrations/pastel-harbor.tsx`. Install: `node add.mjs pastel-harbor`
- **Pencil Greenhouse** (`pencil-greenhouse`, illustration) – A glass greenhouse after rain in coloured pencil and chalk: hatched leaves, wet panes and light falling through the roof. Tags: background, landing, paper. File: `components/illustrations/pencil-greenhouse.tsx`. Install: `node add.mjs pencil-greenhouse`
- **Chalk Observatory** (`chalk-observatory`, illustration) – A mountain observatory under a crowded night sky, drawn in chalk and pastel on dark paper. Tags: background, landing, paper. File: `components/illustrations/chalk-observatory.tsx`. Install: `node add.mjs chalk-observatory`
- **Dash Ribbon** (`dash-ribbon`, illustration) – Rows of rounded dashes following a rolling wave, with a run of light traced down one row. Tags: background, landing, flow. File: `components/illustrations/dash-ribbon.tsx`. Install: `node add.mjs dash-ribbon`
- **Light Form** (`light-form`, illustration) – A moth, orchid or fern drawn from hundreds of glowing strands with a chromatic fringe, breathing slowly. Tags: glow, background, landing. File: `components/illustrations/light-form.tsx`. Install: `node add.mjs light-form`
- **Gouache Lake** (`gouache-lake`, illustration) – A painted hillside and its reflection drawn from brush dabs, with a small boat leaving a wake. Tags: background, landing, paper. File: `components/illustrations/gouache-lake.tsx`. Install: `node add.mjs gouache-lake`
- **Golden Hills** (`golden-hills`, illustration) – Grassy hills lit by a low sun, a lone tree and a tiny walker, with cloud shadows drifting over. Tags: background, landing. File: `components/illustrations/golden-hills.tsx`. Install: `node add.mjs golden-hills`
- **Hatched Skies** (`hatched-skies`, illustration) – Clouds filled with fine vertical ticks drifting behind a headline. Tags: background, landing. File: `components/illustrations/hatched-skies.tsx`. Install: `node add.mjs hatched-skies`
- **Dash Burst** (`dash-burst`, illustration) – A ring of radial dashes sized by a metric around one big number, bursting outward from one sector. Tags: chart, kpi, landing. File: `components/illustrations/dash-burst.tsx`. Install: `node add.mjs dash-burst`
- **Column Cube** (`column-cube`, illustration) – An isometric block of columns cut open to show a coloured layer, with a scan that lifts the cells it finds. Tags: 3d, diagram, landing. File: `components/illustrations/column-cube.tsx`. Install: `node add.mjs column-cube`
- **Peek Icon** (`peek-icon`, illustration) – App icons where a character peeks in at an angle over a background that says what the app does. Tags: card, marketing. File: `components/illustrations/peek-icon.tsx`. Install: `node add.mjs peek-icon`
- **Neural Panels** (`neural-panels`, illustration) – Dithered terrain and a particle brain in calm editorial cards, with a typing log. Tags: 3d, agent, card, dither, landing, particles, streaming. File: `components/illustrations/neural-panels.tsx`. Install: `node add.mjs neural-panels`
- **Telemetry Board** (`telemetry-board`, illustration) – Dithered art bleeding past editorial panels, ticking telemetry and a glass vitals card. Tags: card, dashboard, dither, glass, kpi, observability, realtime. File: `components/illustrations/telemetry-board.tsx`. Install: `node add.mjs telemetry-board`
- **Integration Beam** (`integration-beam`, illustration) – Your product between the tools it connects, with light pulses along curved beams. Tags: diagram, flow, glow, landing, marketing. File: `components/illustrations/integration-beam.tsx`. Install: `node add.mjs integration-beam`
- **Pipeline Steps** (`pipeline-steps`, illustration) – A how-it-works pipeline that lights up step by step. Tags: diagram, flow, landing, marketing, progress, timeline. File: `components/illustrations/pipeline-steps.tsx`. Install: `node add.mjs pipeline-steps`
- **Step Cards** (`step-cards`, illustration) – Three scene cards that play in sequence: event, AI draft, review. Tags: agent, approval, card, landing, marketing, onboarding, timeline. File: `components/illustrations/step-cards.tsx`. Install: `node add.mjs step-cards`
- **Voice Orb** (`voice-orb`, illustration) – A sphere of dots that breathes, listens, thinks and speaks. Tags: 3d, agent, hero, loading, particles, streaming, voice. File: `components/illustrations/voice-orb.tsx`. Install: `node add.mjs voice-orb`
- **Agent Team** (`agent-team`, illustration) – A prompt types itself and branches out into a team of agents. Tags: agent, diagram, hierarchy, landing, multi-agent, prompt, streaming. File: `components/illustrations/agent-team.tsx`. Install: `node add.mjs agent-team`
- **Logo Cluster** (`logo-cluster`, illustration) – Your mark in the middle; logos bounce out of it and settle around it. Tags: diagram, hero, landing, marketing, physics, social-proof. File: `components/illustrations/logo-cluster.tsx`. Install: `node add.mjs logo-cluster`
- **Lead Sourcing** (`lead-sourcing`, illustration) – An AI tile linked to two tools with a shine running along the connection. Tags: agent, diagram, flow, glow, landing, marketing. File: `components/illustrations/lead-sourcing.tsx`. Install: `node add.mjs lead-sourcing`
- **Integration Grid** (`integration-grid`, illustration) – A honeycomb wall of app tiles that light up in ripples. Tags: background, glow, graph, hover, landing, marketing, social-proof. File: `components/illustrations/integration-grid.tsx`. Install: `node add.mjs integration-grid`
- **Project Flow** (`project-flow`, illustration) – A client task branching into subtasks, notes and roles. Tags: agent, board, diagram, flow, hierarchy, marketing. File: `components/illustrations/project-flow.tsx`. Install: `node add.mjs project-flow`
- **Team Invite** (`team-invite`, illustration) – A cursor drags a new teammate into the empty slot and they go online. Tags: card, drag, marketing, onboarding, pointer-follow, settings. File: `components/illustrations/team-invite.tsx`. Install: `node add.mjs team-invite`
- **Glow Keyboard** (`glow-keyboard`, illustration) – A chat input types itself over a glass keyboard on a glowing floor. Tags: chat, glass, glow, hero, input, keyboard, landing. File: `components/illustrations/glow-keyboard.tsx`. Install: `node add.mjs glow-keyboard`
- **Glow Cloud** (`glow-cloud`, illustration) – A cloud mascot that floats, looks around, blinks and winks when clicked. Tags: empty-state, feedback, glow, hero, morph, pointer-follow. File: `components/illustrations/glow-cloud.tsx`. Install: `node add.mjs glow-cloud`
- **Empty Calendar** (`empty-calendar`, illustration) – Calendar cards marked empty that fan out – an empty state. Tags: card, empty-state, hover, morph, timeline. File: `components/illustrations/empty-calendar.tsx`. Install: `node add.mjs empty-calendar`
- **Ghosted Chat** (`ghosted-chat`, illustration) – Unanswered messages marked as read – an empty state. Tags: card, chat, comment, empty-state, feedback. File: `components/illustrations/ghosted-chat.tsx`. Install: `node add.mjs ghosted-chat`
- **Tab Overload** (`tab-overload`, illustration) – Overlapping browser windows where the highlight follows the tab. Tags: card, hover, marketing, navigation, pointer-follow, tabs. File: `components/illustrations/tab-overload.tsx`. Install: `node add.mjs tab-overload`

## Motion

- **Grain Gradient** (`grain-gradient`, motion effect) – A smooth gradient field \u2013 orb, ring, band or wave \u2013 with fine grain so it never bands, exportable as an image. Tags: gradient, background, landing. File: `components/motion/grain-gradient.tsx`. Install: `node add.mjs grain-gradient`
- **Dither Field** (`dither-field`, motion effect) – A flowing noise field drawn as ordered-dither dots – a living background. Tags: background, dither, gradient, hero, landing, particles. File: `components/motion/dither-field.tsx`. Install: `node add.mjs dither-field`
- **Text Reveal** (`text-reveal`, motion effect) – Text that arrives word by word, each fading out of a soft blur. Tags: hero, landing, marketing, scroll, streaming, text-effect. File: `components/motion/text-reveal.tsx`. Install: `node add.mjs text-reveal`
- **Blur Crossfade** (`blur-crossfade`, motion effect) – Swap content through a soft blur while the box glides to its new size. Tags: card, feedback, morph, tabs, text-effect. File: `components/motion/blur-crossfade.tsx`. Install: `node add.mjs blur-crossfade`
- **Number Ticker** (`number-ticker`, motion effect) – Odometer numbers – every digit rolls to its new value. Tags: dashboard, finance, kpi, pricing, realtime, text-effect. File: `components/motion/number-ticker.tsx`. Install: `node add.mjs number-ticker`
- **Dither Image** (`dither-image`, motion effect) – Turn any image into ordered-dither dot art that assembles and drifts. Tags: dither, hero, landing, media, paper, particles. File: `components/motion/dither-image.tsx`. Install: `node add.mjs dither-image`
- **Gradient Text** (`gradient-text`, motion effect) – Letters cut from a liquid, ever-flowing gradient. Tags: fluid, gradient, hero, landing, marketing, text-effect. File: `components/motion/gradient-text.tsx`. Install: `node add.mjs gradient-text`
- **Shimmer Loader** (`shimmer-loader`, motion effect) – Skeleton blocks sharing one soft light sweep, then the content. Tags: card, chat, dashboard, loading, progress, streaming. File: `components/motion/shimmer-loader.tsx`. Install: `node add.mjs shimmer-loader`
- **Grid Background** (`grid-background`, motion effect) – A fine line grid that drifts slowly behind your content. Tags: app-shell, background, hero, landing, marketing, scroll. File: `components/motion/grid-background.tsx`. Install: `node add.mjs grid-background`
- **Gradient Floor** (`gradient-floor`, motion effect) – A blurred colour gradient that glows up from the bottom. Tags: background, fluid, glow, gradient, hero, landing. File: `components/motion/gradient-floor.tsx`. Install: `node add.mjs gradient-floor`

## Instrument

- **Provenance Trail** (`provenance-trail`, component) – An AI answer where every claim traces to its source, and unsupported ones say so. Tags: card, chat, hover, observability, reasoning, sources. File: `components/ui/provenance-trail.tsx`. Install: `node add.mjs provenance-trail`
- **Confidence Dither** (`confidence-dither`, component) – Model uncertainty drawn as dither density: bars, option distributions and per-token confidence. Tags: chart, dither, evals, hover, model, observability. File: `components/ui/confidence-dither.tsx`. Install: `node add.mjs confidence-dither`
- **Run Scrubber** (`run-scrubber`, component) – Scrub back and forth through an agent run like a tape, with its state at every moment. Tags: agent, drag, keyboard, observability, progress, scrub, timeline. File: `components/ui/run-scrubber.tsx`. Install: `node add.mjs run-scrubber`
- **Token Scope** (`token-scope`, component) – An oscilloscope for a live model stream: tokens per second, latency, stalls and tool calls. Tags: chart, cost, model, observability, realtime, streaming, tool-call. File: `components/ui/token-scope.tsx`. Install: `node add.mjs token-scope`
- **Readout Bar** (`readout-bar`, component) – A strip of key numbers that settle when they change, with deltas, tolerances and sparklines. Tags: chart, dashboard, kpi, observability, progress, realtime. File: `components/ui/readout-bar.tsx`. Install: `node add.mjs readout-bar`
- **Spec Table** (`spec-table`, component) – A precise data table: sorting, selection, dither score bars, sticky headers and a readout footer. Tags: dashboard, dither, evals, keyboard, ranking, table. File: `components/ui/spec-table.tsx`. Install: `node add.mjs spec-table`
- **Instrument Form** (`instrument-form`, component) – Form kit – fields, select, toggles, a ruler slider, stepper, sections and a save bar. Tags: drag, form, input, keyboard, picker, settings, toggle. File: `components/ui/instrument-form.tsx`. Install: `node add.mjs instrument-form`
- **Instrument Shell** (`instrument-shell`, block) – The app frame: a rail with a ruler nav, ⌘K search, breadcrumb and a gridded content area. Tags: app-shell, dashboard, keyboard, menu, navigation, search. File: `components/blocks/instrument-shell.tsx`. Install: `node add.mjs instrument-shell`
- **Instrument Hero** (`instrument-hero`, block) – An editorial landing hero with a live specimen plot and proof numbers. Tags: chart, hero, landing, marketing, social-proof, text-effect. File: `components/blocks/instrument-hero.tsx`. Install: `node add.mjs instrument-hero`
- **Instrument Pricing** (`instrument-pricing`, block) – Plans priced live from a usage ruler, with a comparison table that folds on mobile. Tags: cost, drag, landing, marketing, picker, pricing, table. File: `components/blocks/instrument-pricing.tsx`. Install: `node add.mjs instrument-pricing`

## Screens

Full app screens built from the pieces above; keep the rail and top bar, replace the content with your data.

- **Agent Run** (`agent-run`, screen) – One autonomous run: plan, tool calls, an approval it waits on and the draft as a diff. File: `components/screens/agent-run.tsx`. Install: `node add.mjs agent-run`. Preview: https://paneui.vercel.app/#/agent-run
- **Agent Chat** (`agent-chat`, screen) – Orchestrator chat with the agents at work and a brief to fill in beside it. File: `components/screens/agent-chat.tsx`. Install: `node add.mjs agent-chat`. Preview: https://paneui.vercel.app/#/agent-chat
- **Mission Control** (`mission-control`, screen) – Multi-agent ops: live throughput, agent lanes, a queue that needs a human, and the run log. File: `components/screens/mission-control.tsx`. Install: `node add.mjs mission-control`. Preview: https://paneui.vercel.app/#/mission-control
- **Research Desk** (`research-desk`, screen) – An agent writes a brief and every claim traces to its source. File: `components/screens/research-desk.tsx`. Install: `node add.mjs research-desk`. Preview: https://paneui.vercel.app/#/research-desk
- **Agent Workbench** (`agent-workbench`, screen) – Co-edit a doc with an agent: its cursor, tracked suggestions, margin notes and a tape to scrub. File: `components/screens/agent-workbench.tsx`. Install: `node add.mjs agent-workbench`. Preview: https://paneui.vercel.app/#/agent-workbench
- **Eval Lab** (`eval-lab`, screen) – Compare models on an eval suite, inspect regressions, then ship the candidate. File: `components/screens/eval-lab.tsx`. Install: `node add.mjs eval-lab`. Preview: https://paneui.vercel.app/#/eval-lab
- **Task Tracker** (`task-tracker`, screen) – Board, list and timeline for a project where some assignees are agents. File: `components/screens/task-tracker.tsx`. Install: `node add.mjs task-tracker`. Preview: https://paneui.vercel.app/#/task-tracker
- **Dashboard** (`ops-dashboard`, screen) – Business overview: KPIs, revenue with a forecast band, channels, products, regions and a funnel. File: `components/screens/ops-dashboard.tsx`. Install: `node add.mjs ops-dashboard`. Preview: https://paneui.vercel.app/#/ops-dashboard
- **Accounting** (`accounting`, screen) – Month-end close: reconcile with agent matches, invoices, a balanced ledger and the P&L. File: `components/screens/accounting.tsx`. Install: `node add.mjs accounting`. Preview: https://paneui.vercel.app/#/accounting
- **Finance** (`finance`, screen) – Cash runway with live scenarios, budget vs actual, flagged spend and subscriptions. File: `components/screens/finance.tsx`. Install: `node add.mjs finance`. Preview: https://paneui.vercel.app/#/finance

## Backdrop

- **Backdrop** (`backdrop`) – the stage illustrations sit on: plain, dots, halftone, grid, drift, floor, aurora, dither. File: `components/motion/backdrop.tsx`. Install: `npx shadcn@latest add https://paneui.vercel.app/r/backdrop.json`
