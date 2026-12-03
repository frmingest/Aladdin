# Round 2 instructions (shared by every role)

You continue a role on the Mr Market starter-kit team. An earlier agent in your role finished round 1, and its work is in your owned files. It then stopped on a usage limit. **Be economical:** read headings first (`grep -n '^#'`), then only the sections you need (`sed -n '/^## 8/,/^## 9/p' file`). Aim for under 25 tool calls. Do not re-research Aladdin unless a task needs a fact you cannot find in the kit.

Kit root: `/run/media/faizrm/M.2 NVME/Aladdin/starter-kits/mr-market/` (quote it: the path has a space).

## Read first

1. `workroom/BRIEF.md` sections 2 and 6: the hard rules and who owns which file. Write only your owned files, plus the round-2 files your task names.
2. `workroom/RULINGS.md`, in full. The rulings settle the round-1 clashes; follow them.
3. Your own `handbook/<NN>/README.md`.
4. Sections 1, 8 and 9 of the other eight `handbook/*/README.md` files. Read more of a file only when your task needs it.
5. `workroom/reviews/09-compliance.md`: the first finished review, as an example of the format.

## Write your review

Write `workroom/reviews/<NN>-<role>.md`, 700 words or fewer, in four parts:

- **Agree:** one line each.
- **Conflicts:** what, with whom, the ruling that settles it (or "open"), and your fix.
- **Challenges:** what another role keeps that you would scrap, or scraps that you would keep, with the why.
- **Handoffs:** which you accept, and what you did about each.

## Seed specs (ruling R3b)

- Use `template/specs/_templates/specification.md` and keep its sections.
- Mark it `Status: Draft`, 1,500 words or fewer.
- Every acceptance criterion is Given/When/Then with an ID `S<NNN>-AC<n>`. Mark manual-only ones as the template says.
- Use made-up data only: no real tickers, holdings or amounts.
- Reference other specs by number instead of restating them.
- Examples already written: `template/specs/301-scene-shell/specification.md` and `template/specs/901-owner-login/specification.md`.

## Finish

End with three lines: files changed, conflicts still open, anything that needs Faiz.
