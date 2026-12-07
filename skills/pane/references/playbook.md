# The Pane playbook

This is the owner's playbook for agentic work: how he wants landing pages, decks, reports, sound, films and
interfaces made. If you were handed Pane as a reference, start here, pick the guide for the job in front of you,
read it whole, and follow it over your own defaults. Every guide is one markdown file.

How to read a guide:

- **MCP** (Claude Code, Codex, Cursor): `claude mcp add --transport http pane https://paneui.vercel.app/api/mcp`, then
  call `get_guide` with a topic below.
- **Plain HTTP**: `https://paneui.vercel.app/skills/pane/<topic>.md` (the overview is `/skills/pane.md`, the piece
  catalog is `/llms.txt`).
- **On the site**: `https://paneui.vercel.app/#/playbook/<topic>`.

## Topics

| Topic | Read it when |
|---|---|
| `skill` | You are putting Pane into a project or building a new piece: the two jobs, step by step. |
| `look` | Before designing anything: tokens, type, one easing, motion with a job, art. |
| `build` | Before writing a piece: the method and the done-checklist. |
| `glass` | The Liquid Glass recipe (the Glass look). |
| `instrument` | The Instrument kit look for dense, precise tools. |
| `hand-drawn` | Canvas art that looks drawn with pastel, crayon or pencil, and the emotion-brief prompt. |
| `landing` | A product landing page from the `landing-*` sections, copy rules, the slop list. |
| `presentations` | A deck: the page system, one message per slide, the slide pieces. |
| `explainers` | A report, handoff or explainer page: visual first, details on click, the Learn layer. |
| `sound` | Sound in an interface (the `ui-sounds` kit) or a product film: cues, layering, loudness. |
| `video` | A product or explainer film in Remotion: beat grid, type-led scenes, cursor and callouts, render and measure. |
| `catalog` | Every piece with tags and install commands, plus recipes per page type. |

## Rules that hold across every guide

- Type is the interface. Calm surfaces, ink-alpha neutrals, hairlines, one accent, one easing
  `cubic-bezier(.22,1,.36,1)`.
- Motion has a job and happens once; reduced motion is respected.
- No tinted notice boxes, coloured status pills, "New" badges, emoji, gradient text, glows, italic accent words,
  or boxes around everything.
- Real content or plainly labelled sample data; never invented metrics or real brands you were not given.
- Verify like a designer: screenshots at desktop and 390 px, light and dark, read and fixed before handing over.
