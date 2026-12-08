"""Adds a registry.json item for every component file that doesn't have one yet, and keeps every item's registry
dependencies pointing at Pane's own items.

Titles and descriptions come from the gallery catalog in src/App.tsx, so there is one source of truth. Existing items keep
their text; only their registryDependencies are normalised:
  - `utils` becomes Pane's own utils item by URL (clsx + tailwind-merge). A bare "utils" resolves to shadcn's current
    default instead, which installs a different `cn` package.
  - a piece whose source reads the html-level Glass tokens (`var(--pane-…)`) or the refraction filters (`#pane-glass-…`)
    depends on `pane-tokens` (those tokens as CSS plus <GlassDefs />), so Glass works outside the Pane site.
Every piece's Mono and Glass rules (written into its CSS by build-styles.py) read those tokens, so run build-styles first.
Run: python3 scripts/build-styles.py && python3 scripts/sync-registry.py && npx shadcn@latest build
"""
import json
import re
from pathlib import Path

KINDS = {"ui": "registry:ui", "blocks": "registry:block", "illustrations": "registry:ui", "motion": "registry:ui", "screens": "registry:block"}
BASE = "https://paneui.vercel.app/r"
UTILS = f"{BASE}/utils.json"
TOKENS = f"{BASE}/pane-tokens.json"
OWN = [
    {
        "name": "utils",
        "type": "registry:lib",
        "title": "Utils",
        "description": "The cn() class helper every Pane piece imports: clsx for conditional classes, tailwind-merge to resolve conflicting Tailwind classes.",
        "dependencies": ["clsx", "tailwind-merge"],
        "registryDependencies": [],
        "files": [{"path": "src/lib/utils.ts", "type": "registry:lib", "target": "lib/utils.ts"}],
    },
    {
        "name": "pane-tokens",
        "type": "registry:item",
        "title": "Pane Tokens",
        "description": "The html-level --pane-* tokens for the Glass style and the refraction filters (<GlassDefs />), so data-style=\"glass\" works outside the Pane site.",
        "dependencies": [],
        "registryDependencies": [],
        "files": [{"path": "src/glass-defs.tsx", "type": "registry:component", "target": "components/glass-defs.tsx"}],
        "css": {},
    },
]
SIBLING = re.compile(r'from "@/components/(?:ui|blocks|illustrations|motion)/([a-z0-9-]+)"')
NEEDS_TOKENS = re.compile(r"var\(--pane-(?!font\b)|#pane-glass-")  # --pane-font is an optional page-level font, not a Glass token

TARGETS = {"ui": "components/ui/{}.tsx", "illustrations": "components/illustrations/{}.tsx", "motion": "components/motion/{}.tsx", "blocks": "components/blocks/{}.tsx", "screens": "components/screens/{}.tsx"}

app = Path("src/App.tsx").read_text()
catalog = {
    m.group(1): (m.group(2), m.group(3))
    for m in re.finditer(r'slug: "([^"]+)", name: "([^"]+)",[^\n]*?description: "((?:[^"\\]|\\.)*)"', app)
}

reg_path = Path("registry.json")
reg = json.loads(reg_path.read_text())
have = {item["name"] for item in reg["items"]}
added = []
for own in OWN:
    if own["name"] not in have:
        reg["items"].append(own)
        have.add(own["name"])
        added.append(own["name"])

for kind, rtype in KINDS.items():
    for f in sorted(Path(f"src/components/{kind}").glob("*.tsx")):
        slug = f.stem
        if slug in have:
            continue
        src = f.read_text()
        title, desc = catalog.get(slug, (slug.replace("-", " ").title(), ""))
        if slug == "backdrop":
            title, desc = "Backdrop", "The stage an illustration sits on: plain, dots, halftone, grid, drift, floor or aurora, with accent, speed and pause."
        file = {"path": str(f), "type": rtype}
        if kind in TARGETS:
            file["target"] = TARGETS[kind].format(slug)
        item = {
            "name": slug,
            "type": rtype,
            "title": title,
            "description": desc,
            "dependencies": ["lucide-react"] if "lucide-react" in src else [],
            "registryDependencies": ["utils"] if "@/lib/utils" in src else [],  # normalised to the URL below
            "files": [file],
        }
        reg["items"].append(item)
        added.append(slug)

changed = 0
for item in reg["items"]:
    if item["name"] in ("utils", "pane-tokens"):
        continue
    deps = [UTILS if d == "utils" else d for d in item.get("registryDependencies", [])]
    if any(NEEDS_TOKENS.search(Path(f["path"]).read_text()) for f in item["files"] if Path(f["path"]).exists()) and TOKENS not in deps:
        deps.append(TOKENS)
    # a piece that imports another piece (beat-timeline uses ui-sounds) depends on that item, so installers fetch both
    for f in item["files"]:
        if Path(f["path"]).exists():
            for other in SIBLING.findall(Path(f["path"]).read_text()):
                if other in have and f"{BASE}/{other}.json" not in deps:
                    deps.append(f"{BASE}/{other}.json")
    if deps != item.get("registryDependencies", []):
        item["registryDependencies"] = deps
        changed += 1

reg_path.write_text(json.dumps(reg, indent=2, ensure_ascii=False) + "\n")
print(f"{len(added)} added: {' '.join(added)}" if added else "no items added", f"· {changed} items' registryDependencies updated")
