"""Fails when a registry ui/block piece exports its sample data under a name other than DEFAULT_*.

Agents and the guides look for a piece's sample data in an exported `DEFAULT_<PIECE>` constant (or `DEFAULT_<PIECE>_<PART>`
when a piece has several). A piece with no sample data needs no constant; only pieces that export sample data are checked.

An export counts as sample data when either
  - its name says so: it contains sample / example / mock / fixture / demo, or starts with `default` in camelCase; or
  - it is an array or object literal the piece itself falls back to for a prop (`prop = NAME` or `prop ?? NAME`).
Constants ending in _DEFAULTS (settings for a piece's controls) and _LOOP / _DURATION-style numbers are not sample data.
A deprecated alias kept for old imports is allowed: `/** @deprecated … */ export const OLD = DEFAULT_NEW`.

Run: python3 scripts/check-sample-names.py   (build-llms.py runs it, so `npm run build` fails on a wrong name)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAMED = re.compile(r"sample|example|mock|fixture|demo", re.I)
EXPORT = re.compile(r"^export const ([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*(.*)$", re.M)


def problems(path: Path) -> list[str]:
    text = path.read_text()
    out = []
    for m in EXPORT.finditer(text):
        name, init = m.group(1), m.group(2).strip()
        if name.startswith("DEFAULT_"):
            continue
        before = text[: m.start()].rstrip().splitlines()[-3:]
        if re.fullmatch(r"DEFAULT_\w+", init.rstrip(";")) and any("@deprecated" in line for line in before):
            continue  # a deprecated alias of a DEFAULT_* constant
        is_data = init.startswith(("[", "{"))
        named = bool(NAMED.search(name)) or bool(re.match(r"default[A-Z]", name))
        fallback = is_data and not name.endswith("_DEFAULTS") and re.search(
            rf"(?:\b\w+\s*=\s*|\?\?\s*){re.escape(name)}\b(?!\s*[.\[(])", text
        )
        if named or fallback:
            why = "its name says sample data" if named else "a prop falls back to it"
            out.append(f"{path.relative_to(ROOT)}: export `{name}` is sample data ({why}); name it DEFAULT_<PIECE>[_<PART>] "
                       f"and keep `{name}` as a /** @deprecated */ alias")
    return out


def main() -> int:
    items = json.loads((ROOT / "registry.json").read_text())["items"]
    files = sorted({f["path"] for i in items if i["type"] in ("registry:ui", "registry:block") for f in i.get("files", [])
                    if f["path"].endswith(".tsx") and f["path"].startswith("src/components/")})
    found = [p for f in files if (ROOT / f).exists() for p in problems(ROOT / f)]
    for p in found:
        print("sample-data name: " + p, file=sys.stderr)
    if found:
        print(f"check-sample-names: {len(found)} sample-data export(s) not named DEFAULT_*", file=sys.stderr)
        return 1
    print(f"check-sample-names: ok ({len(files)} ui/block files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
