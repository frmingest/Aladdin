"""Build the master Keep/Reuse/Rewrite/Scrap table body from the nine handbook section-3 tables.

Usage: python3 -I build_krs.py <kit-dir>   -> prints markdown (counts table + per-area tables) to stdout.
"""
import pathlib
import re
import sys

AREAS = [
    ("01-game-design", "Game design", "Game Director"),
    ("02-player-experience", "Player experience", "Player Experience Lead"),
    ("03-3d-tech", "3D tech", "3D Tech Lead"),
    ("04-architecture", "Architecture", "System Architect"),
    ("05-economy", "Economy", "Economy Lead"),
    ("06-quality", "Quality", "QA and Test Lead"),
    ("07-process", "Process", "Scrum Master / Product Owner"),
    ("08-agentic", "Agentic setup", "AI Enablement Lead"),
    ("09-compliance", "Compliance and security", "Compliance and Security Officer"),
]
CATS = ["Reuse as-is", "Reuse with changes", "Rewrite", "Scrap"]


def category(decision: str) -> str:
    d = decision.replace("*", "").strip().lower()
    if d.startswith("keep the idea") or d.startswith("rewrite"):
        return "Rewrite"
    if d.startswith("reuse as-is"):
        return "Reuse as-is"
    if d.startswith("reuse"):
        return "Reuse with changes"
    if d.startswith("scrap"):
        return "Rewrite" if "rewrite" in d else "Scrap"
    return "Rewrite"


def rows(readme: pathlib.Path):
    text = readme.read_text(encoding="utf-8")
    m = re.search(r"^## 3\..*?$(.*?)^## 4\.", text, re.S | re.M)
    if not m:
        return []
    out = []
    for line in m.group(1).splitlines():
        if not line.startswith("|") or line.startswith("|---") or line.startswith("| Item"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2:
            out.append((cells, line))
    return out


def main(kit: pathlib.Path) -> None:
    counts, sections = [], []
    for folder, area, owner in AREAS:
        rs = rows(kit / "handbook" / folder / "README.md")
        c = {k: 0 for k in CATS}
        for cells, _ in rs:
            c[category(cells[1])] += 1
        counts.append((area, folder, c, len(rs)))
        body = [f"### {area} ({owner})", "", f"Source: `handbook/{folder}/README.md` section 3.", "",
                "| Item | Decision | Why | Source path(s) in Aladdin | Effort |", "|---|---|---|---|---|"]
        body += [line for _, line in rs]
        sections.append("\n".join(body))
    print("| Area | Reuse as-is | Reuse with changes | Rewrite | Scrap | Rows |")
    print("|---|---|---|---|---|---|")
    tot = {k: 0 for k in CATS}
    n = 0
    for area, folder, c, total in counts:
        print(f"| [{area}](handbook/{folder}/README.md) | " + " | ".join(str(c[k]) for k in CATS) + f" | {total} |")
        for k in CATS:
            tot[k] += c[k]
        n += total
    print("| **All** | " + " | ".join(f"**{tot[k]}**" for k in CATS) + f" | **{n}** |")
    print()
    print("\n\n".join(sections))


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
