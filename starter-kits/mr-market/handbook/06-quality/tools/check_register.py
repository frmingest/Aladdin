#!/usr/bin/env python3
"""A new dependency comes with a third-party register change (Mr Market starter kit, handbook/06-quality).

Copy to `scripts/check_register.py`. Standard library only. Needs git history: `fetch-depth: 0` or the base branch fetched.

Rule (constitution section 5, compliance gap 9): when a PR ADDS a package to `backend/requirements*.txt`,
or `frontend/package.json` (pyproject.toml is not read: keep requirements files), the same PR changes
`docs/compliance/third-party-register.md`. A version bump or a removal does not need a change. If the new package
sends no data anywhere (a pure maths or UI library), the PR body says so on its own line and the check passes:

    Third-party register: no change, <a reason of at least three words>

Exit 1 with the package names when neither is true. Lock files are not read: a package enters a lock file only through a manifest.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

REGISTER = "docs/compliance/third-party-register.md"
MANIFESTS = re.compile(r"^(backend/requirements[\w.\-]*\.txt|frontend/package\.json)$")
NO_CHANGE = re.compile(r"^\s*Third-party register:\s*no change,\s*(\S+(?:\s+\S+){2,})", re.IGNORECASE | re.MULTILINE)


def names_in(path: str, text: str) -> set[str]:
    """Package names a manifest asks for."""
    if path.endswith("package.json"):
        try:
            data = json.loads(text)
        except ValueError:
            return set()
        return {*data.get("dependencies", {}), *data.get("devDependencies", {}), *data.get("optionalDependencies", {})}
    names = set()
    for line in text.splitlines():
        line = line.split("#", 1)[0].strip()
        if not line or line.startswith(("-", "git+", "http")):
            continue
        m = re.match(r"[A-Za-z0-9][A-Za-z0-9._\-]*", line)
        if m:
            names.add(re.sub(r"[-_.]+", "-", m.group(0)).lower())
    return names


def added(path: str, old: str, new: str) -> set[str]:
    return names_in(path, new) - names_in(path, old)


def verdict(changed: list[str], additions: dict[str, set[str]], body: str) -> list[str]:
    """Errors (empty list = pass)."""
    new = sorted(n for names in additions.values() for n in names)
    if not new or REGISTER in changed or NO_CHANGE.search(body or ""):
        return []
    return [f"new dependencies without a register change: {', '.join(new)}. Add a row to {REGISTER}, or put the line "
            "'Third-party register: no change, <reason>' in the PR body"]


def git(*args: str) -> str:
    r = subprocess.run(["git", *args], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ""


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--body-file", type=Path, help="the PR body, for the 'no change' line")
    args = ap.parse_args(argv)
    changed = [p for p in git("diff", "--name-only", f"{args.base}...HEAD").splitlines() if p]
    additions = {}
    for p in changed:
        if MANIFESTS.match(p):
            additions[p] = added(p, git("show", f"{args.base}:{p}"), Path(p).read_text(encoding="utf-8") if Path(p).is_file() else "")
    body = args.body_file.read_text(encoding="utf-8") if args.body_file and args.body_file.is_file() else ""
    errors = verdict(changed, additions, body)
    print("\n".join(f"::error::{e}" for e in errors) or f"Register check: pass ({sum(map(len, additions.values()))} new package(s)).")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
