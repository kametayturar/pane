---
name: pane
description: Pane, the open-source React UI library for AI products (https://paneui.vercel.app). Use when adding UI from Pane to a project – components, full screens, illustrations, motion, glass – or when designing or building a new piece in Pane's style ("make it feel like Pane", calm, premium, less generic).
---

# Pane

Pane is a library of **pieces**: each is one self-contained React + Tailwind v4 `.tsx` file with its own CSS string,
tokens, light and dark mode, reduced motion and keyboard support. The catalog lives at https://paneui.vercel.app/llms.txt
(names, what each does, tags, install command); a snapshot is in catalog.md (see Guides below).

Two jobs use this skill. Pick the one in front of you.

## A. Put Pane into a project

1. **Study the project**: framework, styling setup (Tailwind v4 is required), routes, brand colours and fonts, what the
   product does. Done when you can name the pages to change and the brand tokens.
2. **Choose pieces** from the catalog: search it by job, tag and synonym (a "modal" is tagged `dialog`, a "spinner" is
   `loading`). For a whole app, start from the closest screen (`ops-dashboard`, `task-tracker`, `accounting`, `finance`,
   `mission-control`, `research-desk`, `agent-workbench`, `eval-lab`) and keep its rail and top bar. Open
   `https://paneui.vercel.app/#/<slug>` to check a piece looks right. Done when every section you change has a piece or a
   reason to stay as it is. For a product landing page, compose it from the `landing-*` sections with
   landing.md from the Guides below.
3. **Install** in the project root: `curl -sO https://paneui.vercel.app/add.mjs && node add.mjs <slug> <slug>…` (writes files to
   `src/components/…`, adds `lib/utils.ts` when needed, prints any npm packages; shadcn users can run
   `npx shadcn@latest add https://paneui.vercel.app/r/<slug>.json`). The `@/` import alias must point at `src/`.
4. **Wire real content**: pass the project's data and copy through each piece's exported props (read its types); set the
   brand on each piece's tokens (`--<prefix>-accent`, `--<prefix>-font`; override with `html .<prefix> {…}` because Tailwind
   v4 styles are unlayered). Pieces follow a `.dark` class or `data-theme="dark"` on an ancestor. Done when no demo names or
   numbers remain.
5. **Verify like a designer**: run the app, screenshot every changed page on desktop and 390px, light and dark, compare with
   the piece's page on the site, and fix what differs. Done when you would put the screenshots in a launch post.

## B. Build a new piece in Pane's style

Read look.md and build.md from the guides below first (glass.md for glass, hand-drawn.md for canvas art). The piece is
done when every checklist line in build.md holds and the screenshots look finished in Classic, Mono and Glass
(hand-drawn canvas art instead looks finished at full size and zoomed in).

## Guides (one per craft; read the one for the job in front of you)

- [references/playbook.md](references/playbook.md): the index of this playbook, every guide in one line; start here when Pane is handed to you as a reference.
- [references/look.md](references/look.md): tokens, type, motion and art.
- [references/build.md](references/build.md): the method for a piece and the done-checklist.
- [references/glass.md](references/glass.md): the Liquid Glass recipe.
- [references/instrument.md](references/instrument.md): the Instrument kit look.
- [references/hand-drawn.md](references/hand-drawn.md): hand-drawn canvas art (pastel, crayon, pencil, chalk) and the emotion-brief prompt.
- [references/landing.md](references/landing.md): composing a product landing page from the `landing-*` sections (orders, copy rules, motion, slop list).
- [references/presentations.md](references/presentations.md): decks: the page system, one message per slide, the slide pieces.
- [references/explainers.md](references/explainers.md): reports, handoffs and explainer pages: visual first, details on click, the Learn layer.
- [references/sound.md](references/sound.md): sound in a UI or a product film (the `ui-sounds` kit, cue tables, loudness targets).
- [references/video.md](references/video.md): product and explainer films in Remotion (beat grid, type-led scenes, cursor and callouts, render and measure).
- [references/catalog.md](references/catalog.md): the full catalog snapshot with recipes per page type.
