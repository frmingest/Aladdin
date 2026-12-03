"""Banned-words guard at edit time (constitution rule 6). Standard library only.

As a PreToolUse hook (Edit, Write, MultiEdit) it REFUSES, with exit 2, text that would land in a words file
(`src/places/<place>/words.ts` or `src/data/words/*`) and holds a term from `docs/compliance/banned-words.txt`.
It reads the same file and the same format as the CI words lint (`term`, `re:regex`, `allow:phrase`), and
looks only at quoted strings in the new text. It is early feedback: the CI lint is the judge, and a shell edit
gets past this hook. The list changes only with the Compliance and Security Officer's review.
"""
import json
import os
import re
import sys

LIST = "docs/compliance/banned-words.txt"
WORDS_FILE = re.compile(r"(^|/)src/(places/[^/]+/words\.ts|data/words/[^/]+\.tsx?)$")
STRING = re.compile(r"\"((?:[^\"\\\n]|\\.)*)\"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`")


def load(text):
    """(terms, regexes, allows) from the list file's text."""
    terms, regexes, allows = [], [], []
    for line in (text or "").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("allow:"):
            allows.append(line[6:].strip().lower())
        elif line.startswith("re:"):
            regexes.append(re.compile(line[3:], re.I))
        else:
            terms.append(re.compile(r"(?<![\w])" + re.escape(line) + r"(?![\w])", re.I))
    return terms, regexes, allows


def hits(new_text, rules):
    terms, regexes, allows = rules
    found = []
    for m in STRING.finditer(new_text or ""):
        s = next(g for g in m.groups() if g is not None)
        low = s.lower()
        for a in allows:
            low = low.replace(a, " ")
        found += [p.pattern for p in terms if p.search(low)] + [r.pattern for r in regexes if r.search(low)]
    return found


def new_text_of(tool):
    if "content" in tool:
        return tool["content"]
    if "edits" in tool:
        return "\n".join(e.get("new_string", "") for e in tool["edits"])
    return tool.get("new_string", "")


def main():
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    tool = data.get("tool_input") or {}
    path = (tool.get("file_path") or "").replace("\\", "/")
    if not WORDS_FILE.search(path):
        return
    root = os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or os.getcwd()
    try:
        with open(os.path.join(root, LIST), encoding="utf-8") as fh:
            rules = load(fh.read())
    except OSError:
        return  # no list in this checkout: the CI lint still runs
    bad = hits(new_text_of(tool), rules)
    if bad:
        print(f"Rule 6: {path} would show a banned word ({', '.join(sorted(set(bad)))}). The game never nudges "
              f"trading; see {LIST} for the words and what to say instead.", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
