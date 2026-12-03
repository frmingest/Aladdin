#!/usr/bin/env python3
"""Asset licence gate: every shipped asset has a row in the licence table (Mr Market starter kit, handbook/06-quality).

Copy to `scripts/check_asset_licences.py`. Standard library only.

Walks `frontend/public/` and `frontend/src/assets/` and reads `docs/compliance/asset-licences.md`. A file is covered when
a TABLE ROW of that document names it in backticks, as a path relative to `frontend/` (or to the repo root), a folder
ending in `/` (covers everything below it), or a glob such as `public/models/kaykit/*.glb`.

Rows under a heading that says "gap" or "not recorded" do not count: that list is the debt, not the licence.
Licence texts (`LICENSE*`, `CREDITS*`, `*.license`) are exempt: they are the evidence, not an asset.
Exit 1 and the list of uncovered files.
"""

from __future__ import annotations

import argparse
import fnmatch
import re
import sys
from pathlib import Path

TICKS = re.compile(r"`([^`]+)`")
EXEMPT = re.compile(r"^(LICENSE|LICENCE|CREDITS|COPYING)|\.licen[cs]e$", re.IGNORECASE)
DEBT_HEADING = re.compile(r"gap|not recorded", re.IGNORECASE)


def covered_patterns(md: str) -> list[str]:
    """Backticked paths on table rows outside a 'gaps' section."""
    pats: list[str] = []
    in_debt = False
    for line in md.splitlines():
        if line.startswith("#"):
            in_debt = bool(DEBT_HEADING.search(line))
            continue
        if in_debt or not line.lstrip().startswith("|"):
            continue
        pats += [p.strip().lstrip("./") for p in TICKS.findall(line) if "/" in p or "*" in p or "." in p]
    return pats


def is_covered(rel: str, patterns: list[str]) -> bool:
    """rel is relative to the repo root, for example frontend/public/models/a.glb."""
    short = rel[len("frontend/"):] if rel.startswith("frontend/") else rel
    for p in patterns:
        if p.endswith("/"):
            if rel.startswith(p) or short.startswith(p):
                return True
        elif fnmatch.fnmatchcase(rel, p) or fnmatch.fnmatchcase(short, p):
            return True
    return False


def uncovered(files: list[str], patterns: list[str]) -> list[str]:
    return [f for f in files if not EXEMPT.search(Path(f).name) and not is_covered(f, patterns)]


def list_assets(root: Path, folders: list[str]) -> list[str]:
    out = []
    for folder in folders:
        base = root / folder
        if base.is_dir():
            out += [p.relative_to(root).as_posix() for p in sorted(base.rglob("*")) if p.is_file()]
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--root", type=Path, default=Path("."))
    ap.add_argument("--table", type=Path, default=Path("docs/compliance/asset-licences.md"))
    ap.add_argument("--folders", nargs="*", default=["frontend/public", "frontend/src/assets"])
    args = ap.parse_args(argv)
    if not args.table.is_file():
        print(f"::error::{args.table} is missing")
        return 1
    files = list_assets(args.root, args.folders)
    bad = uncovered(files, covered_patterns(args.table.read_text(encoding="utf-8")))
    for f in bad:
        print(f"::error file={f}::no row in {args.table} names this file")
    print(f"Asset gate: {len(files)} file(s), {len(bad)} without a licence row.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
