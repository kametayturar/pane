# Explainers – reports, handoffs and walkthrough pages

How the owner wants every report, verification, PR handoff or explainer page made: someone who never saw the
session can tell what was built, why, how, and that it works, without reading long text. **Visual first, details
on click.** A page is published as an Artifact and handed over as its link, never as a local file path. Use
invented companies in examples (Northwind, Harbor & Finch).

## The page, top to bottom

| Section | What it holds | Built with |
| --- | --- | --- |
| Header | One mono facts line (product · environment · date · commits or PR), a title that names the change, a two-sentence lede: what the user hit and what is different now. | plain HTML |
| At a glance | Three or four figures in large type, each with a one-line label ("312 overdue, now the same on three screens"). | `metric-card` or a stat row |
| What changed | One tile per area: a before → after strip, a mono path line, a title, one or two sentences. Long text opens in the popup. | `report-tiles` |
| The pieces or screens | Screenshots of every changed flow as normal-size thumbnails, grouped, each opening full screen with its caption. Before/after wherever a before exists. | thumbnails + viewer |
| Architecture | For a big change: the whole pipeline end to end with the change marked, the changed part before and after, and a sequence of the key interaction. Each steps through one stage at a time. | `step-diagram` |
| Checks | One square per check, grouped by area, a summary bar with counts per state, a legend. | `check-grid` |
| Not done, still risky | A plain list: what was not tested and why, open issues, known limits. Never hide it under a tile. | plain list |
| Learn | The terms the page uses, each with a plain definition; a "why this happens in general" note per fix. | `glossary-term`, `Glossary` |
| Deployment | What is live, what still needs a deploy, migrations and dependencies (say "none" when none), the exact commands, staging separate from production. | plain list |

Leave a section out when it would be empty, never pad it. Order can change for a pure explainer (no checks or
deployment), but the visual summary always comes before any long text.

## Captions and popups

- **Captions are one or two short sentences.** A caption says what to look at, not everything that is true.
  The rest goes in a collapsed note or the popup.
- **The popup** is a real dialog: about 480px wide, centred, scrolls inside, one hairline and one soft shadow,
  closes on Esc and on a press outside, returns focus to what opened it, keeps Tab inside. One per page is enough;
  every tile, square and term opens the same one with different content.
- **Popup content order** for a change: Problem before → Why it happened (with file references) → What changed
  (key files, the tradeoff) → How it was checked (observed values) → Evidence (code block) → Screenshots → under a
  hairline, Learn: why this happens in general, the lesson beyond this codebase.
- For a check: what was checked → how it was run → what was observed → evidence → screenshots.
- **Long lists and full tables** go behind a collapsed "Show all". A wall of text cards is a sign the page needs
  tiles or squares instead.

## Size the testing to the change

Build a matrix of every changed behaviour before testing, then run each row end to end:

- the happy path, each error and each limit;
- retries and idempotency (send it twice, click it twice);
- concurrency (two at once), each access-rights case (owner, member, outsider, signed out);
- the audit trail, each UI state (empty, loading, error, long content), light and dark, 390px, keyboard only.

A large change (dozens of files, several tickets) gets dozens of checks across all its areas, not two flows. Mark
rows covered **only** by automated tests as their own state and say why they were not run by hand. A failed or
untested row is shown as such, never rounded up to passed.

## Evidence

- **Request and response** for every backend behaviour: the call, the status, the body that proves it. Trim to
  the lines that matter.
- **Observed values**, not adjectives: "p95 180 ms, max 410 ms", not "fast". Before and after side by side.
- **Database checks** where the UI hides the detail: the query and its result (`select count(*) … → 1`).
- **Screenshots per step**, of the real app on the real environment, labelled with that environment. Before and
  after wherever a before exists. Thumbnails stay normal size in the grid (no cropping or enlarging); click or
  Enter opens them full screen with the caption; click or Esc closes.
- Say what was not verified and why ("Safari not tested", "load test needs the production pool size").

## The Learn layer

The page also teaches, for a reader who was not in the session and for the owner growing as an engineer. Keep it
in its own layer so the visual summary stays scannable.

- **Terms.** Mark each technical word in running text once (`GlossaryTerm`); it opens a plain definition, where it
  appears in this change, and why it matters in general. List every term once at the end (`Glossary`). Define
  terms in one object per page.
- **Why this happens in general**, one note per fix: the class of bug, not this instance. "Webhook senders deliver
  at least once, so any handler that moves money must expect the same event twice."
- **The lesson beyond this codebase**, one sentence a reader can reuse elsewhere: "Make every handler with side
  effects idempotent: key the work on an id the sender gives you."
- Plain words, no analogies needed; a small diagram or example where it helps. Introduce a term before using it.

| Weak | Strong |
| --- | --- |
| Fixed a race condition in the handler. | Two deliveries of one event could both write a payment; the id is now saved in the same transaction, so the second stops. |
| Improved caching. | Rates are kept for ten minutes per currency pair; page time 420 → 38 ms. |
| Added tests. | 6 webhook checks: 4 run on staging, 2 in unit tests only (the timing is too narrow to hit by hand). |

## Visual rules (same as every Pane surface)

- Calm surfaces, ink-alpha neutrals, hairlines, one accent through `var(--pane-accent)`, one easing
  `cubic-bezier(.22,1,.36,1)`, one entrance at most, reduced motion respected.
- **State by shape first, colour second**: passed solid, automated-only half filled, not tested hollow, failed an X
  in the destructive colour. The destructive colour is for a real failure only.
- No tinted notice boxes, coloured status pills, "New" badges, emoji, gradient text or glows. A changed node is
  marked with a hairline accent outline and the word "new" in plain text.
- One type pairing for the subject; mono only for paths, commands and values. Cards only for separate objects
  (tiles, figures); lists and checks sit on hairlines.
- Check the page against the unslop signs list before publishing, and take one preview look at 1440 and 390.

## Building one fast

**With Pane pieces** (a React page, or an Artifact built from one: see the route below):

```tsx
<GlossaryProvider terms={TERMS}>
  <header>…facts line, title, lede…</header>
  <dl className="stats">…three or four figures: the number over a one-line label…</dl>
  <ReportTiles label="What changed" tiles={TILES} />
  <StepDiagram title="How a payment webhook is handled now" layout="grid" nodes={NODES} edges={EDGES} />
  <CheckGrid groups={CHECKS} />
  <ul>…not done, still risky…</ul>
  <Glossary title="Learn the terms" />
  <ul>…deployment…</ul>
</GlossaryProvider>
```

- `ReportTiles` – `tiles: { id, title, path, summary, before, after, detail }`; a side is `{ value, note }` or
  `{ image, alt }`; `detail` is `{ problem, cause, change, checked, evidence?, images?, files?, why?, lesson? }`.
- `CheckGrid` – `groups: { label, note?, checks: { id, title, state, what?, how?, observed?, evidence?, images?, why? }[] }`,
  `state` is `passed | automated | untested | failed`. The summary sentence is worked out from the states.
- `StepDiagram` – `nodes: { id, label, file?, changed?, caption? }`, `edges: { from, to, label? }`, `layout:
  row | column | grid`. Keep labels under about 23 characters and edge labels under about 12; a row that does not
  fit wraps (snaking), a phone gets a column.
- `GlossaryTerm` / `Glossary` / `GlossaryProvider` – `terms: Record<id, { term, definition, here?, why?, aka? }>`.

All four take plain JSON, so an agent can write the data straight from its notes: one array per section.

Which pieces draw a title, so a heading is never doubled:

- `ReportTiles` draws its `label` as the section heading (default "What changed"). Don't add your own heading above
  it; pass `hideLabel` when the page already has one. `minTileWidth` defaults to 280.
- `CheckGrid` draws no title. Put the heading on the page; its top line is the result sentence.
- `StepDiagram` and `Glossary` draw `title` only when you pass it.
- `GlossaryTerm` is inline and draws none.

The stat row at the top is plain HTML, not a piece: a `<dl className="stats">` of three or four figures, each a
number in large tabular type (`font-variant-numeric: tabular-nums`) over a one-line label, with hairline separators
between them.

**From pieces to one Artifact file.** An Artifact is a single HTML page, so build the page in a small Vite project and
inline the bundle. This route was run end to end with all four pieces (one 307 KB file that opens from `file://`;
tiles, squares and glossary rows open their popups, Esc closes them, no console errors, no Tailwind needed):

```bash
npm create vite@latest report -- --template react-ts && cd report && npm i
curl -sO https://paneui.vercel.app/add.mjs && node add.mjs report-tiles check-grid step-diagram glossary-term
npm i lucide-react clsx tailwind-merge          # what add.mjs prints; clsx and tailwind-merge are for lib/utils.ts
```

1. Point `@/` at `src/` in `vite.config.ts` and `tsconfig.app.json` (add.mjs checks this and says what is missing),
   and set the build to one chunk with assets inlined:
   `build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true } } }`.
2. Replace the template's `src/index.css` with a small reset and delete `App.css` (the template centres the body).
   Add `figure { margin: 0 }` for your own figures: without Tailwind's preflight a `<figure>` keeps the browser's
   40px side margins (`step-diagram` already zeroes its own).
3. Write the page in `src/App.tsx` from the skeleton above, with the data as arrays at the top of the file.
4. `npx vite build`, then inline the one script and stylesheet into the HTML with a ten-line Node script:

```js
// inline.mjs – writes dist/report.html with the built JS and CSS inside it
import { readFileSync, writeFileSync } from "node:fs"
let html = readFileSync("dist/index.html", "utf8")
html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, (_, src) =>
  `<script type="module">${readFileSync("dist" + src, "utf8").replaceAll("</script", "<\\/script")}</script>`)
html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/g, (_, href) =>
  `<style>${readFileSync("dist" + href, "utf8")}</style>`)
writeFileSync("dist/report.html", html)
```

5. Open `dist/report.html` from disk, click a tile and a square, press Esc, then publish that file as the Artifact.
   Screenshots go in as files next to it (or as data URLs if the Artifact must be one file).
   No Artifact tool in your setup? Deploy the same single HTML file (for example to Vercel) and hand over its URL.

**As a plain HTML Artifact** (no React): follow the same rules by hand. One calm column (max about 1080px), a
`<button>` per tile and per square, one hidden dialog element filled from a data array on click, one full-screen
image viewer, SVG diagrams with a stage index that sets an `on` class on one node and its incoming edge, `aria-live`
on the caption. The four pieces above are a hand-built page of exactly this kind, made reusable, so their files are
the reference for the markup and CSS.

## Before you publish

- [ ] Every change on the branch has a tile, not only the latest follow-ups.
- [ ] Every changed behaviour has a check row; untested and automated-only rows say why.
- [ ] Each tile's popup has problem, cause with files, change, how checked, why in general, lesson.
- [ ] Screenshots of every changed flow, before and after, labelled with the environment.
- [ ] A big change has architecture diagrams that step through.
- [ ] Not done and risky is written plainly; deployment says migrations and dependencies.
- [ ] Popups close on Esc and outside press; focus comes back; the page works at 390px and with a keyboard.
