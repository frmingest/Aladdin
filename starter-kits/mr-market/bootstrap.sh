#!/usr/bin/env bash
# Mr Market starter kit: create a new repo from template/.
#
# Usage:
#   ./bootstrap.sh <new-repo-dir>                      template, handbook and the kit's own tool files only
#   ./bootstrap.sh <new-repo-dir> --reuse <aladdin-dir> plus the reused Aladdin files in reuse/copy-list.tsv
#   ... --include-later                                also copy rows marked M2 (the LLM Brain); default: held back
#   ./bootstrap.sh --check <aladdin-dir>               check every reuse source still exists; change nothing
#
# What it does:
#   1. Refuses to write into a folder that already has files in it.
#   2. Copies template/ and renames the inert names the kit uses inside Aladdin:
#        dot-claude/ -> .claude/    dot-github/ -> .github/    CLAUDE.md.tmpl -> CLAUDE.md
#      (The kit keeps them inert so Aladdin's own Claude Code sessions never load Mr Market's rules.)
#   3. With --reuse, copies each "source<TAB>destination" row of reuse/copy-list.tsv from Aladdin.
#      A missing source is listed and skipped, never invented.
#   4. Runs `git init` on a branch named main. It never adds a remote, commits or pushes: that is the owner's call.
#
# Standard tools only (bash, cp, mkdir, git). No network.
set -euo pipefail

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COPY_LIST="$KIT_DIR/reuse/copy-list.tsv"

die() { echo "bootstrap: $*" >&2; exit 1; }

# A row whose source starts with "kit:" comes from this kit (always copied); any other source comes from Aladdin.
resolve_src() {
  case "$1" in
    kit:*) echo "$KIT_DIR/${1#kit:}" ;;
    *) echo "$2/$1" ;;
  esac
}

check_sources() {
  local aladdin="$1" missing=0 total=0
  [ -f "$COPY_LIST" ] || die "no copy list at $COPY_LIST"
  while IFS=$'\t' read -r src dest _rest; do
    case "$src" in ''|'#'*|source) continue ;; esac
    total=$((total + 1))
    if [ ! -e "$(resolve_src "$src" "$aladdin")" ]; then
      echo "missing: $src"
      missing=$((missing + 1))
    fi
  done < "$COPY_LIST"
  echo "checked $total reuse sources, $missing missing"
  [ "$missing" -eq 0 ]
}

if [ "${1:-}" = "--check" ]; then
  [ -n "${2:-}" ] || die "usage: $0 --check <aladdin-dir>"
  check_sources "$2"
  exit $?
fi

TARGET="${1:-}"
[ -n "$TARGET" ] || die "usage: $0 <new-repo-dir> [--reuse <aladdin-dir>] [--include-later]"
shift
REUSE_FROM=""
INCLUDE_LATER=0
while [ $# -gt 0 ]; do
  case "$1" in
    --reuse) [ -n "${2:-}" ] || die "--reuse needs the path to an Aladdin checkout"; REUSE_FROM="$(cd "$2" && pwd)"; shift 2 ;;
    --include-later) INCLUDE_LATER=1; shift ;;
    *) die "unknown option: $1" ;;
  esac
done

if [ -e "$TARGET" ] && [ -n "$(ls -A "$TARGET" 2>/dev/null)" ]; then
  die "$TARGET is not empty; pick a new folder"
fi
mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"

echo "1/4 copying template/ to $TARGET"
cp -R "$KIT_DIR/template/." "$TARGET/"

echo "2/4 renaming inert names"
[ -d "$TARGET/dot-claude" ] && mv "$TARGET/dot-claude" "$TARGET/.claude"
[ -d "$TARGET/dot-github" ] && mv "$TARGET/dot-github" "$TARGET/.github"
[ -f "$TARGET/CLAUDE.md.tmpl" ] && mv "$TARGET/CLAUDE.md.tmpl" "$TARGET/CLAUDE.md"
find "$TARGET/.claude/hooks" -name '*.py' -exec chmod +x {} + 2>/dev/null || true
# The decisions log starts from its template (specs/_templates/decisions.md -> specs/decisions.md).
if [ -f "$TARGET/specs/_templates/decisions.md" ] && [ ! -f "$TARGET/specs/decisions.md" ]; then
  cp "$TARGET/specs/_templates/decisions.md" "$TARGET/specs/decisions.md"
fi

echo "3/4 copying the handbook and the files in the copy list"
mkdir -p "$TARGET/docs/handbook"
cp -R "$KIT_DIR/handbook/." "$TARGET/docs/handbook/"
rm -rf "$TARGET/docs/handbook/06-quality/tools"   # the copy list places these at their real paths
cp "$KIT_DIR/README.md" "$TARGET/docs/handbook/STARTER-KIT.md"
cp "$KIT_DIR/DECISIONS-FOR-FAIZ.md" "$KIT_DIR/KEEP-REUSE-SCRAP.md" "$TARGET/docs/handbook/" 2>/dev/null || true
cp -R "$KIT_DIR/review" "$TARGET/docs/handbook/review"
[ -n "$REUSE_FROM" ] || echo "   no --reuse given: only the kit's own files (rows starting kit:)"
copied=0; skipped=0; later=0
if [ -f "$COPY_LIST" ]; then
  while IFS=$'\t' read -r src dest note; do
    case "$src" in ''|'#'*|source) continue ;; esac
    case "$src" in kit:*) ;; *) [ -n "$REUSE_FROM" ] || continue ;; esac
    case "$note" in M2*) if [ "$INCLUDE_LATER" -eq 0 ]; then later=$((later + 1)); continue; fi ;; esac
    from="$(resolve_src "$src" "$REUSE_FROM")"
    if [ -e "$from" ]; then
      mkdir -p "$TARGET/$(dirname "$dest")"
      cp -R "$from" "$TARGET/$dest"
      copied=$((copied + 1))
    else
      echo "   skipped (not found): $src"
      skipped=$((skipped + 1))
    fi
  done < "$COPY_LIST"
fi
echo "   copied $copied, skipped $skipped, held back for tier M2: $later (use --include-later when the Brain spec starts)"

if [ -n "$REUSE_FROM" ]; then
  # Copied Aladdin files can still name real exchange tickers in tests or comments. List them; do not edit them.
  flagged="$(grep -rlE '\b[A-Z0-9]{2,6}\.(OL|ST|CO|HE|DE|PA|L|AS)\b' "$TARGET/backend" "$TARGET/frontend" 2>/dev/null | sed "s|^$TARGET/||" || true)"
  if [ -n "$flagged" ]; then
    echo "   WARNING: these copied files name real exchange tickers. Replace them with made-up names before the first commit (decision D-T8):"
    echo "$flagged" | sed 's/^/     /'
  fi
fi

echo "4/4 git init"
git -C "$TARGET" init -q -b main
echo
echo "Done. Next: open $TARGET in Claude Code and paste 00-FIRST-SESSION-PROMPT.md from the kit."
echo "Nothing is committed or pushed yet."
