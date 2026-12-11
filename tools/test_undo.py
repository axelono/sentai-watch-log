#!/usr/bin/env python3
"""Tests for tools/undo.py, on a throwaway git repo. Run: python3 tools/test_undo.py"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from undo import BOT, DATA, UndoError, undo  # noqa: E402


class Undo(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        self.git("init", "-q")
        (self.repo / "data").mkdir()
        self.commit("v0", "Axel", "Add the log")

    def tearDown(self):
        self.tmp.cleanup()

    def git(self, *args):
        subprocess.run(["git", "-C", str(self.repo), *args], check=True, capture_output=True)

    def commit(self, text, author, subject):
        (self.repo / DATA).write_text(text, encoding="utf-8")
        self.git("add", DATA)
        self.git("-c", f"user.name={author}", "-c", "user.email=x@example.com",
                 "commit", "-q", "-m", subject)

    def data(self):
        return (self.repo / DATA).read_text(encoding="utf-8")

    def test_undoes_the_last_log(self):
        self.commit("v1", BOT, "log: episode denziman 1 (#1)")
        self.commit("v2", BOT, "log: episode denziman 2 (#2)")
        self.assertEqual(undo(self.repo), "Undid “log: episode denziman 2 (#2)”")
        self.assertEqual(self.data(), "v1")

    def test_dry_run_changes_nothing(self):
        self.commit("v1", BOT, "log: episode denziman 1 (#1)")
        undo(self.repo, dry_run=True)
        self.assertEqual(self.data(), "v1")

    def test_refuses_after_a_hand_edit(self):
        self.commit("v1", BOT, "log: episode denziman 1 (#1)")
        self.commit("v2", "Axel", "Fix a title")
        with self.assertRaises(UndoError):
            undo(self.repo)
        self.assertEqual(self.data(), "v2")

    def test_refuses_a_second_undo(self):
        self.commit("v1", BOT, "log: episode denziman 1 (#1)")
        self.commit("v0", BOT, "log: undo (#2)")
        with self.assertRaises(UndoError):
            undo(self.repo)

    def test_other_files_do_not_count(self):
        self.commit("v1", BOT, "log: episode denziman 1 (#1)")
        (self.repo / "README.md").write_text("hi", encoding="utf-8")
        self.git("add", "README.md")
        self.git("-c", "user.name=Axel", "-c", "user.email=x@example.com", "commit", "-q", "-m", "Docs")
        undo(self.repo)
        self.assertEqual(self.data(), "v0")


if __name__ == "__main__":
    unittest.main()
