"""Shell guard (constitution rules 9 and 12). PreToolUse hook on Bash. Standard library only.

REFUSES (exit 2, reason on stderr):
  * force-push in any form (`--force`, `-f`, `+refspec`), except `--force-with-lease` to a branch that is not
    main. Why: a force-push to main rewrites what production was built from;
  * any push to `main` or `master` (named, `HEAD:main`, or a bare `git push` while on main). Why: work reaches
    main only through a PR that Faiz merges;
  * merging a PR: `gh pr merge`, or a PUT to `.../pulls/N/merge`. Why: only Faiz merges; a merge is a deploy.
    Aladdin's 2026-11-01 audit could not prove "never merge" held: 25 PRs merged within two minutes;
  * reading a secrets file: any command that names `.env`, `.env.local` and the like (`.env.example` is fine).
    Why: settings.json `deny` covers the Read tool only, and `cat backend/.env` would get past it.
ASKS Faiz (permission prompt, not a block) before `git reset --hard` and `git clean -f`: they destroy
uncommitted work, so a human confirms each one.

A guard against honest mistakes, not a security boundary: `G=git; $G push -f` gets past it. Branch protection on
main is the real lock (Faiz sets it in GitHub). Never weaken this file to get a command through.
"""
import json
import re
import subprocess
import sys

MAIN = {"main", "master"}
ENV_FILE = re.compile(r"(?<![\w.-])(?:[\w./~-]*/)?\.env(?:\.(?!example\b|sample\b|template\b)[\w-]+)?(?![\w.-])")


def segments(cmd):
    """Command segments split on && || ; | and newlines, each without leading VAR=x, sudo, env, time."""
    out = []
    for seg in re.split(r"&&|\|\||[;|\n]", cmd):
        seg = seg.strip()
        while True:
            new = re.sub(r"^(\w+=\S*|sudo|env|time|command|exec)\s+", "", seg)
            if new == seg:
                break
            seg = new
        if seg:
            out.append(seg)
    return out


def branch(cwd):
    res = subprocess.run(["git", "symbolic-ref", "--short", "HEAD"], cwd=cwd or None, capture_output=True, text=True)
    return res.stdout.strip() if res.returncode == 0 else ""


def git_args(seg):
    """Words after `git` with -C/-c options removed, or None if the segment is not a git command."""
    words = seg.split()
    if not words or words[0] != "git":
        return None
    rest, i = [], 1
    while i < len(words):
        if words[i] in ("-C", "-c") and i + 1 < len(words):
            i += 2
            continue
        rest.append(words[i])
        i += 1
    return rest


def problem(seg, cwd):
    """('deny' | 'ask', reason) for one segment, or None."""
    if ENV_FILE.search(seg) and not re.match(r"git\s+commit\b", seg):
        return "deny", "it names a secrets file (.env). Secrets stay out of the session; ask Faiz if a value is needed."
    if re.match(r"gh\s+pr\s+merge\b", seg) or (re.search(r"/pulls/\d+/merge\b", seg) and re.search(r"\bPUT\b", seg)):
        return "deny", "agents never merge a PR. Faiz merges; a merge to main is a production deploy."
    args = git_args(seg)
    if not args:
        return None
    if args[:2] == ["reset", "--hard"] or (args[:1] == ["clean"] and any(a.startswith("-") and "f" in a for a in args[1:])):
        return "ask", "this destroys uncommitted work. Faiz confirms each one."
    if args[:1] != ["push"]:
        return None
    opts = [a for a in args[1:] if a.startswith("-")]
    refs = [a for a in args[1:] if not a.startswith("-")][1:]  # drop the remote name
    targets = {r.lstrip("+").split(":")[-1] for r in refs}
    to_main = bool(targets & MAIN) or any(t.startswith("refs/heads/") and t[11:] in MAIN for t in targets)
    if (not refs or "HEAD" in targets) and branch(cwd) in MAIN:
        to_main = True
    lease = any(o.startswith("--force-with-lease") for o in opts)
    hard_force = any(o == "--force" or (re.fullmatch(r"-[A-Za-z]+", o) and "f" in o) for o in opts)
    if hard_force or any(r.startswith("+") for r in refs):
        return "deny", "force-push is not allowed. After a rebase use --force-with-lease on your own branch."
    if to_main:
        return "deny", ("pushing to main is not allowed" + (" (even with a lease)" if lease else "")
                        + ". Push a branch and open a PR with /ship-pr; Faiz merges.")
    return None


def main():
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return  # not a tool event we understand: never block ordinary work on a parse problem
    cmd = (data.get("tool_input") or {}).get("command", "") or ""
    asks = []
    for seg in segments(cmd):
        found = problem(seg, data.get("cwd"))
        if found and found[0] == "deny":
            print(f"Shell guard: refused `{seg[:80]}`: {found[1]}", file=sys.stderr)
            sys.exit(2)
        if found:
            asks.append(f"`{seg[:80]}`: {found[1]}")
    if asks:
        print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "ask",
                                                 "permissionDecisionReason": "Shell guard: " + " ".join(asks)}}))


if __name__ == "__main__":
    main()
