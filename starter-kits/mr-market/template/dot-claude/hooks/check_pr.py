"""PR check: the filled template and the spec link (constitution rules 11 to 13). Standard library only.

As a PreToolUse hook on Bash it REFUSES (exit 2) to create or edit a pull request (`gh pr create|edit`, or a
POST/PATCH to `repos/<owner>/<repo>/pulls` through `gh api` or curl) when the body:
  * misses a `## ` section of `.github/pull_request_template.md`, or still holds a `<!--` placeholder;
  * breaks the plain-words limits: title over 72 characters, "In plain words" over 60 words or holding code,
    a path or an issue number, or over 400 words outside the reviewer table;
  * has no valid `Kind:` (spec, plan, task, bug fix, no behaviour change) or the spec link that kind needs.
    A spec PR holds specification, plan and tasks together (R5). A task PR names `Spec: S101, rev N` and `Task: S101-T3`; that spec's specification.md, plan.md and
    tasks.md must already be on main, and the task ID must be in that tasks.md. Every AC ID listed must exist
    in the spec. A spec or plan PR changes only files under specs/;
  * has no `Closes #N` (`Refs #N` is accepted only for a PR that changes only specs/);
  * lacks a `yes` row for a checker the change requires: `truth-checker` always, `spec-checker` for any spec,
    plan, task or bug fix PR, `constitution-auditor` unless the PR is docs-only, `player-checker` when
    frontend/ changes, `economy-checker` when an ECONOMY_PATHS file changes.
Why: Aladdin PR #427 (2026-11-15) was opened by hand with a free-form body and no reviewers; Mr Market adds the
spec link so no code lands without a merged spec. A guard against honest mistakes, not a security boundary.
CI runs the same file (`--body-file F --title T`) from the base branch, so a PR cannot weaken its own judge.
Give the body as a literal file path: `gh pr create --body-file /abs/body.md`. An exported environment variable
in the path is expanded; a shell variable set in the same command, or a body piped on stdin, cannot be read and
is refused (Aladdin's hook had the same limit and it cost sessions time).
"""
import json
import os
import re
import shlex
import subprocess
import sys

TEMPLATE = ".github/pull_request_template.md"
DEFAULT_SECTIONS = ["In plain words", "Spec and task", "Acceptance criteria covered", "How it was verified",
                    "Who reviewed it (agents and skills)", "After merge"]
KINDS = ("spec", "plan", "task", "bug fix", "no behaviour change", "chore")  # "chore" is the PR template's word
# Architect: keep these in line with docs/architecture.md.
FRONTEND_PATHS = re.compile(r"^frontend/")
ECONOMY_PATHS = re.compile(r"^(backend/app/(domain|services)/(economy|valuation|game_mapping|game|rules)\b"
                           r"|frontend/src/.*(economy|value|price|marks?)[A-Za-z]*(Logic)?\.ts$"
                           r"|.*(rules|mood|assumptions)_v\d+\.\w+$)")  # rule files (economy standard ET-18)
DOCS_ONLY = re.compile(r"^(docs/.*\.md|README\.md)$")


def words(text):
    return len(re.findall(r"\S+", text or ""))


def sections(body):
    out, name = {}, None
    for line in body.splitlines():
        m = re.match(r"^##\s+(.*?)\s*$", line)
        if m:
            name = m.group(1)
            out[name] = ""
        elif name is not None:
            out[name] += line + "\n"
    return out


def check(body, title, changed, root, read_main):
    """Problems with this PR; an empty list passes. `read_main(path)` returns a file's text on main, or None."""
    errs, body = [], body or ""
    try:
        with open(os.path.join(root, TEMPLATE), encoding="utf-8") as fh:
            required = re.findall(r"^##\s+(.*?)\s*$", fh.read(), flags=re.M) or DEFAULT_SECTIONS
    except OSError:
        required = DEFAULT_SECTIONS
    secs = sections(body)
    errs += [f"missing the section '## {s}' (copy {TEMPLATE})" for s in required if s not in secs]
    if errs:
        return errs
    if "<!--" in body:
        errs.append("a template placeholder (<!-- ... -->) is still in the body; fill it in or delete it")
    # Plain words (rule 13).
    if title is not None and len(title.strip()) > 72:
        errs.append(f"the title is {len(title.strip())} characters; keep it to 72 or fewer")
    plain = secs.get("In plain words", "")
    if not 8 <= words(plain) <= 60:
        errs.append(f"'In plain words' is {words(plain)} words; write 8 to 60, for Faiz")
    if re.search(r"`|#\d+|\b[\w.-]+/[\w.-]+\.\w{1,5}\b", plain):
        errs.append("'In plain words' holds code, a path or an issue number; say it the way you would to a friend")
    table_name = next((s for s in secs if s.startswith("Who reviewed")), "")
    if words(body) - words(secs.get(table_name, "")) > 400:
        errs.append("the body is over 400 words outside the reviewer table; move detail to a docs/ file and link it")
    # Kind, issue and spec link (rules 11 and 12).
    docs_only = bool(changed) and all(DOCS_ONLY.match(f) for f in changed)
    specs_only = bool(changed) and all(f.startswith("specs/") for f in changed)
    kind_m = re.search(r"^Kind:\s*(.+?)\s*$", body, flags=re.M | re.I)
    kind = kind_m.group(1).lower() if kind_m else ""
    kind = next((k for k in KINDS if kind.startswith(k)), "")
    if not kind and not docs_only:
        errs.append(f"'Kind:' must be one of: {', '.join(KINDS)}")
    if not docs_only and not re.search(r"\bCloses #\d+", body) and not (specs_only and re.search(r"\bRefs #\d+", body)):
        errs.append("name the issue: 'Closes #N' (a specs/-only PR may say 'Refs #N')")
    spec_m = re.search(r"^Spec:\s*S(\d{3})\b", body, flags=re.M)
    num = spec_m.group(1) if spec_m else None
    folder = None
    if num:
        found = [d for d in os.listdir(os.path.join(root, "specs")) if d.startswith(num + "-")] \
            if os.path.isdir(os.path.join(root, "specs")) else []
        folder = f"specs/{found[0]}" if found else None
        if not folder:
            errs.append(f"'Spec: S{num}' has no folder specs/{num}-<slug>/")
    if kind in ("spec", "plan"):
        if not specs_only:
            errs.append(f"a {kind} PR changes only files under specs/; split the code into a task PR")
        if not num:
            errs.append(f"a {kind} PR names its spec: 'Spec: S101, rev N'")
    elif kind in ("task", "bug fix"):
        if not folder:
            errs.append(f"a {kind} PR names a merged spec: 'Spec: S101, rev N'")
        else:
            missing = [n for n in ("specification.md", "plan.md", "tasks.md") if read_main(f"{folder}/{n}") is None]
            if missing:
                errs.append(f"{folder} is not on main yet ({', '.join(missing)} missing): merge the spec PR first (it holds the specification, plan and tasks)")
            task_m = re.search(r"^Task:\s*(S\d{3}-T\d+)\b", body, flags=re.M)
            if kind == "task":
                tasks = read_main(f"{folder}/tasks.md") or ""
                if not task_m:
                    errs.append("a task PR names its task: 'Task: S101-T3'")
                elif not task_m.group(1).startswith(f"S{num}-") or not re.search(rf"\b{task_m.group(1)}\b", tasks):
                    errs.append(f"'{task_m.group(1)}' is not a task in {folder}/tasks.md on main")
            try:
                with open(os.path.join(root, folder, "specification.md"), encoding="utf-8") as fh:
                    spec_text = fh.read()
            except OSError:
                spec_text = ""
            listed = set(re.findall(r"\bS\d{3}-AC\d+\b", secs.get("Acceptance criteria covered", "")))
            if not listed:
                errs.append("list the acceptance criteria this PR covers (S101-AC2) with their tests")
            for ac in sorted(listed):
                if not re.search(rf"^\s*(?:#+\s*)?(?:[-*]\s+)?(?:\*\*)?{ac}\b", spec_text, flags=re.M):
                    errs.append(f"{ac} is not defined in {folder}/specification.md")
    elif kind in ("no behaviour change", "chore") and not re.search(r"^Spec:\s*none\b", body, flags=re.M | re.I):
        errs.append("a no-behaviour-change PR says 'Spec: none'")
    # Verification and checkers (rule 12).
    verified = secs.get("How it was verified", "")
    if not docs_only and not re.search(r"^\s*-\s*\[[xX]\]", verified, flags=re.M):
        errs.append("'How it was verified': tick at least one check that actually ran")
    if any(FRONTEND_PATHS.match(f) for f in changed) and not re.search(r"Seen in a browser\?\s*\S", verified):
        errs.append("frontend changed: answer 'Seen in a browser?' (real browser / headless only / not seen)")
    need = {"truth-checker"}
    if kind in ("spec", "plan", "task", "bug fix"):
        need.add("spec-checker")
    if not docs_only:
        need.add("constitution-auditor")
    if any(FRONTEND_PATHS.match(f) for f in changed):
        need.add("player-checker")
    if any(ECONOMY_PATHS.match(f) for f in changed):
        need.add("economy-checker")
    rows = {}
    for line in secs.get(table_name, "").splitlines():
        m = re.match(r"^\|\s*`([a-z-]+)`[^|]*\|\s*([^|]*)\|\s*([^|]*)\|", line)
        if m:
            rows[m.group(1)] = (m.group(2).strip().lower(), m.group(3).strip())
    for role in sorted(need):
        ran, result = rows.get(role, ("", ""))
        if not ran.startswith("yes"):
            errs.append(f"`{role}` must run for this change: add its row with 'yes' and its result")
        elif words(result) > 25:
            errs.append(f"`{role}`: the result is {words(result)} words; keep it to 25 and link the report")
    return errs


def git(root, *args):
    res = subprocess.run(["git", *args], cwd=root, capture_output=True, text=True)
    return res.stdout if res.returncode == 0 else None


def context(start, base=None):
    root = (git(start, "rev-parse", "--show-toplevel") or start).strip()
    refs = [base] if base else ["origin/main", "main"]
    changed = None
    for ref in refs:
        out = git(root, "diff", "--name-only", "--no-renames", f"{ref}...HEAD")
        if out is not None:
            changed = out.split()
            break
    if changed is None:
        print("PR check warning: could not list changed files against main; path rules are not checked here, CI "
              "checks them.", file=sys.stderr)
        changed = []

    def read_main(path):
        for ref in refs:
            out = git(root, "show", f"{ref}:{path}")
            if out is not None:
                return out
        return None
    return root, changed, read_main


def pr_command(tokens):
    """(creating, body, title) if the tokens create or edit a PR, else None. body None = could not read it."""
    t = tokens
    if t[:3] in (["gh", "pr", "create"], ["gh", "pr", "edit"]):
        creating, body, title = t[2] == "create", None, None
        for i, a in enumerate(t):
            nxt = t[i + 1] if i + 1 < len(t) else ""
            if a in ("--body-file", "-F"):
                body = read_file(nxt)
            elif a in ("--body", "-b"):
                body = nxt
            elif a in ("--title", "-t"):
                title = nxt
        if not creating and body is None and not any(a in ("--body-file", "-F", "--body", "-b") for a in t):
            return None  # an edit of title, labels or milestone only
        return creating, body, title
    joined = " ".join(t)
    if t[:2] == ["gh", "api"] or t[:1] == ["curl"]:
        m = re.search(r"repos/[^\s'\"]+/pulls(/\d+)?(?=[\s'\"]|$)", joined)
        writes = re.search(r"(-X\s*(POST|PATCH)|--method\s+(POST|PATCH)|--input\b|\s-[fFd]\s|--data\b)", joined)
        if m and writes and not joined.rstrip().endswith("/merge"):
            raw = next((read_file(t[i + 1]) for i, a in enumerate(t[:-1]) if a in ("--input", "--data", "-d")), None)
            try:
                payload = json.loads(raw or "")
            except ValueError:
                payload = {}
            if not m.group(1) or "body" in payload:
                return not m.group(1), payload.get("body"), payload.get("title")
    return None


def read_file(path):
    path = os.path.expandvars(os.path.expanduser(path.lstrip("@")))
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read()
    except OSError:
        return None


def main():
    if "--body-file" in sys.argv:  # CI mode
        a = sys.argv
        get = lambda flag: a[a.index(flag) + 1] if flag in a and a.index(flag) + 1 < len(a) else None  # noqa: E731
        root, changed, read_main = context(os.getcwd(), get("--base"))
        errs = check(read_file(get("--body-file")) or "", get("--title"), changed, root, read_main)
        print("\n".join(f"- {e}" for e in errs) or "PR check: pass")
        sys.exit(1 if errs else 0)
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    cmd = (data.get("tool_input") or {}).get("command", "") or ""
    try:
        lexer = shlex.shlex(cmd, posix=True, punctuation_chars=True)
        lexer.whitespace_split = True
        tokens = list(lexer)
    except ValueError:
        tokens = cmd.split()
    errs, part = [], []
    for tok in tokens + [";"]:
        if tok in ("&&", "||", ";", "|", "&", "\n"):
            while part and re.match(r"^(\w+=\S*|sudo|env|time|command|exec)$", part[0]):
                part = part[1:]
            found = pr_command(part) if part else None
            if found:
                creating, body, title = found
                if body is None:
                    errs.append("could not read the PR body. Write it to a file first, then pass "
                                "--body-file /absolute/path.md in its own command")
                else:
                    root, changed, read_main = context(data.get("cwd") or os.environ.get("CLAUDE_PROJECT_DIR") or ".")
                    errs += check(body, title, changed, root, read_main)
            part = []
        else:
            part.append(tok)
    if errs:
        print("PR check: refused. Fix the body (see /ship-pr and .github/pull_request_template.md):", file=sys.stderr)
        for e in dict.fromkeys(errs):
            print(f"  - {e}", file=sys.stderr)
        print("Do not weaken this check to get a PR through.", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
