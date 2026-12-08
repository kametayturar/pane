---
name: pane
description: Pane, the open-source React UI library for AI products (https://paneui.vercel.app). Use when adding UI from Pane to a project – components, full screens, illustrations, motion, glass – or when designing or building a new piece in Pane's style ("make it feel like Pane", calm, premium, less generic).
---

# Pane

Pane is a library of **pieces**: each is one self-contained React `.tsx` file that carries its own CSS string, tokens,
light and dark mode, reduced motion and keyboard support. Tailwind is optional: pieces don't need it, and it only comes
along when you start from shadcn's project template. The catalog lives at https://paneui.vercel.app/llms.txt
(names, what each does, tags, install command); a snapshot is in catalog.md (see Guides below).

Two jobs use this skill. Pick the one in front of you.

## A. Put Pane into a project

0. **No project yet?** Create one without prompts: `npx shadcn@latest init -t vite -b radix -p nova -n <app> -y --no-monorepo && cd <app>`
   (Vite + React + Tailwind v4 + shadcn). The template already points the `@/` alias at `src/` in both vite.config.ts
   (`resolve(import.meta.dirname, "./src")`) and tsconfig. If you wire Vite by hand, use `import.meta.dirname`;
   `__dirname` is undefined in an ES-module config.
1. **Study the project**: framework, styling setup (any works: pieces bring their own CSS), routes, brand colours and fonts, what the
   product does. Done when you can name the pages to change and the brand tokens.
2. **Choose pieces** from the catalog: search it by job, tag and synonym (a "modal" is tagged `dialog`, a "spinner" is
   `loading`). For a whole app, start from the closest screen (`ops-dashboard`, `task-tracker`, `accounting`, `finance`,
   `mission-control`, `research-desk`, `agent-workbench`, `eval-lab`) and keep its rail and top bar. Open
   `https://paneui.vercel.app/#/<slug>` to check a piece looks right. Done when every section you change has a piece or a
   reason to stay as it is. For a product landing page, compose it from the `landing-*` sections with
   landing.md from the Guides below.
3. **Install** in the project root: `curl -sO https://paneui.vercel.app/add.mjs && node add.mjs <slug> <slug>…` (writes files to
   `src/components/…`, adds `lib/utils.ts` when needed, prints any npm packages). In a shadcn project:
   `npx shadcn@latest add https://paneui.vercel.app/r/<slug>.json -y --overwrite`. `--overwrite` is needed because
   Pane's `lib/utils.ts` (clsx + tailwind-merge) replaces shadcn's `export { cn } from "cn"`; without it the CLI stops
   at an overwrite prompt even with `-y` and writes nothing. It also overwrites piece files you edited, so re-add a
   customised piece with care. The `@/` import alias must point at `src/`.
4. **Wire real content**: pass the project's data and copy through each piece's exported props (read its types); set the
   brand on each piece's tokens (`--<prefix>-accent`, `--<prefix>-font`; override with `html .<prefix>, html.dark .<prefix> {…}`
   so your rule beats the piece's own dark rule). Pieces follow a `.dark` class or `data-theme="dark"` on an ancestor.
   Mono and Glass work outside paneui.vercel.app: every piece carries its own Mono and Glass rules and brings
   `pane-tokens` (Glass tokens merged into your CSS and `components/glass-defs.tsx`). Render `<GlassDefs />` once
   next to your app, then set `data-style="glass"`
   or `"mono"` on `<html>`. Glass needs colour behind it: `<GlassBackdrop fixed />` (the `glass-backdrop` piece). Pieces
   marked `draws its own glass surface` go bare on the page, never inside a glass panel of yours; style your own
   surfaces with the recipe in glass.md. `--pane-font` on `:root` sets the type of every piece. Done when no demo
   names or numbers remain.
5. **Verify like a designer**: run the app, screenshot every changed page on desktop and 390px, light and dark, compare with
   the piece's page on the site, and fix what differs. Done when you would put the screenshots in a launch post.

## B. Build a new piece in Pane's style

Read look.md and build.md from the guides below first (glass.md for glass, hand-drawn.md for canvas art). The piece is
done when every checklist line in build.md holds and the screenshots look finished in Classic, Mono and Glass
(hand-drawn canvas art instead looks finished at full size and zoomed in).

## Guides (one per craft; read the one for the job in front of you)

- [references/playbook.md](https://paneui.vercel.app/skills/pane/playbook.md): the index of this playbook, every guide in one line; start here when Pane is handed to you as a reference.
- [references/look.md](https://paneui.vercel.app/skills/pane/look.md): tokens, type, motion and art.
- [references/build.md](https://paneui.vercel.app/skills/pane/build.md): the method for a piece and the done-checklist.
- [references/glass.md](https://paneui.vercel.app/skills/pane/glass.md): the Liquid Glass recipe.
- [references/instrument.md](https://paneui.vercel.app/skills/pane/instrument.md): the Instrument kit look.
- [references/hand-drawn.md](https://paneui.vercel.app/skills/pane/hand-drawn.md): hand-drawn canvas art (pastel, crayon, pencil, chalk) and the emotion-brief prompt.
- [references/landing.md](https://paneui.vercel.app/skills/pane/landing.md): composing a product landing page from the `landing-*` sections (orders, copy rules, motion, slop list).
- [references/presentations.md](https://paneui.vercel.app/skills/pane/presentations.md): decks: the page system, one message per slide, the slide pieces.
- [references/explainers.md](https://paneui.vercel.app/skills/pane/explainers.md): reports, handoffs and explainer pages: visual first, details on click, the Learn layer.
- [references/sound.md](https://paneui.vercel.app/skills/pane/sound.md): sound in a UI or a product film (the `ui-sounds` kit, cue tables, loudness targets).
- [references/video.md](https://paneui.vercel.app/skills/pane/video.md): product and explainer films in Remotion (beat grid, type-led scenes, cursor and callouts, render and measure).
- [references/spreadsheets.md](https://paneui.vercel.app/skills/pane/spreadsheets.md): Excel growth models and work plans behind a deck (inputs to outputs, scenario switch, checks against the deck, Gantt, openpyxl).
- [references/prototypes.md](https://paneui.vercel.app/skills/pane/prototypes.md): clickable mock-ups and design-options pages (one HTML file or a Pane app, labelled sample data, scripted states, numbered options).
- [references/icons.md](https://paneui.vercel.app/skills/pane/icons.md): app icons, tab icons and marks (options drawn in code, judged at 16 px first, small and full cuts, the whole file set).
- [references/agent-ui.md](https://paneui.vercel.app/skills/pane/agent-ui.md): the UI of an agent product (which piece shows each moment of a run, the six shared status words, composing a full agent screen).
- [references/agentic-work.md](https://paneui.vercel.app/skills/pane/agentic-work.md): how the owner runs agents (splitting a job, worker briefs, checking results, verification passes, versions, the handoff, git rules).
- [references/catalog.md](https://paneui.vercel.app/skills/pane/catalog.md): the full catalog snapshot with recipes per page type.
