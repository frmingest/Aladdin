"""Tests for the hooks. Run: python3 -m unittest discover -s .claude/hooks -p "test_*.py"
Standard library only, no network, no git commits: git lookups are replaced with fakes."""
import hashlib
import importlib.util
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def run_hook(name, payload, env=None):
    res = subprocess.run([sys.executable, os.path.join(HERE, f"{name}.py")], input=json.dumps(payload),
                         capture_output=True, text=True, env={**os.environ, **(env or {})})
    return res.returncode, res.stdout, res.stderr


class GuardBash(unittest.TestCase):
    def setUp(self):
        self.g = load("guard_bash")
        self.g.branch = lambda cwd: "task/S101-T1-x"

    def verdict(self, cmd):
        found = [self.g.problem(s, None) for s in self.g.segments(cmd)]
        found = [f for f in found if f]
        return found[0][0] if found else None

    def test_force_push_refused(self):
        for cmd in ("git push -f origin task/x", "git push --force", "git push origin +task/x", "cd a && git push -uf"):
            self.assertEqual(self.verdict(cmd), "deny", cmd)

    def test_lease_on_own_branch_allowed(self):
        self.assertIsNone(self.verdict("git push --force-with-lease origin task/S101-T1-x"))

    def test_push_to_main_refused(self):
        for cmd in ("git push origin main", "git push origin HEAD:main", "git push --force-with-lease origin main"):
            self.assertEqual(self.verdict(cmd), "deny", cmd)
        self.g.branch = lambda cwd: "main"
        self.assertEqual(self.verdict("git push"), "deny")
        self.assertEqual(self.verdict("git push origin HEAD"), "deny")

    def test_ordinary_push_allowed(self):
        self.assertIsNone(self.verdict("git push -u origin task/S101-T1-x"))

    def test_merge_refused(self):
        self.assertEqual(self.verdict("gh pr merge 12 --squash"), "deny")
        self.assertEqual(self.verdict("gh api -X PUT repos/o/r/pulls/12/merge"), "deny")

    def test_env_read_refused_example_allowed(self):
        for cmd in ("cat backend/.env", "grep KEY .env", "source .env.local", "less ~/app/.env"):
            self.assertEqual(self.verdict(cmd), "deny", cmd)
        for cmd in ("cat backend/.env.example", "ls .envrc", "git commit -m 'read .env at start'"):
            self.assertIsNone(self.verdict(cmd), cmd)

    def test_reset_hard_asks(self):
        self.assertEqual(self.verdict("git reset --hard origin/main"), "ask")
        self.assertEqual(self.verdict("git clean -fdx"), "ask")
        code, out, _ = run_hook("guard_bash", {"tool_input": {"command": "git reset --hard"}})
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(out)["hookSpecificOutput"]["permissionDecision"], "ask")

    def test_hook_exit_code(self):
        code, _, err = run_hook("guard_bash", {"tool_input": {"command": "gh pr merge 3"}})
        self.assertEqual(code, 2)
        self.assertIn("never merge", err)


class GuardFrozen(unittest.TestCase):
    def setUp(self):
        self.g = load("guard_frozen")
        self.dir = tempfile.mkdtemp()
        os.makedirs(os.path.join(self.dir, ".claude"))
        os.makedirs(os.path.join(self.dir, "backend"))
        with open(os.path.join(self.dir, "backend", "rules_v1.py"), "w") as fh:
            fh.write("WEIGHT = 1\n")
        digest = hashlib.sha256(b"WEIGHT = 1\n").hexdigest()
        self.line = f"{digest}  backend/rules_v1.py\n"
        with open(os.path.join(self.dir, self.g.LIST), "w") as fh:
            fh.write("# header\n" + self.line)
        self.g.top = lambda start: self.dir
        self.g.base_text = lambda root, base=None: "# header\n" + self.line

    def hook(self, tool_input):
        err = io.StringIO()
        with redirect_stderr(err):
            try:
                self.g.hook({"tool_input": tool_input, "cwd": self.dir})
            except SystemExit as stop:
                return stop.code, err.getvalue()
        return 0, err.getvalue()

    def test_frozen_file_refused_with_next_name(self):
        code, err = self.hook({"file_path": os.path.join(self.dir, "backend/rules_v1.py"), "old_string": "1",
                               "new_string": "2"})
        self.assertEqual(code, 2)
        self.assertIn("backend/rules_v2.py", err)

    def test_other_file_allowed(self):
        self.assertEqual(self.hook({"file_path": os.path.join(self.dir, "backend/other.py"), "content": "x"})[0], 0)

    def test_list_append_allowed_removal_refused(self):
        lst = os.path.join(self.dir, self.g.LIST)
        extra = "0" * 64 + "  backend/rules_v2.py\n"
        self.assertEqual(self.hook({"file_path": lst, "content": "# header\n" + self.line + extra})[0], 0)
        self.assertEqual(self.hook({"file_path": lst, "content": "# header\n"})[0], 2)
        self.assertEqual(self.hook({"file_path": lst, "old_string": self.line, "new_string": ""})[0], 2)

    def test_versioned_words_file_refused(self):
        path = os.path.join(self.dir, "frontend/src/places/townHallWordsV2.ts")
        self.assertEqual(self.hook({"file_path": path, "content": "x"})[0], 2)

    def test_check_mode(self):
        self.g.ROOT = self.dir
        with redirect_stdout(io.StringIO()):
            self.assertEqual(self.g.check(), 0)
            with open(os.path.join(self.dir, "backend", "rules_v1.py"), "w") as fh:
                fh.write("WEIGHT = 2\n")
            self.assertEqual(self.g.check(), 1)


GOOD_BODY = """## In plain words

The practice yard now shows the lemonade stand's value as a wall. Nothing for you to do yet.

## Spec and task

Kind: task
Spec: S101, rev 1
Task: S101-T2

Closes #12

## Acceptance criteria covered

| AC | Test | Result |
|---|---|---|
| S101-AC2 | "S101-AC2: wall height follows value" | pass |

## How it was verified

- [x] Frontend: tsc, lint, test, build

Seen in a browser? headless only

## Who reviewed it (agents and skills)

| Role | Ran? | Result / link | If skipped, why |
|---|---|---|---|
| `spec-checker` | yes | pass | |
| `constitution-auditor` | yes | pass | |
| `truth-checker` | yes | pass | |
| `player-checker` | yes | findings fixed | |

## After merge

Nothing for Faiz.
"""


class CheckPr(unittest.TestCase):
    def setUp(self):
        self.c = load("check_pr")
        self.dir = tempfile.mkdtemp()
        os.makedirs(os.path.join(self.dir, "specs", "101-lemon-wall"))
        with open(os.path.join(self.dir, "specs", "101-lemon-wall", "specification.md"), "w") as fh:
            fh.write("# S101\n### S101-AC1 (US1): stand\n### S101-AC2 (US1): wall\n")
        self.main = {"specs/101-lemon-wall/specification.md": "x", "specs/101-lemon-wall/plan.md": "x",
                     "specs/101-lemon-wall/tasks.md": "| S101-T1 | a |\n| S101-T2 | b |\n"}

    def check(self, body, changed=("frontend/src/places/wallLogic.ts",), title="Lemon wall shows value"):
        return self.c.check(body, title, list(changed), self.dir, self.main.get)

    def test_good_task_body_passes(self):
        self.assertEqual(self.check(GOOD_BODY), [])

    def test_free_form_body_refused(self):
        self.assertTrue(any("missing the section" in e for e in self.check("Did some stuff. Closes #12")))

    def test_spec_not_on_main_refused(self):
        self.main.pop("specs/101-lemon-wall/plan.md")
        self.assertTrue(any("not on main" in e for e in self.check(GOOD_BODY)))

    def test_unknown_task_and_ac_refused(self):
        errs = self.check(GOOD_BODY.replace("S101-T2", "S101-T9").replace("| S101-AC2 |", "| S101-AC7 |"))
        self.assertTrue(any("S101-T9" in e for e in errs))
        self.assertTrue(any("S101-AC7" in e for e in errs))

    def test_required_checker_missing(self):
        errs = self.check(GOOD_BODY.replace("| `player-checker` | yes |", "| `player-checker` | skipped |"))
        self.assertTrue(any("player-checker" in e for e in errs))

    def test_economy_path_needs_economy_checker(self):
        errs = self.check(GOOD_BODY, changed=("backend/app/services/economy/value.py",))
        self.assertTrue(any("economy-checker" in e for e in errs))

    def test_plain_words_limits(self):
        errs = self.check(GOOD_BODY.replace("Nothing for you to do yet.", "See `wallLogic.ts` and #12."),
                          title="x" * 80)
        self.assertTrue(any("72" in e for e in errs))
        self.assertTrue(any("code, a path or an issue number" in e for e in errs))

    def test_spec_pr_must_stay_in_specs(self):
        body = GOOD_BODY.replace("Kind: task", "Kind: spec").replace("Closes #12", "Refs #12")
        errs = self.check(body, changed=("specs/101-lemon-wall/specification.md",))
        self.assertFalse([e for e in errs if "only files under specs/" in e or "name the issue" in e], errs)
        errs = self.check(body, changed=("specs/101-lemon-wall/specification.md", "frontend/src/a.ts"))
        self.assertTrue(any("only files under specs/" in e for e in errs))

    def test_hook_refuses_unreadable_body(self):
        code, _, err = run_hook("check_pr", {"tool_input": {"command": "gh pr create --title t --body-file /nope.md"},
                                             "cwd": self.dir})
        self.assertEqual(code, 2)
        self.assertIn("could not read the PR body", err)

    def test_hook_ignores_other_commands(self):
        for cmd in ("git commit -m 'gh pr create later'", "gh pr edit 3 --add-label x", "echo gh pr create"):
            self.assertEqual(run_hook("check_pr", {"tool_input": {"command": cmd}, "cwd": self.dir})[0], 0, cmd)


class GuardWords(unittest.TestCase):
    def setUp(self):
        self.g = load("guard_words")
        text = "allow: Mr Market\nbuy\nre:\\bsell[- ]?now\\b\n# note\n"
        self.rules = self.g.load(text)

    def test_banned_word_in_a_string_is_found(self):
        self.assertTrue(self.g.hits('export const a = "Time to buy more"', self.rules))

    def test_regex_rule_is_found(self):
        self.assertTrue(self.g.hits("const a = 'Sell now'", self.rules))

    def test_app_name_and_clean_text_pass(self):
        self.assertFalse(self.g.hits('const a = "Mr Market opens his cart"', self.rules))

    def test_identifier_outside_a_string_is_ignored(self):
        self.assertFalse(self.g.hits("const buyZone = 1", self.rules))

    def test_only_words_files_are_checked(self):
        rc, _, _ = run_hook("guard_words", {"tool_input": {"file_path": "src/engine/x.ts", "content": '"buy"'}})
        self.assertEqual(rc, 0)

    def test_words_file_with_banned_word_is_refused(self):
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(os.path.join(d, "docs/compliance"))
            with open(os.path.join(d, "docs/compliance/banned-words.txt"), "w") as fh:
                fh.write("buy\n")
            rc, _, err = run_hook("guard_words", {"tool_input": {"file_path": "src/places/yard/words.ts",
                                                                   "content": 'export const a = "buy it"'}},
                                  env={"CLAUDE_PROJECT_DIR": d})
        self.assertEqual(rc, 2)
        self.assertIn("Rule 6", err)


class SessionStart(unittest.TestCase):
    def test_runs_outside_a_repo(self):
        d = tempfile.mkdtemp()
        res = subprocess.run([sys.executable, os.path.join(HERE, "session_start.py")], capture_output=True, text=True,
                             env={**os.environ, "CLAUDE_PROJECT_DIR": d})
        self.assertEqual(res.returncode, 0)
        self.assertIn("Session start", res.stdout)


if __name__ == "__main__":
    unittest.main()
