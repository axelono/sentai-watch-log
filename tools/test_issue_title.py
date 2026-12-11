#!/usr/bin/env python3
"""Tests for what the page's log button sends. Run: python3 tools/test_issue_title.py

The button (app.js) opens an issue titled "log: <command>"; the workflow passes that title
to tools/log.py unchanged. These tests press the button, as the page would, through the whole
real log, and how log.py's command line treats the title around it.
"""
import io
import json
import re
import shutil
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from urllib.parse import quote, unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
import log  # noqa: E402
from validate import ROOT  # noqa: E402

REAL = ROOT / "data" / "sentai.json"


def run(*argv):
    out = io.StringIO()
    with redirect_stdout(out):
        code = log.main(list(argv))
    return code, out.getvalue()


class ButtonTitles(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.file = Path(self.tmp.name) / "sentai.json"
        shutil.copy(REAL, self.file)

    def tearDown(self):
        self.tmp.cleanup()

    def title(self, command):
        # Same encoding the button uses; GitHub decodes it into the issue title.
        return unquote(quote("log: " + command))

    def test_app_still_builds_the_titles_tested_here(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("encodeURIComponent('log: ' + command)", app)
        self.assertIn("command = 'episode ' + season.id + ' ' + n;", app)
        self.assertIn("command = 'special ' + special.id;", app)

    def button_command(self, data):
        """The command app.js builds for the current item, or None when nothing is left."""
        cur = data["current"]["id"]
        season = next((s for s in data["seasons"] if s["id"] == cur), None)
        special = next((sp for sp in data["specials"] if sp["id"] == cur), None)
        if season and season["status"] != "done":
            return f"episode {season['id']} {season['watched'] + 1}"
        if special and special["status"] != "done":
            return f"special {special['id']}"
        return None

    def test_pressing_the_button_walks_the_whole_log(self):
        # Press the button for every remaining episode and special, in order, as the page would.
        presses = 0
        while True:
            data = json.loads(self.file.read_text(encoding="utf-8"))
            command = self.button_command(data)
            if command is None:
                break
            code, out = run(self.title(command), "--file", str(self.file))
            self.assertEqual(code, 0, f"{command}: {out}")
            presses += 1
        data = json.loads(self.file.read_text(encoding="utf-8"))
        self.assertTrue(all(s["status"] == "done" for s in data["seasons"]))
        self.assertTrue(all(sp["status"] == "done" for sp in data["specials"]))
        self.assertGreater(presses, 0)

    def test_prefix_is_case_and_space_tolerant(self):
        for t in ("log: episode denziman 2", "Log:episode denziman 2", "LOG:   episode denziman 2"):
            with self.subTest(title=t):
                code, out = run(t, "--file", str(self.file), "--dry-run")
                self.assertEqual(code, 0, out)

    def test_dry_run_writes_nothing(self):
        before = self.file.read_bytes()
        run("log: episode denziman 3", "--file", str(self.file), "--dry-run")
        self.assertEqual(self.file.read_bytes(), before)

    def test_a_real_run_writes_in_the_saved_format(self):
        code, _ = run("log: episode denziman 3", "--file", str(self.file))
        self.assertEqual(code, 0)
        text = self.file.read_text(encoding="utf-8")
        self.assertEqual(text, log.dump(json.loads(text)))
        self.assertEqual(json.loads(text)["seasons"][0]["watched"], 3)

    def test_a_bad_title_changes_nothing_and_says_why(self):
        before = self.file.read_bytes()
        for t in ("log: episode nosuchseason 1", "log: dance", "log:", "log: episode denziman 999"):
            with self.subTest(title=t):
                code, out = run(t, "--file", str(self.file))
                self.assertEqual(code, 2)
                self.assertTrue(out.startswith("ERROR:"), out)
        self.assertEqual(self.file.read_bytes(), before)

    def test_workflow_only_takes_log_titles_from_the_owner(self):
        wf = (ROOT / ".github" / "workflows" / "log-from-issue.yml").read_text(encoding="utf-8")
        self.assertRegex(wf, re.escape("github.event.issue.user.login == github.repository_owner"))
        self.assertIn("startsWith(github.event.issue.title, 'log:')", wf)


if __name__ == "__main__":
    unittest.main()
