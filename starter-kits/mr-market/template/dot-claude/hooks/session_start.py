"""Session start facts (constitution rule 10). SessionStart hook. Standard library only. Refuses nothing.

Prints what git shows, so a session starts from evidence instead of an earlier summary: the branch, how many
files are uncommitted, the last five commits on this branch and on main, and the spec folders with the files
they hold. It also warns when the guardrail files grow past their budget (CLAUDE.md over 150 lines, the
constitution over 15 rules), because Aladdin's CLAUDE.md grew from 715 to 2,886 words in ten weeks as each
incident added a rule. What is printed goes into the session's context. Status itself lives on the board.
"""
import os
import re
import subprocess

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()


def git(*args):
    res = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    return res.stdout.strip() if res.returncode == 0 else ""


def main():
    lines = ["Session start (from git, not from any doc):"]
    lines.append(f"- branch: {git('symbolic-ref', '--short', 'HEAD') or 'detached or not a repo'}")
    dirty = [ln for ln in git("status", "--porcelain").splitlines() if ln.strip()]
    lines.append(f"- uncommitted files: {len(dirty)}")
    lines.append("- last commits here:\n" + "\n".join(f"    {c}" for c in git("log", "--oneline", "-5").splitlines()))
    main_log = git("log", "--oneline", "-3", "origin/main") or git("log", "--oneline", "-3", "main")
    if main_log:
        lines.append("- last commits on main:\n" + "\n".join(f"    {c}" for c in main_log.splitlines()))
    specs = os.path.join(ROOT, "specs")
    if os.path.isdir(specs):
        for d in sorted(x for x in os.listdir(specs) if re.match(r"\d{3}-", x)):
            have = [f for f in ("specification.md", "plan.md", "tasks.md") if os.path.exists(os.path.join(specs, d, f))]
            lines.append(f"- specs/{d}: {', '.join(have) or 'empty'}")
    try:
        with open(os.path.join(ROOT, "CLAUDE.md"), encoding="utf-8") as fh:
            n = len(fh.read().splitlines())
        if n > 150:
            lines.append(f"- WARNING: CLAUDE.md is {n} lines (budget 150). New rules belong in the constitution.")
    except OSError:
        pass
    try:
        with open(os.path.join(specs, "constitution.md"), encoding="utf-8") as fh:
            rules = len(re.findall(r"^\|\s*\d+\s*\|", fh.read(), flags=re.M))
        if rules > 15:
            lines.append(f"- WARNING: the constitution has {rules} rules (budget 15). Merge or remove one.")
    except OSError:
        pass
    lines.append("Read the board next. Say 'merged' or 'deployed' only with git or a live check as evidence.")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
