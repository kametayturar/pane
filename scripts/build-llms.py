"""Writes public/llms.txt (the catalog an AI coding agent reads) and publishes the Pane skill under public/skills/.

The catalog comes from the gallery's RAW_GROUPS in src/App.tsx, so it never drifts from the site.
Run: python3 scripts/build-llms.py   (also the first step of `npm run build`, so every deploy publishes fresh guides)
"""
import json
import re
import subprocess
import sys
from pathlib import Path

SITE = "https://paneui.vercel.app"
app = Path("src/App.tsx").read_text()
block = app[app.index("const RAW_GROUPS") : app.index("const GROUPS =")]
FOLDER = {"ui": "components/ui", "ill": "components/illustrations", "mo": "components/motion", "bl": "components/blocks"}
KIND = {"ui": "component", "ill": "illustration", "mo": "motion effect", "bl": "block"}
PRIVATE = set(json.loads(Path("scripts/private.json").read_text())) if Path("scripts/private.json").exists() else set()
TAGS = json.loads(Path("src/data/tags.json").read_text())["entries"]

groups = []
screens = []  # full app screens (entries written as `{ slug: … }` without a kind helper), listed in their own section
for g in re.finditer(r'label: "([^"]+)",\s*entries: \[(.*?)\n    \],', block, re.S):
    label, body = g.group(1), g.group(2)
    for m in re.finditer(r'\n\s*\{ slug: "([^"]+)",[^\n]*?name: "([^"]+)",[^\n]*?description: "((?:[^"\\]|\\.)*)"', body):
        if m.group(1) not in PRIVATE and Path(f"src/components/screens/{m.group(1)}.tsx").exists():
            screens.append(m.groups())
    rows = re.findall(r'(ui|ill|mo|bl)\(\{ slug: "([^"]+)",[^\n]*?name: "([^"]+)",[^\n]*?description: "((?:[^"\\]|\\.)*)"', body)
    # Public catalog: skip private pieces and anything whose files aren't here.
    rows = [r for r in rows if r[1] not in PRIVATE and Path(f"src/{FOLDER[r[0]]}/{r[1]}.tsx").exists() and Path(f"src/demos/{r[1]}.demo.tsx").exists()]
    if rows:
        groups.append((label, rows))

# The playbook topics (skills/pane/references/<topic>.md), listed in llms.txt; the MCP server serves the same files.
PLAYBOOK = [
    ("playbook", "the index: every guide in one line"),
    ("skill", "the overview (also at /skills/pane.md): putting Pane into a project, building a new piece"),
    ("look", "tokens, type, one easing, motion with a job, art"),
    ("build", "how a piece is made and the done-checklist"),
    ("glass", "the Liquid Glass recipe"),
    ("instrument", "the Instrument kit look"),
    ("hand-drawn", "canvas art drawn with pastel, crayon and pencil, and the emotion-brief prompt"),
    ("landing", "a product landing page from the landing sections, copy rules, the slop list"),
    ("presentations", "decks: the page system, one message per slide, the slide pieces"),
    ("explainers", "reports, handoffs and explainer pages: visual first, details on click, the Learn layer"),
    ("sound", "UI sounds and film sound: cues, layering, loudness"),
    ("video", "product and explainer films in Remotion: beat grid, cursor and callouts, render and measure"),
    ("spreadsheets", "Excel growth models and work plans behind a deck: inputs to outputs, scenario switch, checks, Gantt"),
    ("prototypes", "clickable mock-ups and design-options pages: one HTML file or a Pane app, labelled sample data, scripted states"),
    ("icons", "app icons, tab icons and marks: options drawn in code, judged at 16 px first, the whole file set"),
    ("agent-ui", "the interface of an agent product: a piece and a rule for each moment of a run, one status vocabulary, composing a full agent screen"),
    ("agentic-work", "how the owner runs agents: splitting a job, worker briefs, checking results, the handoff, git rules"),
    ("catalog", "every piece with tags and install commands, plus recipes per page type"),
]

REG_ITEMS = json.loads(Path("registry.json").read_text())["items"]
registry = {i["name"] for i in REG_ITEMS}

# Which pieces bring Mono and Glass with them outside the Pane site. scripts/build-styles.py writes every piece's Mono and
# Glass rules into its own CSS (the pane:looks block) and sync-registry.py gives each piece that reads the --pane-* Glass
# tokens `pane-tokens`, so a piece with html[data-style] rules carries the styles itself. A piece with a backdrop-filter of its
# own outside any style rule is glass by design in every style. Of the ones with their own Glass, those that put a
# backdrop-filter on a surface under Glass draw their own glass card: never wrap them in another glass panel. A piece with
# no style rules at all has no tokens to restyle and looks the same in every style.
TOKENS_URL = f"{SITE}/r/pane-tokens.json"
_SRC = {"ui": "src/components/ui", "ill": "src/components/illustrations", "mo": "src/components/motion", "bl": "src/components/blocks"}
_deps = {i["name"]: i.get("registryDependencies", []) for i in REG_ITEMS}
MONO_OWN: set[str] = set()
GLASS_OWN: set[str] = set()
OWN_GLASS: set[str] = set()  # draws its own glass surface under Glass
ALWAYS_GLASS: set[str] = set()  # glass in every style, by design
for kind_, path_ in _SRC.items():
    for f in Path(path_).glob("*.tsx"):
        css = re.sub(r"/\*.*?\*/", "", f.read_text(), flags=re.S)
        rules = [(m.group(1), m.group(2)) for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css)]
        tokens = TOKENS_URL in _deps.get(f.stem, [])
        if tokens or 'data-style="mono"' in css or ':not([data-style="glass"])' in css:
            MONO_OWN.add(f.stem)
        if tokens or 'data-style="glass"' in css:
            GLASS_OWN.add(f.stem)
            if any('data-style="glass"' in sel and re.search(r"backdrop-filter:\s*(blur|url)", body) for sel, body in rules):
                OWN_GLASS.add(f.stem)
        # glass by design: a backdrop-filter in every style, and no Glass rule of its own written by hand (outside pane:looks)
        hand = re.sub(r"/\*.*?\*/", "", re.sub(r"/\* pane:looks – generated.*?/\* /pane:looks \*/", "", f.read_text(), flags=re.S), flags=re.S)
        hand_rules = [(m.group(1), m.group(2)) for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", hand)]
        if any("data-style" not in sel and re.search(r"backdrop-filter:\s*(blur|url)", body) for sel, body in rules) and not any(
            'data-style="glass"' in sel and re.search(r"backdrop-filter:\s*(blur|url)", body) for sel, body in hand_rules
        ):
            ALWAYS_GLASS.add(f.stem)


def styles_note(slug: str) -> str:
    mono, glass = slug in MONO_OWN, slug in GLASS_OWN
    tail = "; draws its own glass surface in Glass (do not wrap it in another glass panel)" if slug in OWN_GLASS else ""
    if slug in ALWAYS_GLASS:
        return "Glass by design in every style" + ("; Mono: built in." if mono else ".")
    if mono and glass:
        return f"Mono/Glass: built in{tail}."
    if glass:
        return f"Glass: built in{tail}; Mono: no changes."
    if mono:
        return "Mono: built in; Glass: no changes."
    return "Same in every style (no tokens to restyle)."


count = 0
lines = [
    "# Pane",
    "",
    "> Open-source (MIT) React UI for AI products and agents: components, blocks, animated illustrations and",
    "> motion effects. Each piece is ONE self-contained .tsx file (its own CSS and tokens, light + dark, reduced motion,",
    "> keyboard and screen reader support) with a built-in demo state so it works with no props, plus typed props for real data.",
    "",
    "## How to use this catalog (for AI coding agents)",
    "",
    "### Install",
    "",
    f"- Easiest, works in any React project (no shadcn needed): `curl -sO {SITE}/add.mjs && node add.mjs <slug> [<slug>…]`.",
    "  It writes each piece to `src/components/...` (or `components/...`), creates `lib/utils.ts` if a piece needs it,",
    "  checks the `@/` alias and prints the npm packages to install (usually `lucide-react`).",
    f"- In a project that already has shadcn set up (a `components.json`): `npx shadcn@latest add {SITE}/r/<slug>.json -y --overwrite`.",
    "  `--overwrite` is needed because Pane's `lib/utils.ts` (clsx + tailwind-merge) replaces shadcn's `export { cn } from \"cn\"`;",
    "  without it the CLI stops at an overwrite prompt even with `-y` and writes nothing. It also overwrites piece files you edited,",
    "  so re-add a customised piece with care. Without `components.json` the shadcn CLI stops at an interactive prompt – use add.mjs instead.",
    "- No project yet? `npx shadcn@latest init -t vite -b radix -p nova -n <app> -y --no-monorepo && cd <app>` creates Vite + React +",
    "  Tailwind v4 + shadcn with no prompts (`-b` picks the component library and `-p` the preset, the two questions init would",
    "  otherwise ask). The template already points `@/` at `src/` in vite.config.ts and tsconfig.",
    "- Glass outside the Pane site: `add.mjs` writes the Glass tokens to `pane-tokens.css` (import it once) and `components/glass-defs.tsx`",
    "  for any piece that needs them; render `<GlassDefs />` once and set `data-style=\"glass\"` on `<html>`.",
    "  Each piece carries its own Mono and Glass rules, so they work outside the site too; its line says `Mono/Glass: built in`,",
    "  `Glass by design` (glass in every style) or `Same in every style`. `draws its own glass surface` means: place it bare on the page, never inside a",
    f"  glass panel of yours (no glass on glass). Put colour behind Glass with `glass-backdrop`; the recipe for your own surfaces: {SITE}/skills/pane/glass.md",
    f"- By hand: fetch `{SITE}/r/<slug>.json` and write `files[0].content` to `<src>/` + `files[0].target`.",
    "",
    "### Project prerequisites",
    "",
    "- React 19 + react-dom. Many pieces use `lucide-react`. About half import `cn` from `@/lib/utils`.",
    "- The `@/` import alias must resolve to your source folder in BOTH the bundler and TypeScript:",
    "  tsconfig `\"paths\": { \"@/*\": [\"./src/*\"] }` and (Vite) `resolve: { alias: { \"@\": path.resolve(import.meta.dirname, \"src\") } }`.",
    "  (`__dirname` is undefined in an ES-module Vite config; use `import.meta.dirname`.)",
    "- Pieces ship their own CSS (a `<style>` tag inside the file) – Tailwind is NOT required, and you don't need the demos.",
    "",
    "### Theming",
    "",
    "- Dark mode: pieces switch when an ancestor has the class `dark` or `data-theme=\"dark\"`. To follow the OS, add to your entry file:",
    "  `const mq = matchMedia('(prefers-color-scheme: dark)'); const sync = () => document.documentElement.classList.toggle('dark', mq.matches); sync(); mq.addEventListener('change', sync)`.",
    "- Brand colour: illustrations, motion pieces and many blocks take an `accent` prop – pass a CSS colour or a variable (`accent=\"var(--brand)\"`).",
    "  Every piece also exposes tokens on its root (`--<prefix>-accent`, `-ink`, `-surface`, `-font`, `-ease`). Override them with a selector",
    "  at least as specific as the piece's own dark rule, e.g. `html .aia, html.dark .aia { --aia-accent: #4f46e5; }` – a plain `.aia {}` loses in dark mode.",
    "- Type: set `--pane-font` on `:root` to change the font of every piece at once (a piece's own `--<prefix>-font` still wins).",
    "  The prefix is the root class of the piece (open the file – it's the first selector in its CSS).",
    "- Tailwind v4: pieces' CSS is unlayered, so it beats Tailwind utilities (which live in `@layer`). Put layout classes on a wrapper",
    "  element around the piece instead of on the piece itself.",
    "",
    "### Behaviour",
    "",
    "- Every piece works with no props (built-in demo content/simulation). Pass your real content through props – read the file's exported types.",
    "- Some pieces start their animation when they mount (e.g. `ai-answer`, `thinking-state`). Below the fold, mount them when they scroll",
    "  into view (an IntersectionObserver gate) so people see the motion. Illustrations and motion pieces already wait until visible.",
    f"- Live preview of every piece: {SITE}/#/<slug>",
    f"- Skill (house style, build method, glass recipe – follow it when you compose pages): {SITE}/skills/pane.md",
    "",
    "## The playbook (read before designing anything)",
    "",
    "Pane is also the owner's playbook for agentic work: one markdown guide per craft. Start with the index, then read the guide",
    f"for the job in front of you. Over MCP: `get_guide` with the topic. Over HTTP: {SITE}/skills/pane/<topic>.md. On the site: {SITE}/#/playbook.",
    "",
    *[f"- `{t}` – {d}: {SITE}/skills/pane/{t}.md" for t, d in PLAYBOOK],
    "",
    "## Recipes (which pieces fit which page)",
    "",
    "- **A whole product:** start from a Meridian screen that matches the job – `mission-control` (multi-agent ops),",
    "  `research-desk` (reports with sources), `agent-workbench` (co-editing with an agent), `eval-lab` (model evals), `task-tracker` (board/list/timeline),",
    "  `ops-dashboard` (business KPIs), `accounting` (reconcile, invoices, ledger, P&L), `finance` (cash runway, budgets, spend). Each is one file:",
    "  keep its rail and top bar, replace the content with your data. Kit: `instrument-shell`, `instrument-form`, `spec-table`, `readout-bar`,",
    "  `instrument-hero`, `instrument-pricing`, `provenance-trail`, `confidence-dither`, `run-scrubber`, `token-scope`.",
    "- **Landing page:** hero = `dither-field` or `gradient-floor` or `grid-background` behind `text-reveal`; or an illustration like `neural-panels` or `data-flow`.",
    "  How it works = `pipeline-steps` or `step-cards`. Integrations = `integration-beam` or `logo-cluster`. Product demo = an AI block",
    "  (`ai-answer`, `ai-chat`, `agent-orchestrator`). Social proof = `logo-marquee`, `testimonial-wall`. Pricing numbers = `number-ticker`. Buttons = `button`.",
    "- **AI chat app:** `ai-chat` (full block) or compose `chat-composer` / `ai-composer` + `ai-answer` + `thinking-state` + `tool-call-card` + `message-actions`;",
    "  side assistant = `ai-side-panel`; model choice = `model-picker`; usage = `usage-meter`; reasoning that resolves into the answer = `thought-stack`; reasoning effort = `effort-sentence`.",
    "- **Agent product:** `agent-orchestrator`, `agent-tasks`, `agent-approvals`, `agent-routines`, `agent-plan`, `approval-card`, `action-drum` (confirm an irreversible action), `odometer` (background progress that stops on what needs you), `fill-in` (a clarifying question mid-task), `undo-countdown` (undo window after an agent acts), `plan-words` (edit a plan before it runs), `same-page` (handoff between agents), `tool-headline` (tool in use right now), `scope-words` (grant access), `merge-range` (parallel sub-agents merge), `steer-swap` (redirect a run), `pulled-focus` (catch up after a break), `run-health` (how a recurring run has been doing).",
    "- **Coding agent:** `diff-review` (accept or reject an agent's hunks, then apply), `terminal-transcript` (its shell session as command blocks), `change-tree` (the files it touched).",
    "- **Analytics / data:** KPI numbers with `number-ticker`, charts `sunburst`, `sankey-flow`, `streamgraph`, `treemap`, `race-bar-chart`, `realtime-stream`,",
    "  tables `data-grid`; blocks `cohort-retention`, `mrr-waterfall`, `usage-forecast`, `journey-flow`.",
    "- **Dashboard:** `range-bar` (the range, comparison and filters above it), `metric-card` (KPIs that say why they moved; its `MetricGrid` lays several out), `plain-charts` (line, area, bar, combo, donut), `breakdown-list` (how a total splits, with a limit).",
    "- **App chrome & polish:** `command-menu`, `dock`, `morph-nav`, `toaster`, `notification-stack`, `segmented-control`, `glass-*`, empty states (`empty-calendar`, `ghosted-chat`).",
    "",
]
for label, rows in groups:
    lines += [f"## {label}", ""]
    for kind, slug, name, desc in rows:
        desc = desc.replace("\\'", "'")
        install = f"node add.mjs {slug}" if slug in registry else "(not in the registry yet)"
        tags = ", ".join(TAGS.get(slug, {}).get("tags", []))
        lines.append(f"- **{name}** (`{slug}`, {KIND[kind]}) – {desc} Tags: {tags}. {styles_note(slug)} File: `{FOLDER[kind]}/{slug}.tsx`. Install: `{install}`")
        count += 1
    lines.append("")
lines += [
    "## Screens",
    "",
    "Full app screens built from the pieces above; keep the rail and top bar, replace the content with your data.",
    "",
    *[
        f"- **{name}** (`{slug}`, screen) – {desc.replace(chr(92) + chr(39), chr(39))} File: `components/screens/{slug}.tsx`. "
        f"Install: `node add.mjs {slug}`. Preview: {SITE}/#/{slug}"
        for slug, name, desc in screens
    ],
    "",
    "## Backdrop",
    "",
    f"- **Backdrop** (`backdrop`) – the stage illustrations sit on: plain, dots, halftone, grid, drift, floor, aurora, dither. File: `components/motion/backdrop.tsx`. Install: `npx shadcn@latest add {SITE}/r/backdrop.json`",
    "",
]
Path("public/llms.txt").write_text("\n".join(lines))

# The catalog the Pane MCP server (api/mcp.ts) searches. Sources stay in public/r/<slug>.json and are fetched on demand.
TAGFILE = json.loads(Path("src/data/tags.json").read_text())
catalog = {
    "site": SITE,
    "pieces": [
        {
            "slug": slug,
            "name": name,
            "kind": KIND[kind],
            "group": label,
            "description": desc.replace("\\'", "'"),
            "tags": TAGS.get(slug, {}).get("tags", []),
            "keywords": TAGS.get(slug, {}).get("keywords", []),
            "file": f"{FOLDER[kind]}/{slug}.tsx",
            "inRegistry": slug in registry,
            "styles": styles_note(slug),
        }
        for label, rows in groups
        for kind, slug, name, desc in rows
    ],
    "synonyms": TAGFILE.get("synonyms", {}),
    "vocab": TAGFILE.get("vocab", []),
    "skills": [
        {k: s.get(k) for k in ("id", "name", "description", "category", "repo", "path", "install", "bestFor", "examplePrompt", "license")}
        for s in json.loads(Path("src/data/skills.json").read_text())
    ],
}
Path("api").mkdir(exist_ok=True)
Path("api/_catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n")
Path("public/skills").mkdir(parents=True, exist_ok=True)
# The Pane skill: a catalog snapshot inside it, and the whole skill published on the site for agents to read.
Path("skills/pane/references/catalog.md").write_text("\n".join(lines))


# SKILL.md links its guides as `references/<topic>.md` and the guides link each other as `<topic>.md`. That works in
# the repo, but on the site SKILL.md is /skills/pane.md, so a relative link would resolve to /skills/references/….
# Published copies get absolute links instead (the MCP server serves these same files, so it gets them too).
def absolute_links(text: str) -> str:
    return re.sub(r"\]\((?:\./)?(?:references/)?([a-z0-9-]+\.md)\)", rf"]({SITE}/skills/pane/\1)", text)


def publish(src: Path, dest: str) -> None:
    Path(dest).write_text(absolute_links(src.read_text()))


# glass.md lists the pieces with their own Glass between two markers; keep that list in step with the registry.
GLASS_MD = Path("skills/pane/references/glass.md")
_g = GLASS_MD.read_text()
_start, _end = "<!-- own-glass:start (written by scripts/build-llms.py) -->", "<!-- own-glass:end -->"
if _start in _g and _end in _g:
    _names = {slug: name for _, rows in groups for _, slug, name, _ in rows}
    _fmt = lambda xs: ", ".join(f"`{x}`" for x in sorted(xs) if x in _names)
    _block = (
        f"{_start}\n"
        f"- **Draw their own glass surface** (place them bare; never inside a glass panel of yours): {_fmt(OWN_GLASS - ALWAYS_GLASS)}.\n"
        f"- **Carry Mono and Glass, no glass surface of their own** (put them on your glass panel if you want one): {_fmt((MONO_OWN & GLASS_OWN) - OWN_GLASS - ALWAYS_GLASS)}.\n"
        f"- **Glass by design, in every style** (they are the glass): {_fmt(ALWAYS_GLASS)}.\n"
        + (f"- **Partly**: {_fmt((MONO_OWN ^ GLASS_OWN) - ALWAYS_GLASS)} (llms.txt says which half).\n" if _fmt((MONO_OWN ^ GLASS_OWN) - ALWAYS_GLASS) else "")
        + (f"- **Same in every style** (no tokens of their own to restyle): {_fmt(set(_names) - MONO_OWN - GLASS_OWN - ALWAYS_GLASS)}.\n"
           if _fmt(set(_names) - MONO_OWN - GLASS_OWN - ALWAYS_GLASS) else "")
        + "- Screens carry their Mono and Glass rules the same way.\n"
        f"{_end}"
    )
    GLASS_MD.write_text(_g[: _g.index(_start)] + _block + _g[_g.index(_end) + len(_end):])

publish(Path("skills/pane/SKILL.md"), "public/skills/pane.md")
Path("public/skills/pane").mkdir(parents=True, exist_ok=True)
publish(Path("skills/pane/SKILL.md"), "public/skills/pane/skill.md")  # so the `skill` topic resolves like every other topic
for ref in Path("skills/pane/references").glob("*.md"):
    publish(ref, f"public/skills/pane/{ref.name}")

# Every topic must resolve the same three ways: the playbook table, /skills/pane/<topic>.md and the MCP get_guide map.
table = set(re.findall(r"^\| `([a-z-]+)` \|", Path("skills/pane/references/playbook.md").read_text(), re.M)) | {"playbook"}
mcp = set(re.findall(r'^  "?([a-z-]+)"?: "/skills/pane/\1\.md",$', Path("api/mcp.ts").read_text(), re.M))
listed = {t for t, _ in PLAYBOOK}
site = set(re.findall(r'\{ id: "([a-z-]+)", title: "[^"]+", file: "/skills/pane/\1\.md"', Path("src/playbook-page.tsx").read_text()))
missing = [t for t in sorted(table) if not Path(f"public/skills/pane/{t}.md").exists()]
if missing or table != mcp or table != listed or table != site:
    raise SystemExit(
        f"playbook topics disagree: no file for {missing}; table only {sorted(table - mcp)} / MCP only {sorted(mcp - table)}; "
        f"table vs llms.txt list {sorted(table ^ listed)}; table vs #/playbook page {sorted(table ^ site)}"
    )
# Sample data has one name everywhere: DEFAULT_<PIECE>. A piece that exports sample data under another name fails the build.
if subprocess.run([sys.executable, str(Path(__file__).with_name("check-sample-names.py"))]).returncode:
    raise SystemExit("sample data must be exported as DEFAULT_<PIECE> (see scripts/check-sample-names.py)")
print(
    f"wrote public/llms.txt ({count} pieces + {len(screens)} screens = {count + len(screens)}, the README's number), "
    "skills/pane/references/catalog.md and public/skills/pane*"
)
