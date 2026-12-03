#!/usr/bin/env python3
"""Licence report for third-party libraries (Mr Market starter kit, handbook/06-quality).

Copy to `scripts/licence_report.py`. Standard library only.

Inputs (made by the CI job):
  --pip FILE   `pip-licenses --format=json --from=mixed` output (a list of {Name, Version, License})
  --npm FILE   `npx license-checker --production --json` output ({"name@1.0.0": {"licenses": "MIT"}})
Writes a markdown table to stdout and, with --summary, to that file. Exit 1 when a package has a licence that is not on the
allow list and not in `--exceptions` (one `name  reason` per line in `docs/compliance/licence-exceptions.txt`).
Copyleft (GPL, AGPL, LGPL, SSPL) and "UNKNOWN" fail by default: a person reads the licence and writes the exception.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ALLOWED = {
    "mit", "mit license", "mit-0", "isc", "isc license", "bsd", "bsd license", "bsd-2-clause", "bsd-3-clause",
    "bsd 3-clause", "new bsd license", "apache-2.0", "apache 2.0", "apache software license", "apache license 2.0",
    "mpl-2.0", "mozilla public license 2.0 (mpl 2.0)", "0bsd", "cc0-1.0", "unlicense", "the unlicense (unlicense)",
    "python software foundation license", "psf-2.0", "python-2.0", "blueoak-1.0.0", "cc-by-4.0", "zlib", "hpnd",
}


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip().strip("()").lower())


def licence_ok(expr: str) -> bool:
    """SPDX-ish: OR means any alternative is enough, AND means all are needed; ';' and ',' are read as OR."""
    expr = expr.strip()
    if not expr or norm(expr) in {"unknown", "unlicensed", "custom"}:
        return False
    for alt in re.split(r"\s+OR\s+|;|\s*\|\s*", expr, flags=re.IGNORECASE):
        parts = re.split(r"\s+AND\s+", alt, flags=re.IGNORECASE)
        if all(norm(p) in ALLOWED for p in parts if p.strip()):
            return True
    return False


def pip_rows(data: list[dict]) -> list[tuple[str, str, str, str]]:
    return [("python", d["Name"], d.get("Version", ""), str(d.get("License", "UNKNOWN"))) for d in data]


def npm_rows(data: dict) -> list[tuple[str, str, str, str]]:
    rows = []
    for key, v in data.items():
        name, _, ver = key.rpartition("@")
        lic = v.get("licenses", "UNKNOWN")
        rows.append(("npm", name or key, ver, " OR ".join(lic) if isinstance(lic, list) else str(lic)))
    return rows


def load_exceptions(text: str) -> set[str]:
    return {line.split()[0].lower() for line in text.splitlines() if line.strip() and not line.startswith("#")}


def report(rows, exceptions: set[str]) -> tuple[str, list[str]]:
    bad = [f"{eco} {name} {ver}: {lic}" for eco, name, ver, lic in rows
           if not licence_ok(lic) and name.lower() not in exceptions]
    counts: dict[str, int] = {}
    for _, _, _, lic in rows:
        counts[lic] = counts.get(lic, 0) + 1
    lines = ["### Licences of third-party libraries", "", f"{len(rows)} packages, {len(bad)} need a person.", "",
             "| Licence | Packages |", "|---|---|"]
    lines += [f"| {k} | {n} |" for k, n in sorted(counts.items(), key=lambda kv: -kv[1])]
    lines += ["", *[f"- NEEDS A PERSON: {b}" for b in bad]]
    return "\n".join(lines) + "\n", bad


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--pip", type=Path)
    ap.add_argument("--npm", type=Path)
    ap.add_argument("--exceptions", type=Path, default=Path("docs/compliance/licence-exceptions.txt"))
    ap.add_argument("--summary", type=Path)
    args = ap.parse_args(argv)
    rows = []
    if args.pip:
        rows += pip_rows(json.loads(args.pip.read_text(encoding="utf-8")))
    if args.npm:
        rows += npm_rows(json.loads(args.npm.read_text(encoding="utf-8")))
    exc = load_exceptions(args.exceptions.read_text(encoding="utf-8")) if args.exceptions.is_file() else set()
    text, bad = report(rows, exc)
    sys.stdout.write(text)
    if args.summary:
        with args.summary.open("a", encoding="utf-8") as fh:
            fh.write(text)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
