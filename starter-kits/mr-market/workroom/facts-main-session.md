# Facts measured by the main session (2026-12-02, `origin/main` at `aecf98a`)

All numbers come from `git` and `gh` run in this session. Commands are in the session transcript.

| Measure | Value |
|---|---|
| Commits on `main` | 1,315 since 2026-09-12 (about 81 days, about 16 a day) |
| Merged PRs | 410 |
| Issues and PRs (highest number) | 578 |
| Milestones (sprints), all states | 46 |
| Markdown docs in `docs/` | 284, of which 174 in `docs/game/` (203 files there counting images) |
| Commits touching `docs/` | 691 of 1,315 (53 %); 633 of the 878 non-merge commits (72 %) |
| Commits touching the 3D game | 248 since its first commit on 2026-10-30 |
| Commits touching the flat Fortress game | 114 |
| Commits touching `backend/` | 254 |
| Commits touching `CLAUDE.md`, `.claude/` or `.github/` | 55; `CLAUDE.md` alone revised 25 times |
| Backend, non-test Python | 50,955 lines in 328 files; 184 test files; 44 Alembic migrations |
| Frontend, non-test TS/TSX | 75,910 lines; 25 pages |
| 3D game (`frontend/src/game3d/`), non-test | 32,708 lines (43 % of the frontend); 174 test files |
| Versioned `*V<n>.ts(x)` files in `game3d/` | 87 non-test files |
| Flat Fortress components | 82 files in `frontend/src/components/fortress/` |
| `frontend/public/` | about 27 MB |

Commits per ISO week (2026): w36 21, w37 50, w38 129, w39 127, w40 161, w41 172, w42 21, w43 118, w44 145, w45 113, w46 102, w47 120, w48 36.

Read: more than half of all commits touch docs. The 3D game is the newest part (about a month old) and already the largest single area of the frontend.
