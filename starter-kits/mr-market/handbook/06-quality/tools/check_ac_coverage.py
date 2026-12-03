#!/usr/bin/env python3
"""Every acceptance criterion in a spec has a test: a cheap CI check (Mr Market starter kit, handbook/06-quality).

Copy to `scripts/check_ac_coverage.py` in the new repo. Standard library only. Runs in about a second.

What it reads
- Specs: `specs/NNN-slug/spec.md` (or `specification.md`). A line near the top says `Status: Draft | Clarified |
  Planned | Implementing | Done | Retired`.
- Acceptance criteria: a line that STARTS with the ID, after an optional heading mark, list mark or bold:
      ### S003-AC2: Storm beat in two taps
      ### S003-AC5 [manual]: The yard reads as lemonade on a real phone
  `[manual]` means a person checks it (real GPU, real phone, a playtest). Everything else must have an automated test.
- Tests: `test_*.py`, `*_test.py`, `*.test.ts(x)`, `*.spec.ts` under the test roots. A test covers an AC when the ID
  appears in the file outside a comment line, normally in the test name:
      test("S003-AC2 storm beat in two taps", ...)          (Playwright, Vitest)
      def test_s003_ac2_storm_beat_scores_one_page():        (pytest: underscores are read as dashes)
- Evidence for manual ACs: `specs/NNN-slug/evidence.md`, one line per check that names the ID, the date and who looked.
- Tasks: `specs/NNN-slug/tasks.md`. A ticked task lists the ACs it delivers: `- [x] T3 Storm card (S003-AC2, S003-AC3)`.

What fails (exit 1)
- An AC ID defined twice, or whose number does not match its folder (S004-AC1 inside specs/003-...).
- A test that names an AC ID no spec defines (a typo, or a criterion that was deleted: re-home or delete the test).
- A ticked task whose automated ACs have no test.
- A spec with Status Done that has an automated AC with no test, or a manual AC with no evidence line.

What warns (exit 0): a spec in Implementing with ACs not covered yet. The table goes to stdout and, with --summary,
is appended to that file (in GitHub Actions pass "$GITHUB_STEP_SUMMARY").
"""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

AC_DEF = re.compile(
    r"^\s*(?:#{1,6}\s*|[-*]\s+)?(?:\*\*)?(S(\d{3})-AC(\d+))(?:\*\*)?\s*(\[manual\])?\s*[:.\-–— ]",
    re.IGNORECASE,
)
# Not \b: in a pytest name (test_s003_ac2_...) the ID sits between underscores, which are word characters.
AC_ANY = re.compile(r"(?<![A-Za-z0-9])S(\d{3})[-_]AC(\d+)(?![0-9])", re.IGNORECASE)
STATUS = re.compile(r"^\s*(?:[-*]\s*)?(?:\*\*)?status(?:\*\*)?\s*:\s*(?:\*\*)?\s*([a-z]+)", re.IGNORECASE)
TICKED_TASK = re.compile(r"^\s*[-*]\s*\[[xX]\]")
COMMENT_LINE = re.compile(r"^\s*(#|//|/\*|\*)")
SPEC_DIR = re.compile(r"^(\d{3})-")
TEST_GLOBS = ("test_*.py", "*_test.py", "*.test.ts", "*.test.tsx", "*.spec.ts")
STATUSES = {"draft", "clarified", "planned", "implementing", "done", "retired"}
SKIP_DIRS = {"node_modules", ".venv", "venv", "dist", "build", "__pycache__", ".git"}


def norm(spec: str, ac: str) -> str:
    return f"S{spec}-AC{int(ac)}"


@dataclass
class Spec:
    number: str
    folder: Path
    status: str = "draft"
    auto: list[str] = field(default_factory=list)
    manual: list[str] = field(default_factory=list)
    evidence: set[str] = field(default_factory=set)
    ticked: list[tuple[str, list[str]]] = field(default_factory=list)


def read(path: Path) -> list[str]:
    try:
        return path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeDecodeError):
        return []


def load_specs(specs_root: Path, errors: list[str]) -> dict[str, Spec]:
    specs: dict[str, Spec] = {}
    seen: dict[str, str] = {}
    for folder in sorted(p for p in specs_root.iterdir() if p.is_dir()) if specs_root.is_dir() else []:
        m = SPEC_DIR.match(folder.name)
        if not m:
            continue  # _templates and other helpers
        files = [f for f in (folder / "spec.md", folder / "specification.md") if f.is_file()]
        if not files:
            continue
        spec = Spec(number=m.group(1), folder=folder)
        lines = read(files[0])
        for line in lines[:40]:
            s = STATUS.match(line)
            if s and s.group(1).lower() in STATUSES:
                spec.status = s.group(1).lower()
                break
        for i, line in enumerate(lines, 1):
            d = AC_DEF.match(line)
            if not d:
                continue
            ac = norm(d.group(2), d.group(3))
            where = f"{files[0].as_posix()}:{i}"
            if d.group(2) != spec.number:
                errors.append(f"{ac} is defined in spec {spec.number} ({where}); its number must match the folder")
            if ac in seen:
                errors.append(f"{ac} is defined twice ({seen[ac]} and {where})")
                continue
            seen[ac] = where
            (spec.manual if d.group(4) else spec.auto).append(ac)
        for line in read(folder / "evidence.md"):
            spec.evidence.update(norm(a, b) for a, b in AC_ANY.findall(line))
        for line in read(folder / "tasks.md"):
            if TICKED_TASK.match(line):
                spec.ticked.append((line.strip()[:60], [norm(a, b) for a, b in AC_ANY.findall(line)]))
        specs[spec.number] = spec
    return specs


def test_files(roots: list[Path]) -> list[Path]:
    found: list[Path] = []
    for root in roots:
        if root.is_file():
            found.append(root)
            continue
        if not root.is_dir():
            continue
        for pattern in TEST_GLOBS:
            for path in root.rglob(pattern):
                if not SKIP_DIRS.intersection(path.parts):
                    found.append(path)
    return sorted(set(found))


def load_tests(files: list[Path]) -> dict[str, set[str]]:
    covered: dict[str, set[str]] = {}
    for path in files:
        for line in read(path):
            if COMMENT_LINE.match(line):
                continue
            for a, b in AC_ANY.findall(line):
                covered.setdefault(norm(a, b), set()).add(path.as_posix())
    return covered


def check(specs_root: Path, roots: list[Path]) -> tuple[list[str], list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    specs = load_specs(specs_root, errors)
    covered = load_tests(test_files(roots))
    defined = {ac for s in specs.values() for ac in s.auto + s.manual}

    for ac in sorted(set(covered) - defined):
        errors.append(f"{ac} is named in {', '.join(sorted(covered[ac]))} but no spec defines it")

    rows = ["| Spec | Status | Automated ACs with a test | Manual ACs with evidence | Missing |", "|---|---|---|---|---|"]
    for number, spec in sorted(specs.items()):
        missing_auto = [ac for ac in spec.auto if ac not in covered]
        missing_manual = [ac for ac in spec.manual if ac not in spec.evidence]
        for task, acs in spec.ticked:
            gaps = [ac for ac in acs if ac in spec.auto and ac not in covered]
            if gaps:
                errors.append(f"task '{task}' is ticked but {', '.join(gaps)} has no test")
        if spec.status == "done" and (missing_auto or missing_manual):
            errors.append(f"spec {number} is Done but {', '.join(missing_auto + missing_manual)} is not covered")
        elif spec.status == "implementing" and (missing_auto or missing_manual):
            warnings.append(f"spec {number} (Implementing) still misses {', '.join(missing_auto + missing_manual)}")
        rows.append(
            f"| {spec.folder.name} | {spec.status} | {len(spec.auto) - len(missing_auto)} of {len(spec.auto)} "
            f"| {len(spec.manual) - len(missing_manual)} of {len(spec.manual)} | {', '.join(missing_auto + missing_manual) or 'none'} |"
        )
    return errors, warnings, rows


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--specs", default="specs", type=Path)
    parser.add_argument("--tests", nargs="*", type=Path, default=[Path("backend/tests"), Path("frontend/src"), Path("frontend/e2e")])
    parser.add_argument("--summary", type=Path, help="append the markdown table here (GitHub step summary)")
    args = parser.parse_args(argv)

    errors, warnings, rows = check(args.specs, args.tests)
    lines = ["### Acceptance criteria coverage", "", *rows, ""]
    lines += [f"- ERROR: {e}" for e in errors] + [f"- warning: {w}" for w in warnings]
    text = "\n".join(lines) + "\n"
    sys.stdout.write(text)
    if args.summary:
        with args.summary.open("a", encoding="utf-8") as fh:
            fh.write(text)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
