# The Pane playbook

This is the owner's playbook for agentic work: how he runs agents and how he wants landing pages, decks, models,
prototypes, reports, icons, sound, films and interfaces made. If you were handed Pane as a reference, start here, pick the guide for the job in front of you,
read it whole, and follow it over your own defaults. Every guide is one markdown file.

How to read a guide:

- **MCP** (Claude Code, Codex, Cursor): `claude mcp add --transport http pane https://paneui.vercel.app/api/mcp`, then
  call `get_guide` with a topic below.
- **Plain HTTP**: `https://paneui.vercel.app/skills/pane/<topic>.md` for every topic in the table, `skill` included
  (`/skills/pane/skill.md`, the same file as `/skills/pane.md`). The piece catalog with install commands is `/llms.txt`.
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
| `spreadsheets` | An Excel growth model or work plan behind a deck: inputs to outputs, scenario switch, checks, Gantt. |
| `prototypes` | A clickable mock-up or a design-options page: one HTML file or a Pane app, labelled sample data, scripted states. |
| `icons` | An app icon, tab icon or mark: options drawn in code, judged at 16 px first, two cuts, the whole file set. |
| `agent-ui` | The interface of an agent product: which piece shows each moment of a run, one status vocabulary, composing a full agent screen. |
| `agentic-work` | Before you split a job across workers: briefs, checking results, verification passes, versions, the handoff, git rules. |
| `catalog` | Every piece with tags and install commands, plus recipes per page type. |

## Rules that hold across every guide

- Type is the interface. Calm surfaces, ink-alpha neutrals, hairlines, one accent, one easing
  `cubic-bezier(.22,1,.36,1)`.
- Motion has a job and happens once; reduced motion is respected.
- No tinted notice boxes, coloured status pills, "New" badges, emoji, gradient text, glows, italic accent words,
  or boxes around everything.
- Real content or plainly labelled sample data; never invented metrics or real brands you were not given.
- Verify like a designer: screenshots at desktop and 390 px, light and dark, read and fixed before handing over.
- The one exception is the Instrument look (`instrument`): its two easing curves, one italic serif word in a display
  line, small uppercase tracked mono labels, status dots and one pulsing signal dot are allowed only inside it, when
  you extend a Meridian screen, add to the Instrument group or are asked for it by name. Never mix the two looks on
  one page.
