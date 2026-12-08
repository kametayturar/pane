// Pane Playbook: the owner's way of working, one section per craft, and every guide readable in place.
// Guides are the markdown files the build publishes to public/skills/pane/ (scripts/build-llms.py); this page fetches
// them and renders them with a small built-in renderer (headings, paragraphs, lists, code, tables, quotes).
import * as React from "react"
import { ArrowLeft, ArrowUpRight, Check, Copy } from "lucide-react"

const SITE = "https://paneui.vercel.app"
const MCP_LINE = `claude mcp add --transport http pane ${SITE}/api/mcp`
const PROMPT = `Before you design or build anything, read the Pane playbook and follow it over your own defaults.
- If the Pane MCP server is connected, call get_guide with topic "playbook" for the index, then get_guide with the topic for this job (landing, presentations, explainers, sound, video, spreadsheets, prototypes, icons, agent-ui, agentic-work, look, build, glass or hand-drawn).
- Otherwise fetch ${SITE}/skills/pane/playbook.md and the guide it points to (${SITE}/skills/pane/<topic>.md). The piece catalog is ${SITE}/llms.txt.
Use a Pane piece wherever one fits, use invented example content rather than real brands, and before you hand over, take screenshots in light and dark at desktop width and 390px, read them and fix what looks unfinished.`

/* ---------------------------------- Topics --------------------------------- */

type Topic = { id: string; title: string; file: string; line: string }

const TOPICS: Topic[] = [
  { id: "playbook", title: "Index", file: "/skills/pane/playbook.md", line: "Every guide in one line; where to start." },
  { id: "landing", title: "Landing pages", file: "/skills/pane/landing.md", line: "Section orders, copy rules, the slop list." },
  { id: "presentations", title: "Presentations", file: "/skills/pane/presentations.md", line: "The slide system and action titles." },
  { id: "explainers", title: "Reports and explainers", file: "/skills/pane/explainers.md", line: "Visual first, details on click, the Learn layer." },
  { id: "sound", title: "Sound", file: "/skills/pane/sound.md", line: "UI sounds, film sound, loudness." },
  { id: "video", title: "Video", file: "/skills/pane/video.md", line: "Beat grid, type-led scenes, cursor and callouts." },
  { id: "spreadsheets", title: "Spreadsheets and models", file: "/skills/pane/spreadsheets.md", line: "Inputs to outputs, one scenario switch, checks." },
  { id: "prototypes", title: "Prototypes", file: "/skills/pane/prototypes.md", line: "Clickable mock-ups and numbered design options." },
  { id: "icons", title: "Icons", file: "/skills/pane/icons.md", line: "Options in code, judged at 16 px first." },
  { id: "agent-ui", title: "Agent UI", file: "/skills/pane/agent-ui.md", line: "A piece and a rule for each moment of an agent run." },
  { id: "agentic-work", title: "Agentic work", file: "/skills/pane/agentic-work.md", line: "Splitting a job, worker briefs, checking results." },
  { id: "look", title: "Look", file: "/skills/pane/look.md", line: "Tokens, type, one easing, art." },
  { id: "build", title: "Build", file: "/skills/pane/build.md", line: "How a piece is made; the done-checklist." },
  { id: "glass", title: "Glass", file: "/skills/pane/glass.md", line: "The Liquid Glass recipe in three tiers." },
  { id: "hand-drawn", title: "Hand-drawn art", file: "/skills/pane/hand-drawn.md", line: "Canvas art made of marks, the emotion brief." },
  { id: "instrument", title: "Instrument", file: "/skills/pane/instrument.md", line: "The Instrument kit look." },
  { id: "skill", title: "Pane skill", file: "/skills/pane/skill.md", line: "Putting Pane into a project, step by step." },
  { id: "catalog", title: "Catalog", file: "/skills/pane/catalog.md", line: "Every piece with tags and install commands." },
]
const TOPIC = new Map(TOPICS.map((t) => [t.id, t]))

/* ---------------------------------- Crafts --------------------------------- */

type Link = { label: string; href: string }
type Craft = { id: string; title: string; purpose: string; rules: string[]; pieces: Link[]; guides: string[] }

const piece = (slug: string, label: string): Link => ({ label, href: `#/${slug}` })

const CRAFTS: Craft[] = [
  {
    id: "landing",
    title: "Landing pages",
    purpose: "A product page that makes one promise, proves it within a scroll and asks for one action.",
    rules: [
      "Two-tone headline: a plain line, then a muted line that turns it. One sentence under it, never two.",
      "Proof is specific: numbers with a unit and a source line, quotes with a name. No logo walls you were not given.",
      "Leave a section out rather than fill it. Buttons say the action.",
    ],
    pieces: [
      { label: "Landing Builder", href: "#/landing-builder" },
      piece("landing-hero", "Hero"),
      piece("landing-proof", "Proof"),
      piece("landing-steps", "Steps"),
      piece("landing-feature-rows", "Feature rows"),
      piece("landing-pricing", "Pricing"),
      piece("landing-faq", "FAQ"),
      piece("landing-cta", "Call to action"),
    ],
    guides: ["landing"],
  },
  {
    id: "presentations",
    title: "Presentations",
    purpose: "A strategy deck a senior reader can follow from the titles alone.",
    rules: [
      "The title is the message: a full sentence with a number or a consequence, two lines at most.",
      "One focal point per page: the accent bar, the highlighted quadrant, the one row. Everything else grey.",
      "Every page carries a takeaway and a source; illustrative numbers say “assumption”.",
    ],
    pieces: [
      piece("slide-deck", "Slide deck"),
      piece("slide-cover", "Cover"),
      piece("slide-exec-summary", "Executive summary"),
      piece("slide-process", "Process"),
      piece("slide-waterfall", "Waterfall"),
      piece("slide-matrix", "Matrix"),
      piece("slide-table", "Table"),
      piece("slide-issue-tree", "Issue tree"),
      piece("slide-options", "Options"),
      piece("slide-before-after", "Before and after"),
      piece("slide-roadmap", "Roadmap"),
      piece("slide-workplan", "Work plan"),
      piece("slide-scorecard", "Scorecard"),
    ],
    guides: ["presentations"],
  },
  {
    id: "explainers",
    title: "Reports and explainers",
    purpose: "Handoff pages and explainers that someone who was not there can read in a minute and learn from.",
    rules: [
      "Visual first, details on click: tiles and one square per check, long text in a small popup.",
      "Every term gets a glossary entry and every fix a short note on why it happened.",
      "Architecture steps through one stage at a time; captions stay one or two sentences.",
    ],
    pieces: [piece("report-tiles", "Report tiles"), piece("check-grid", "Check grid"), piece("step-diagram", "Step diagram"), piece("glossary-term", "Glossary term")],
    guides: ["explainers"],
  },
  {
    id: "sound",
    title: "Sound",
    purpose: "Sound only where it tells you something you cannot see, in an interface or a film.",
    rules: [
      "Send, receive, finish, fail, approve. Never hover, scroll, navigation or streaming tokens.",
      "Far below media: a limiter at -1.5 dBFS, a visible mute switch, muted by default under reduced motion.",
      "In a film, hits land on the beat and on story moments; the mix measures -14 LUFS with true peak at or below -2 dBTP.",
    ],
    pieces: [piece("ui-sounds", "UI sounds")],
    guides: ["sound"],
  },
  {
    id: "video",
    title: "Video",
    purpose: "Short product and explainer films that read muted on a phone.",
    rules: [
      "60 fps on a 120 bpm grid: every cut lands on a multiple of 30 frames. Fast moves, long holds.",
      "The product stays still; a cursor uses it and callouts lift the real pixels. No drifting screenshots.",
      "Type is the main visual, one recurring object carries the story, transitions are shapes.",
    ],
    pieces: [
      piece("kinetic-type", "Kinetic type"),
      piece("cursor-callout", "Cursor callout"),
      piece("subtitle-track", "Subtitle track"),
      piece("beat-timeline", "Beat timeline"),
      { label: "Studio", href: "#/studio" },
    ],
    guides: ["video"],
  },
  {
    id: "spreadsheets",
    title: "Spreadsheets and models",
    purpose: "The Excel growth model and work plan behind a deck, built by a script so anyone can trace and rebuild them.",
    rules: [
      "Every number is a blue input with a unit and a source, or a formula that points to one. Nothing typed on a calculation sheet.",
      "The deck copies its numbers from one Outputs sheet, and a Checks sheet must read OK against every printed number.",
      "One scenario switch picks current path, target or upside; the three are computed side by side, never in copies.",
    ],
    pieces: [],
    guides: ["spreadsheets"],
  },
  {
    id: "prototypes",
    title: "Prototypes",
    purpose: "A product that does not exist yet as something a reader can click, and design options laid side by side for one decision.",
    rules: [
      "One self-contained HTML file when it has to travel; a Pane app when it lives in a repo or becomes the product.",
      "Sample data is believable and labelled as sample, kept apart from real facts with their sources.",
      "Every view and demo step can be entered cold, so captures and walkthroughs repeat exactly.",
    ],
    pieces: [{ label: "Screens", href: "#/browse/Screens" }],
    guides: ["prototypes"],
  },
  {
    id: "icons",
    title: "Icons",
    purpose: "App icons, tab icons and marks that still read at 16 px, chosen from numbered options.",
    rules: [
      "Draw the options with a script and number them; three when the direction is clear, many when it is a search.",
      "Judge every option at 16, 32 and 48 px on light and dark before anyone sees it large; drop what fails.",
      "One drawing, two cuts: fewer, thicker parts below 48 px, the full drawing from 96 px.",
    ],
    pieces: [],
    guides: ["icons"],
  },
  {
    id: "agent-ui",
    title: "Agent UI",
    purpose: "The screens of an agent product: one piece for each moment of a run, in one status vocabulary.",
    rules: [
      "Show the action before you ask for approval, and keep stop reachable from the first token to the last.",
      "Never hide cost: a live counter while the run goes, a receipt at the end.",
      "Six status words everywhere: queued, running, waiting, done, failed, cancelled. Colour only for failed.",
    ],
    pieces: [
      piece("agent-plan", "Plan"),
      piece("tool-call-card", "Tool call"),
      piece("approval-card", "Approval"),
      piece("progress-tracker", "Progress"),
      piece("usage-meter", "Usage meter"),
      piece("diff-review", "Diff review"),
      { label: "Agent Run", href: "#/browse/Screens" },
    ],
    guides: ["agent-ui"],
  },
  {
    id: "agentic-work",
    title: "Agentic work",
    purpose: "How a job is split across agents, briefed, checked and handed over.",
    rules: [
      "Fix the shared interfaces first, then give one area to each worker with a full brief.",
      "A worker's report is a claim: read the diff, rerun its checks and open its screenshots before the next task.",
      "Nothing is committed, merged or deployed without the owner's say-so.",
    ],
    pieces: [],
    guides: ["agentic-work"],
  },
  {
    id: "look",
    title: "Look and build",
    purpose: "The house style every piece and page shares, and the method that gets a piece to done.",
    rules: [
      "Colour is ink alpha on one token, so one variable flips the page to dark and the looks only swap tokens.",
      "One easing, cubic-bezier(.22, 1, .36, 1); motion has a job and happens once; reduced motion shows a still.",
      "Done means light, dark, Classic, Mono and Glass, 390px and keyboard all look and work finished.",
    ],
    pieces: [piece("metric-card", "Metric card"), piece("landing-hero", "Landing hero"), piece("glass-card", "Glass card"), piece("glass-segmented", "Glass segmented")],
    guides: ["look", "build", "glass"],
  },
  {
    id: "hand-drawn",
    title: "Hand-drawn art",
    purpose: "Canvas pictures that pass for pastel, crayon and pencil on paper, made entirely in code.",
    rules: [
      "Choose three to five dry tools and commit; every mark comes from one of them.",
      "Strokes, not fills, on paper with tooth. Layer in passes the way a person draws.",
      "Start from an emotion brief, block in the composition, spend detail where the eye lands.",
    ],
    pieces: [piece("pastel-harbor", "Pastel harbor"), piece("gouache-lake", "Gouache lake"), piece("pencil-greenhouse", "Pencil greenhouse"), piece("chalk-observatory", "Chalk observatory")],
    guides: ["hand-drawn"],
  },
]

/* ----------------------------------- CSS ----------------------------------- */

const CSS = `
.pbk { --pbk-ink: #0a0a0a; --pbk-t1: color-mix(in oklab, var(--pbk-ink) 90%, transparent); --pbk-t2: color-mix(in oklab, var(--pbk-ink) 64%, transparent);
  --pbk-t3: color-mix(in oklab, var(--pbk-ink) 48%, transparent); --pbk-t4: color-mix(in oklab, var(--pbk-ink) 24%, transparent);
  --pbk-line: color-mix(in oklab, var(--pbk-ink) 9%, transparent); --pbk-fill: color-mix(in oklab, var(--pbk-ink) 4.5%, transparent);
  --pbk-surface: #fff; --pbk-shadow: 0 0 0 1px color-mix(in oklab, var(--pbk-ink) 8%, transparent), 0 1px 2px rgb(0 0 0 / .03);
  --pbk-ease: cubic-bezier(.22, 1, .36, 1); --pbk-display: "Instrument Serif", Georgia, serif; --pbk-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  container-type: inline-size; color: var(--pbk-t1); padding-bottom: 64px; }
:is(.dark, [data-theme="dark"]) .pbk { --pbk-ink: #fff; --pbk-surface: rgb(255 255 255 / .03); --pbk-shadow: 0 0 0 1px rgb(255 255 255 / .09); }
html[data-style="mono"] .pbk { --pbk-display: var(--pbk-mono); }
html[data-style="glass"] .pbk { --pbk-ink: var(--pane-ink, #0a0e1a); --pbk-surface: var(--pane-tint, rgb(255 255 255 / .4)); --pbk-shadow: var(--pane-card); }
.pbk :where(a) { color: inherit; text-decoration: none; }
.pbk :where(button) { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.pbk :focus-visible { outline: 2px solid color-mix(in oklab, var(--pbk-ink) 40%, transparent); outline-offset: 2px; border-radius: 4px; }

.pbk-h1 { font-family: var(--pbk-display); font-weight: 400; font-size: 64px; line-height: 1; letter-spacing: -0.015em; color: var(--pbk-ink); margin: 0; }
html[data-style="mono"] .pbk-h1 { font-size: 44px; font-weight: 500; letter-spacing: -0.04em; }
.pbk-lead { margin: 18px 0 0; max-width: 36rem; font-size: 17px; line-height: 1.6; color: var(--pbk-t2); text-wrap: pretty; }
.pbk-use { margin: 36px 0 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; max-width: 40rem; }
.pbk-use p { margin: 0; font-size: 14.5px; line-height: 1.6; color: var(--pbk-t2); }
.pbk-row { display: flex; align-items: center; gap: 4px; min-height: 40px; padding: 4px 4px 4px 14px; border-radius: 12px; background: var(--pbk-surface); box-shadow: var(--pbk-shadow); }
html[data-style="glass"] .pbk-row, html[data-style="glass"] .pbk-toc { background-image: var(--pane-sheen); -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8); }
html[data-style="mono"] .pbk-row, html[data-style="mono"] .pbk-pre { border-radius: 4px; }
.pbk-row code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 13px/20px var(--pbk-mono); color: var(--pbk-t1); }
.pbk-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; }
.pbk-btn { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 11px; background: var(--pbk-ink); color: #fff !important; font-size: 14px; font-weight: 500;
  transition: transform 160ms var(--pbk-ease), opacity 160ms var(--pbk-ease); }
:is(.dark, [data-theme="dark"]) .pbk-btn { color: #0a0a0a !important; }
html[data-style="mono"] .pbk-btn { border-radius: 4px; }
.pbk-btn:hover { opacity: .88; } .pbk-btn:active { transform: scale(.97); }
.pbk-quiet { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--pbk-t2); transition: color 160ms var(--pbk-ease); }
.pbk-quiet:hover { color: var(--pbk-ink); }
.pbk-copy { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px; border-radius: 9px; font-size: 12.5px; color: var(--pbk-t3); flex-shrink: 0;
  transition: color 160ms var(--pbk-ease), background-color 160ms var(--pbk-ease), transform 160ms var(--pbk-ease); }
.pbk-copy:hover { color: var(--pbk-ink); background: var(--pbk-fill); } .pbk-copy:active { transform: scale(.97); }
.pbk-copy span { min-width: 2.9em; text-align: left; }
.pbk-files { font-size: 12.5px; color: var(--pbk-t3); }
.pbk-files a { border-bottom: 1px solid var(--pbk-t4); transition: color 160ms var(--pbk-ease); } .pbk-files a:hover { color: var(--pbk-ink); }

.pbk-jump { margin: 56px 0 0; display: flex; flex-wrap: wrap; gap: 4px 18px; padding: 0; list-style: none; font-size: 13.5px; color: var(--pbk-t3); }
.pbk-jump button { transition: color 160ms var(--pbk-ease); } .pbk-jump button:hover { color: var(--pbk-ink); }
.pbk-crafts { margin-top: 18px; }
.pbk-craft { display: grid; gap: 14px 40px; padding: 36px 0 38px; border-top: 1px solid var(--pbk-line); scroll-margin-top: 24px; }
@container (min-width: 760px) { .pbk-craft { grid-template-columns: 15rem minmax(0, 1fr); } }
.pbk-craft h2 { margin: 0; font-family: var(--pbk-display); font-weight: 400; font-size: 32px; line-height: 1.08; letter-spacing: -0.01em; color: var(--pbk-ink); }
html[data-style="mono"] .pbk-craft h2 { font-size: 20px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.3; }
.pbk-guides { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; }
.pbk-guide { display: inline-flex; align-items: center; gap: 4px; color: var(--pbk-t2); border-bottom: 1px solid var(--pbk-t4); padding-bottom: 1px; transition: color 160ms var(--pbk-ease), border-color 160ms var(--pbk-ease); }
.pbk-guide:hover { color: var(--pbk-ink); border-color: var(--pbk-ink); }
.pbk-purpose { margin: 0; font-size: 16px; line-height: 1.55; color: var(--pbk-t1); max-width: 38rem; text-wrap: pretty; }
.pbk-rules { margin: 16px 0 0; padding: 0; list-style: none; display: grid; gap: 9px; max-width: 40rem; }
.pbk-rules li { position: relative; padding-left: 20px; font-size: 14.5px; line-height: 1.6; color: var(--pbk-t2); text-wrap: pretty; }
.pbk-rules li::before { content: ""; position: absolute; left: 0; top: .8em; width: 9px; height: 1px; background: var(--pbk-t3); }
.pbk-pieces { margin: 18px 0 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; font-size: 13.5px; }
.pbk-pieces dt { color: var(--pbk-t3); font-size: 12.5px; margin-right: 2px; }
.pbk-pieces dd { margin: 0; }
.pbk-pieces a { color: var(--pbk-t1); border-bottom: 1px solid var(--pbk-t4); transition: border-color 160ms var(--pbk-ease), color 160ms var(--pbk-ease); }
.pbk-pieces a:hover { color: var(--pbk-ink); border-color: var(--pbk-ink); }
.pbk-more { margin-top: 8px; border-top: 1px solid var(--pbk-line); padding-top: 28px; display: grid; gap: 4px 40px; }
@container (min-width: 760px) { .pbk-more { grid-template-columns: 15rem minmax(0, 1fr); } }
.pbk-more h2 { margin: 0; font-size: 13px; font-weight: 500; color: var(--pbk-t3); }
.pbk-more ul { margin: 0; padding: 0; list-style: none; display: grid; }
.pbk-more li a { display: flex; gap: 12px; align-items: baseline; padding: 7px 0; font-size: 14px; color: var(--pbk-t1); }
.pbk-more li a span:last-child { color: var(--pbk-t3); font-size: 13px; }
.pbk-more li a:hover span:first-child { text-decoration: underline; text-decoration-color: var(--pbk-t4); text-underline-offset: 3px; }

/* Reader */
.pbk-back { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--pbk-t3); transition: color 160ms var(--pbk-ease); }
.pbk-back:hover { color: var(--pbk-ink); }
.pbk-reader { margin-top: 28px; display: grid; gap: 28px; }
@container (min-width: 900px) { .pbk-reader { grid-template-columns: minmax(0, 1fr) 13.5rem; gap: 56px; } }
.pbk-aside { order: -1; }
@container (min-width: 900px) { .pbk-aside { order: 0; } .pbk-toc { position: sticky; top: 32px; max-height: calc(100vh - 64px); overflow: auto; } }
.pbk-toc { border-radius: 12px; font-size: 13px; }
html[data-style="glass"] .pbk-toc { background-color: var(--pbk-surface); box-shadow: var(--pbk-shadow); padding: 14px 16px; }
.pbk-toc details > summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; padding: 10px 0; color: var(--pbk-t2); border-top: 1px solid var(--pbk-line); border-bottom: 1px solid var(--pbk-line); }
.pbk-toc details > summary::-webkit-details-marker { display: none; }
.pbk-toc details > summary::after { content: "+"; color: var(--pbk-t3); }
.pbk-toc details[open] > summary::after { content: "−"; }
.pbk-toc-h { margin: 18px 0 6px; font-size: 12px; font-weight: 500; color: var(--pbk-t3); }
details .pbk-toc-h:first-of-type { margin-top: 14px; }
.pbk-toc > .pbk-toc-h:first-child { margin-top: 0; }
.pbk-toc ul { margin: 0; padding: 0; list-style: none; }
.pbk-toc li > :is(a, button) { display: block; width: 100%; text-align: left; padding: 4px 0 4px 12px; margin-left: -1px; border-left: 1px solid var(--pbk-line); color: var(--pbk-t3); line-height: 1.4;
  transition: color 160ms var(--pbk-ease), border-color 160ms var(--pbk-ease); }
.pbk-toc li > :is(a, button):hover { color: var(--pbk-ink); }
.pbk-toc li > [aria-current] { color: var(--pbk-ink); border-color: var(--pbk-ink); }

/* Markdown */
.pbk-md { min-width: 0; max-width: 46rem; font-size: 15px; line-height: 1.7; color: var(--pbk-t1); }
.pbk-md > :first-child { margin-top: 0; }
.pbk-md h1 { font-family: var(--pbk-display); font-weight: 400; font-size: 48px; line-height: 1.04; letter-spacing: -0.015em; color: var(--pbk-ink); margin: 0 0 20px; text-wrap: balance; }
html[data-style="mono"] .pbk-md h1 { font-size: 32px; font-weight: 500; letter-spacing: -0.035em; line-height: 1.15; }
.pbk-md h2 { margin: 44px 0 10px; padding-top: 28px; border-top: 1px solid var(--pbk-line); font-size: 21px; line-height: 1.3; font-weight: 500; letter-spacing: -0.01em; color: var(--pbk-ink); scroll-margin-top: 24px; }
.pbk-md h3 { margin: 30px 0 6px; font-size: 16px; line-height: 1.4; font-weight: 600; color: var(--pbk-ink); scroll-margin-top: 24px; }
.pbk-md h4 { margin: 22px 0 4px; font-size: 14.5px; font-weight: 600; color: var(--pbk-ink); }
.pbk-md p { margin: 12px 0; text-wrap: pretty; }
.pbk-md strong { font-weight: 600; color: var(--pbk-ink); }
.pbk-md a { color: var(--pbk-ink); text-decoration: underline; text-decoration-color: var(--pbk-t4); text-underline-offset: 3px; transition: text-decoration-color 160ms var(--pbk-ease); }
.pbk-md a:hover { text-decoration-color: var(--pbk-ink); }
.pbk-md :not(pre) > code { font: .86em/1 var(--pbk-mono); padding: .18em .38em; border-radius: 5px; background: var(--pbk-fill); color: var(--pbk-ink); overflow-wrap: anywhere; }
.pbk-md ul, .pbk-md ol { margin: 12px 0; padding-left: 22px; }
.pbk-md li { margin: 5px 0; padding-left: 2px; }
.pbk-md li::marker { color: var(--pbk-t3); }
.pbk-md li > ul, .pbk-md li > ol { margin: 4px 0; }
.pbk-md .pbk-task { list-style: none; margin-left: -20px; }
.pbk-md .pbk-task::before { content: ""; display: inline-block; width: 11px; height: 11px; margin-right: 9px; border: 1px solid var(--pbk-t3); border-radius: 3px; vertical-align: -1px; }
.pbk-md blockquote { margin: 16px 0; padding: 2px 0 2px 16px; border-left: 2px solid var(--pbk-t4); color: var(--pbk-t2); }
.pbk-md hr { border: 0; border-top: 1px solid var(--pbk-line); margin: 32px 0; }
.pbk-pre { margin: 16px 0; border-radius: 10px; background: var(--pbk-fill); box-shadow: inset 0 0 0 1px var(--pbk-line); overflow-x: auto; scrollbar-width: thin; }
.pbk-pre pre { margin: 0; padding: 14px 16px; font: 12.5px/1.65 var(--pbk-mono); color: var(--pbk-t1); white-space: pre; }
.pbk-table { margin: 18px 0; overflow-x: auto; scrollbar-width: thin; }
.pbk-table table { width: 100%; border-collapse: collapse; font-size: 13.5px; line-height: 1.5; }
.pbk-table th { text-align: left; font-weight: 500; font-size: 12.5px; color: var(--pbk-t3); padding: 0 16px 8px 0; border-bottom: 1px solid var(--pbk-line); white-space: nowrap; }
.pbk-table td { vertical-align: top; padding: 9px 16px 9px 0; border-bottom: 1px solid var(--pbk-line); color: var(--pbk-t1); min-width: 8rem; }
.pbk-table td:first-child { min-width: 6rem; }
.pbk-state { font-size: 14px; color: var(--pbk-t3); }
.pbk-enter { animation: pbk-in 420ms var(--pbk-ease) backwards; }
@keyframes pbk-in { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } }
@media (prefers-reduced-motion: reduce) { .pbk-enter { animation: none; } .pbk * { transition: none !important; } }
@container (max-width: 520px) { .pbk-h1 { font-size: 48px; } .pbk-md h1 { font-size: 38px; } .pbk-craft h2 { font-size: 28px; } }
`

/* --------------------------------- Helpers --------------------------------- */

function useCopy() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1400)
    return () => window.clearTimeout(id)
  }, [copied])
  return [copied, (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(true)
  }] as const
}

function CopyButton({ text, label, className = "pbk-copy" }: { text: string; label: string; className?: string }) {
  const [copied, copy] = useCopy()
  const Icon = copied ? Check : Copy
  return (
    <button type="button" className={className} onClick={() => copy(text)} aria-label={label}>
      <Icon size={14} aria-hidden />
      <span>{copied ? "Copied" : className === "pbk-copy" ? "Copy" : label}</span>
      <span className="sr-only" aria-live="polite">{copied ? "Copied to the clipboard" : ""}</span>
    </button>
  )
}

const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
}

const slugify = (s: string) =>
  "pbk-" +
  s
    .toLowerCase()
    .replace(/[`*_[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/* ---------------------------- Markdown renderer ----------------------------- */

type ListItem = { text: string; task: boolean; children: List | null }
type List = { ordered: boolean; items: ListItem[] }
type Block =
  | { t: "h"; level: number; text: string; id: string }
  | { t: "p"; text: string }
  | { t: "code"; lang: string; text: string }
  | { t: "list"; list: List }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "quote"; blocks: Block[] }
  | { t: "hr" }

const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, "|"))

function parseList(lines: string[]): List {
  type Raw = { indent: number; ordered: boolean; text: string }
  const raws: Raw[] = []
  for (const line of lines) {
    const m = LIST_RE.exec(line)
    if (m) raws.push({ indent: m[1].replace(/\t/g, "  ").length, ordered: /\d/.test(m[2]), text: m[3] })
    else if (raws.length) raws[raws.length - 1].text += " " + line.trim()
  }
  const build = (from: number, indent: number): [List, number] => {
    const list: List = { ordered: raws[from]?.ordered ?? false, items: [] }
    let i = from
    while (i < raws.length && raws[i].indent >= indent) {
      const r = raws[i]
      if (r.indent > indent && list.items.length) {
        const [child, next] = build(i, r.indent)
        list.items[list.items.length - 1].children = child
        i = next
        continue
      }
      const task = /^\[[ xX]\]\s+/.test(r.text)
      list.items.push({ text: task ? r.text.replace(/^\[[ xX]\]\s+/, "") : r.text, task, children: null })
      i++
    }
    return [list, i]
  }
  return build(0, raws[0]?.indent ?? 0)[0]
}

function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n")
  const blocks: Block[] = []
  const used = new Map<string, number>()
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const fence = /^\s*(```|~~~)(.*)$/.exec(line)
    if (fence) {
      const body: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++])
      i++
      blocks.push({ t: "code", lang: fence[2].trim(), text: body.join("\n") })
      continue
    }
    const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
    if (h) {
      let id = slugify(h[2])
      const n = used.get(id) ?? 0
      used.set(id, n + 1)
      if (n) id += `-${n}`
      blocks.push({ t: "h", level: h[1].length, text: h[2], id })
      i++
      continue
    }
    if (/^\s*\|/.test(line) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) {
      const head = cells(line)
      const rows: string[][] = []
      i += 2
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]))
      blocks.push({ t: "table", head, rows })
      continue
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ t: "hr" })
      i++
      continue
    }
    if (/^\s*>/.test(line)) {
      const body: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""))
      blocks.push({ t: "quote", blocks: parseMarkdown(body.join("\n")) })
      continue
    }
    if (LIST_RE.test(line)) {
      const body: string[] = []
      while (i < lines.length && lines[i].trim() && (LIST_RE.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) body.push(lines[i++])
      // A blank line followed by an indented continuation or another item keeps the list going.
      while (i < lines.length && !lines[i].trim() && LIST_RE.test(lines[i + 1] ?? "") && /^\s/.test(lines[i + 1] ?? "")) {
        i++
        while (i < lines.length && lines[i].trim() && (LIST_RE.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) body.push(lines[i++])
      }
      blocks.push({ t: "list", list: parseList(body) })
      continue
    }
    const para: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s/.test(lines[i]) &&
      !/^\s*(```|~~~)/.test(lines[i]) &&
      !LIST_RE.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !(/^\s*\|/.test(lines[i]) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? ""))
    )
      para.push(lines[i++].trim())
    blocks.push({ t: "p", text: para.join(" ") })
  }
  return blocks
}

/** Where a link in a guide should go: other guides open here, relative files resolve on the site. */
function resolveHref(href: string): { href: string; external: boolean; anchor?: string } {
  if (href.startsWith("#")) return { href, external: false, anchor: slugify(href.slice(1)) }
  if (/^(https?:|mailto:)/.test(href)) return { href, external: !href.startsWith(SITE + "/#") }
  const file = href.split(/[?#]/)[0].split("/").pop() ?? ""
  const name = file.replace(/\.md$/, "")
  if (file.endsWith(".md")) {
    if (name === "SKILL" || name === "pane") return { href: "#/playbook/skill", external: false }
    if (TOPIC.has(name)) return { href: `#/playbook/${name}`, external: false }
  }
  return { href: `${SITE}/skills/pane/${href.replace(/^(\.\/|references\/)/, "")}`, external: true }
}

const INLINE = /(`[^`]+`)|(\*\*[^*]+?\*\*)|(\[[^\]]+\]\([^)\s]+\))|(\*[^*\s][^*]*?\*)|(<(https?:[^>\s]+)>)/g

function inline(text: string, key = "i"): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let last = 0
  let n = 0
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0
    if (at > last) out.push(text.slice(last, at))
    const k = `${key}-${n++}`
    if (m[1]) out.push(<code key={k}>{m[1].slice(1, -1)}</code>)
    else if (m[2]) out.push(<strong key={k}>{inline(m[2].slice(2, -2), k)}</strong>)
    else if (m[3]) {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(m[3])!
      const r = resolveHref(lm[2])
      out.push(
        r.anchor ? (
          <a
            key={k}
            href={r.href}
            onClick={(e) => {
              e.preventDefault()
              scrollToId(r.anchor!)
            }}
          >
            {inline(lm[1], k)}
          </a>
        ) : (
          <a key={k} href={r.href} {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}>
            {inline(lm[1], k)}
          </a>
        ),
      )
    } else if (m[4]) out.push(<em key={k}>{inline(m[4].slice(1, -1), k)}</em>)
    else if (m[6])
      out.push(
        <a key={k} href={m[6]} target="_blank" rel="noreferrer">
          {m[6]}
        </a>,
      )
    last = at + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function ListView({ list, k }: { list: List; k: string }) {
  const Tag = list.ordered ? "ol" : "ul"
  return (
    <Tag>
      {list.items.map((it, i) => (
        <li key={i} className={it.task ? "pbk-task" : undefined}>
          {inline(it.text, `${k}-${i}`)}
          {it.children && <ListView list={it.children} k={`${k}-${i}c`} />}
        </li>
      ))}
    </Tag>
  )
}

function Blocks({ blocks, k = "b" }: { blocks: Block[]; k?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        const key = `${k}${i}`
        switch (b.t) {
          case "h": {
            const H = `h${Math.min(b.level, 4)}` as "h1" | "h2" | "h3" | "h4"
            return (
              <H key={key} id={b.id}>
                {inline(b.text, key)}
              </H>
            )
          }
          case "p":
            return <p key={key}>{inline(b.text, key)}</p>
          case "code":
            return (
              <div key={key} className="pbk-pre" tabIndex={0} role="region" aria-label={b.lang ? `${b.lang} code` : "Code"}>
                <pre>
                  <code>{b.text}</code>
                </pre>
              </div>
            )
          case "list":
            return <ListView key={key} list={b.list} k={key} />
          case "table":
            return (
              <div key={key} className="pbk-table" tabIndex={0} role="region" aria-label="Table">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j}>{inline(c, `${key}h${j}`)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, ri) => (
                      <tr key={ri}>
                        {b.head.map((_, j) => (
                          <td key={j}>{inline(r[j] ?? "", `${key}r${ri}c${j}`)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case "quote":
            return (
              <blockquote key={key}>
                <Blocks blocks={b.blocks} k={`${key}q`} />
              </blockquote>
            )
          case "hr":
            return <hr key={key} />
        }
      })}
    </>
  )
}

/* ---------------------------------- Reader ---------------------------------- */

const cache = new Map<string, Promise<string>>()
function load(file: string) {
  let p = cache.get(file)
  if (!p) {
    p = fetch(file).then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.text()
    })
    p.catch(() => cache.delete(file))
    cache.set(file, p)
  }
  return p
}

type Doc = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; blocks: Block[] }

function useGuide(file: string | undefined) {
  const [doc, setDoc] = React.useState<Doc>({ status: "loading" })
  React.useEffect(() => {
    if (!file) return
    let live = true
    setDoc({ status: "loading" })
    load(file)
      .then((text) => {
        // A missing file on a dev server comes back as the app's HTML page.
        if (/^\s*<!doctype html/i.test(text)) throw new Error("not published yet")
        if (live) setDoc({ status: "ready", blocks: parseMarkdown(text) })
      })
      .catch((e: Error) => live && setDoc({ status: "error", message: e.message }))
    return () => {
      live = false
    }
  }, [file])
  return doc
}

function useActiveHeading(ids: string[]) {
  const [active, setActive] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!ids.length) return
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const onScroll = () => {
      let current: string | null = els[0]?.id ?? null
      for (const el of els) if (el.getBoundingClientRect().top < 120) current = el.id
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [ids])
  return active
}

function Reader({ topic }: { topic: Topic }) {
  const doc = useGuide(topic.file)
  const heads = React.useMemo(() => {
    if (doc.status !== "ready") return []
    const h2 = doc.blocks.filter((b): b is Extract<Block, { t: "h" }> => b.t === "h" && b.level === 2)
    return h2.length ? h2 : doc.blocks.filter((b): b is Extract<Block, { t: "h" }> => b.t === "h" && b.level === 3)
  }, [doc])
  const ids = React.useMemo(() => heads.map((h) => h.id), [heads])
  const active = useActiveHeading(ids)
  const plain = (s: string) => s.replace(/[`*]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  // Wide: the contents sit beside the guide and are always open. Narrow: they fold into a disclosure above it.
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 900))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const nav = (
    <>
      {heads.length > 0 && (
        <>
          <p className="pbk-toc-h">On this page</p>
          <ul>
            {heads.map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => scrollToId(h.id)} aria-current={active === h.id ? "location" : undefined}>
                  {plain(h.text)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="pbk-toc-h">Guides</p>
      <ul>
        {TOPICS.filter((t) => t.id !== "catalog").map((t) => (
          <li key={t.id}>
            <a href={`#/playbook/${t.id}`} aria-current={t.id === topic.id ? "page" : undefined}>
              {t.title}
            </a>
          </li>
        ))}
      </ul>
      <p className="pbk-toc-h">Source</p>
      <ul>
        <li>
          <a href={topic.file} target="_blank" rel="noreferrer">
            Raw markdown <ArrowUpRight size={11} aria-hidden style={{ display: "inline", verticalAlign: "-1px" }} />
          </a>
        </li>
      </ul>
    </>
  )

  return (
    <>
      <a href="#/playbook" className="pbk-back">
        <ArrowLeft size={14} aria-hidden /> Playbook
      </a>
      <div className="pbk-reader" ref={rootRef}>
        <article className="pbk-md pbk-enter" aria-busy={doc.status === "loading"}>
          {doc.status === "loading" && <p className="pbk-state">Loading {topic.title.toLowerCase()}…</p>}
          {doc.status === "error" && (
            <>
              <h1>{topic.title}</h1>
              <p className="pbk-state">
                This guide could not be loaded ({doc.message}). Read it at{" "}
                <a href={`${SITE}${topic.file}`} target="_blank" rel="noreferrer">
                  {SITE}
                  {topic.file}
                </a>
                .
              </p>
            </>
          )}
          {doc.status === "ready" && <Blocks blocks={doc.blocks} />}
        </article>
        <aside className="pbk-aside" aria-label="Guide navigation">
          <div className="pbk-toc">
            {wide ? (
              nav
            ) : (
              <details>
                <summary>Contents and guides</summary>
                {nav}
              </details>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}

/* ---------------------------------- Index ----------------------------------- */

function Index() {
  return (
    <>
      <h1 className="pbk-h1">Playbook</h1>
      <p className="pbk-lead">
        How Pane&rsquo;s author works with agents, written down once: landing pages, decks, reports, sound, film and the look underneath them. One section per craft, each with the rules that matter
        most, the pieces that implement them and the full guide.
      </p>

      <div className="pbk-use">
        <p>Give your agent this page, or connect the MCP server and ask it for the guide. It will read the index, pick the guide for the job and take it from there.</p>
        <div className="pbk-row">
          <code>{MCP_LINE}</code>
          <CopyButton text={MCP_LINE} label="Copy the MCP install command" />
        </div>
        <div className="pbk-actions">
          <CopyButton text={PROMPT} label="Copy the playbook prompt" className="pbk-btn" />
          <a href="#/playbook/playbook" className="pbk-quiet">
            Read the index <ArrowUpRight size={14} aria-hidden />
          </a>
          <a href="#/mcp" className="pbk-quiet">
            Other clients
          </a>
        </div>
        <p className="pbk-files">
          Plain files for any agent: <a href="/llms.txt">/llms.txt</a> and <a href="/skills/pane/playbook.md">/skills/pane/playbook.md</a>
        </p>
      </div>

      <ul className="pbk-jump" aria-label="Crafts">
        {CRAFTS.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => scrollToId(`pbk-craft-${c.id}`)}>
              {c.title}
            </button>
          </li>
        ))}
      </ul>

      <div className="pbk-crafts">
        {CRAFTS.map((c) => (
          <section key={c.id} id={`pbk-craft-${c.id}`} className="pbk-craft" aria-labelledby={`pbk-h-${c.id}`}>
            <div>
              <h2 id={`pbk-h-${c.id}`}>{c.title}</h2>
              <div className="pbk-guides">
                {c.guides.map((g) => (
                  <a key={g} href={`#/playbook/${g}`} className="pbk-guide">
                    {c.guides.length > 1 ? TOPIC.get(g)?.title : "Read the guide"}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <p className="pbk-purpose">{c.purpose}</p>
              <ul className="pbk-rules">
                {c.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              {c.pieces.length > 0 && (
                <dl className="pbk-pieces">
                  <dt>{c.pieces.length === 1 && !c.pieces[0].href.startsWith("#/studio") ? "Piece" : c.pieces.every((p) => p.href === "#/studio") ? "Tool" : "Pieces"}</dt>
                  {c.pieces.map((p) => (
                    <dd key={p.href}>
                      <a href={p.href}>{p.label}</a>
                    </dd>
                  ))}
                </dl>
              )}
            </div>
          </section>
        ))}
      </div>

      <section className="pbk-more" aria-labelledby="pbk-more-h">
        <h2 id="pbk-more-h">Also in the playbook</h2>
        <ul>
          {(["skill", "instrument", "catalog"] as const).map((id) => {
            const t = TOPIC.get(id)!
            return (
              <li key={id}>
                <a href={`#/playbook/${id}`}>
                  <span>{t.title}</span>
                  <span>{t.line}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

/* ----------------------------------- Page ----------------------------------- */

export default function PlaybookPage({ topic }: { topic?: string }) {
  const t = topic ? TOPIC.get(topic) : undefined
  React.useEffect(() => {
    const prev = document.title
    document.title = t ? `${t.title} · Pane playbook` : "Playbook · Pane"
    return () => {
      document.title = prev
    }
  }, [t])
  return (
    <div className="pbk">
      <style href="playbook-page" precedence="default">
        {CSS}
      </style>
      {topic && !t ? (
        <>
          <a href="#/playbook" className="pbk-back">
            <ArrowLeft size={14} aria-hidden /> Playbook
          </a>
          <p className="pbk-state" style={{ marginTop: 24 }}>
            There is no guide called &ldquo;{topic}&rdquo;. The guides are: {TOPICS.map((x) => x.id).join(", ")}.
          </p>
        </>
      ) : t ? (
        <Reader key={t.id} topic={t} />
      ) : (
        <Index />
      )}
    </div>
  )
}
