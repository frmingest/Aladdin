#!/usr/bin/env python3
"""Scan the built frontend for secrets and third-party hosts (Mr Market starter kit, handbook/06-quality).

Copy to `scripts/scan_bundle.py`. Standard library only. Run it on `frontend/dist` after `npm run build`.

Why: the browser must hold no secret (S901-AC10) and call no host that is not ours (the app sends no data to a third
party, constitution section 5). Aladdin once shipped a key in a bundle; this is the check that would have caught it.

Fails (exit 1) on
- a secret-shaped string: cloud and LLM API keys, private-key blocks, tokens, a database URL with a password, a JWT;
- any name in `--forbid` (for example OWNER_PASSPHRASE, DATABASE_URL, SESSION_SECRET);
- an absolute http(s) URL whose host is not on the allow list. Built in: localhost, 127.0.0.1 and the XML namespace
  hosts every bundle carries. More hosts go in `--allow-hosts FILE` (one per line, `# reason` after it, a reason is required).
Text files only (js, css, html, json, svg, map, txt).
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

SECRETS = {
    "Google API key": re.compile(r"AIza[0-9A-Za-z_\-]{35}"),
    "OpenAI-style key": re.compile(r"\bsk-[A-Za-z0-9_\-]{20,}"),
    "AWS access key": re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    "GitHub token": re.compile(r"\bgh[pousr]_[A-Za-z0-9]{30,}"),
    "Slack token": re.compile(r"\bxox[abprs]-[A-Za-z0-9\-]{10,}"),
    "private key block": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    "database URL with password": re.compile(r"\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis)://[^\s:/@'\"]+:[^\s@'\"]+@"),
    "JWT": re.compile(r"\beyJ[A-Za-z0-9_\-]{10,}\.eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}"),
}
URL = re.compile(r"https?://([A-Za-z0-9.\-]+)(?::\d+)?", re.IGNORECASE)
BUILT_IN_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0", "www.w3.org", "w3.org"}
TEXT = {".js", ".mjs", ".css", ".html", ".json", ".svg", ".map", ".txt", ".webmanifest"}


def load_hosts(text: str) -> tuple[set[str], list[str]]:
    """({hosts}, [lines without a reason])."""
    hosts, missing = set(), []
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        host, _, reason = line.partition("#")
        if not reason.strip():
            missing.append(line.strip())
        hosts.add(host.strip().lower())
    return hosts, missing


def scan_text(text: str, allowed: set[str], forbid: list[str]) -> list[str]:
    found = []
    for label, pat in SECRETS.items():
        if pat.search(text):
            found.append(f"secret-shaped string: {label}")
    for name in forbid:
        if name in text:
            found.append(f"forbidden name: {name}")
    for host in sorted({h.lower().rstrip(".") for h in URL.findall(text)}):
        if host not in allowed and not any(host.endswith("." + a) for a in allowed):
            found.append(f"third-party host: {host}")
    return found


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("dist", type=Path, nargs="?", default=Path("frontend/dist"))
    ap.add_argument("--allow-hosts", type=Path, default=Path("docs/compliance/allowed-hosts.txt"))
    ap.add_argument("--forbid", nargs="*", default=["OWNER_PASSPHRASE", "DATABASE_URL", "SESSION_SECRET"])
    args = ap.parse_args(argv)
    if not args.dist.is_dir():
        print(f"::error::{args.dist} does not exist: build first")
        return 1
    allowed = set(BUILT_IN_HOSTS)
    if args.allow_hosts.is_file():
        extra, missing = load_hosts(args.allow_hosts.read_text(encoding="utf-8"))
        allowed |= extra
        for m in missing:
            print(f"::error::{args.allow_hosts}: host without a written reason: {m}")
        if missing:
            return 1
    bad = n = 0
    for f in sorted(args.dist.rglob("*")):
        if f.is_file() and f.suffix in TEXT:
            n += 1
            for finding in scan_text(f.read_text(encoding="utf-8", errors="replace"), allowed, args.forbid):
                bad += 1
                print(f"::error file={f}::{finding}")
    print(f"Bundle scan: {n} file(s), {bad} finding(s).")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
