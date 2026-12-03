"""Frozen-version guard (constitution rule 3). Standard library only.

As a PreToolUse hook (Edit, Write, NotebookEdit) it REFUSES, with exit 2:
  * an edit to any file listed in `.claude/frozen-versions.sha256` on `main`, because that file produced a
    stored result (a prompt, schema, scoring rule or assumption set) and changing it would silently change
    what old results mean. Make a vN+1 file instead;
  * an edit to the list itself that removes or changes a line that is on `main` (the list is append-only);
  * creating a versioned words file such as `townHallWordsV2.ts`: player-facing words are not frozen. Edit
    the place's one words file; git history is its version.
A file added to the list on your own branch stays editable until the branch merges; refresh its hash line.

As a CI check: `python .claude/hooks/guard_frozen.py --check [--base main]` exits 1 when a listed file is
missing or its sha256 differs, or when a line from the base branch's list was removed. CI is the backstop
for edits made through the shell, which this hook cannot see.

Why: Aladdin's rule 3 had no list, so a filename pattern decided what was frozen. Game word files were
frozen too and piled up as dialogueV1..V8 (87 versioned files). Here a file is frozen by declaration only.
List format is `sha256sum` output: "<64 hex>  <repo-relative path>"; lines starting with # are comments.
"""
import hashlib
import json
import os
import re
import subprocess
import sys

LIST = ".claude/frozen-versions.sha256"
WORDS_VERSIONED = re.compile(r"[Ww]ords_?[vV]\d+\.(ts|tsx|json|py)$")
ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()


def parse(text):
    """{path: sha256} from sha256sum-style lines."""
    out = {}
    for line in (text or "").splitlines():
        m = re.match(r"^([0-9a-fA-F]{64})\s+\*?(.+?)\s*$", line)
        if m and not line.startswith("#"):
            out[m.group(2).replace("\\", "/")] = m.group(1).lower()
    return out


def base_text(root, base=None):
    """The list as it is on the base branch, or None if it cannot be read (then nothing counts as merged)."""
    for ref in ([base] if base else ["origin/main", "main"]):
        res = subprocess.run(["git", "show", f"{ref}:{LIST}"], cwd=root, capture_output=True, text=True)
        if res.returncode == 0:
            return res.stdout
    return None


def next_version(path):
    m = re.match(r"^(.*?[_.-]?[vV])(\d+)(\.[^/]+)$", path)
    return f"{m.group(1)}{int(m.group(2)) + 1}{m.group(3)}" if m else "a new vN+1 file"


def top(start):
    """The repo root for `start` (a worktree's own root in a worktree session), else `start` itself."""
    res = subprocess.run(["git", "rev-parse", "--show-toplevel"], cwd=start, capture_output=True, text=True)
    return res.stdout.strip() if res.returncode == 0 and res.stdout.strip() else start


def rel(path, root):
    path = os.path.abspath(os.path.join(root, path)) if not os.path.isabs(path) else path
    return os.path.relpath(path, root).replace("\\", "/")


def refuse(msg):
    print(msg, file=sys.stderr)
    sys.exit(2)


def hook(data):
    tool = data.get("tool_input") or {}
    raw = tool.get("file_path") or tool.get("notebook_path") or ""
    if not raw:
        return
    start = data.get("cwd") or ROOT
    root = top(start)
    path = rel(raw if os.path.isabs(raw) else os.path.join(start, raw), root)
    if WORDS_VERSIONED.search(path) and not os.path.exists(os.path.join(root, path)):
        refuse(f"Rule 3: {path} looks like a versioned words file. Words are not frozen in Mr Market: edit the "
               "place's one words file instead (git history is its version).")
    frozen = parse(base_text(root))
    if path in frozen:
        refuse(f"Rule 3: {path} is frozen (listed in {LIST} on main). It produced a stored result, so editing "
               f"it would change what old results mean. Create {next_version(path)} instead.")
    if path == LIST:
        try:
            with open(os.path.join(root, LIST), encoding="utf-8") as fh:
                current = fh.read()
        except OSError:
            current = ""
        if "content" in tool:
            new = tool.get("content") or ""
        else:
            old_s, new_s = tool.get("old_string", ""), tool.get("new_string", "")
            new = current.replace(old_s, new_s) if tool.get("replace_all") else current.replace(old_s, new_s, 1)
        after = parse(new)
        lost = [p for p, h in frozen.items() if after.get(p) != h]
        if lost:
            refuse(f"Rule 3: {LIST} is append-only for lines on main. This change removes or alters: "
                   f"{', '.join(sorted(lost))}. Add a new line for a new version instead.")


def check(base=None):
    """CI mode: every listed file exists with its hash, and no line from the base list was dropped."""
    root, problems = top(ROOT), []
    try:
        with open(os.path.join(root, LIST), encoding="utf-8") as fh:
            listed = parse(fh.read())
    except OSError:
        listed = {}
    for path, digest in sorted(listed.items()):
        try:
            with open(os.path.join(root, path), "rb") as fh:
                actual = hashlib.sha256(fh.read()).hexdigest()
        except OSError:
            problems.append(f"{path}: listed as frozen but missing")
            continue
        if actual != digest:
            problems.append(f"{path}: changed after it was frozen (make {next_version(path)} instead)")
    if base:
        for path, digest in parse(base_text(root, base)).items():
            if listed.get(path) != digest:
                problems.append(f"{path}: its line on {base} was removed or changed in {LIST}")
    for p in problems:
        print(f"frozen-versions: {p}")
    print(f"frozen-versions: {len(listed)} listed, {len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    if "--check" in sys.argv:
        args = sys.argv[1:]
        base = args[args.index("--base") + 1] if "--base" in args and args.index("--base") + 1 < len(args) else None
        sys.exit(check(base))
    try:
        payload = json.load(sys.stdin)
    except ValueError:
        sys.exit(0)  # not a tool event we understand: never block ordinary work on a parse problem
    hook(payload)
