#!/usr/bin/env python3
"""Tests for tools/log.py. Run: python3 tools/test_log.py"""
import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from log import LogError, apply, dump  # noqa: E402
from validate import ROOT, check  # noqa: E402

REAL = json.loads((ROOT / "data" / "sentai.json").read_text(encoding="utf-8"))


def fresh():
    return copy.deepcopy(REAL)


def season(d, sid):
    return next(s for s in d["seasons"] if s["id"] == sid)


def special(d, spid):
    return next(s for s in d["specials"] if s["id"] == spid)


class Logging(unittest.TestCase):
    def test_first_episode(self):
        d = fresh()
        apply(d, "episode denziman 1")
        self.assertEqual(season(d, "denziman")["status"], "watching")
        self.assertEqual(d["current"]["id"], "denziman")
        self.assertEqual(check(d), [])

    def test_idempotent(self):
        a, b = fresh(), fresh()
        apply(a, "episode denziman 5")
        apply(b, "episode denziman 5")
        apply(b, "episode denziman 5")
        self.assertEqual(a, b)

    def test_finishing_a_season_moves_to_its_end_special(self):
        d = fresh()
        apply(d, "episode denziman 51")
        self.assertEqual(season(d, "denziman")["status"], "done")
        cur = d["current"]["id"]
        self.assertEqual(special(d, cur)["after"], "denziman")
        self.assertEqual(special(d, cur)["status"], "next")
        self.assertEqual(check(d), [])

    def test_after_end_specials_next_season_is_next(self):
        d = fresh()
        apply(d, "episode denziman 51")
        for sp in [x for x in d["specials"] if x["after"] == "denziman"]:
            apply(d, f"special {sp['id']}")
        self.assertEqual(d["current"]["id"], "sunvulcan")
        self.assertEqual(season(d, "sunvulcan")["status"], "next")
        self.assertEqual(check(d), [])

    def test_mid_season_special_pauses_the_season(self):
        d = fresh()
        apply(d, "episode denziman 51")
        for sp in [x for x in d["specials"] if x["after"] == "denziman"]:
            apply(d, f"special {sp['id']}")
        mid = next(x for x in d["specials"] if x["after"] == "sunvulcan" and x.get("after_episode"))
        apply(d, f"episode sunvulcan {mid['after_episode']}")
        self.assertEqual(d["current"]["id"], mid["id"])
        self.assertEqual(season(d, "sunvulcan")["status"], "watching")
        self.assertEqual(check(d), [])
        apply(d, f"special {mid['id']}")
        self.assertEqual(d["current"]["id"], "sunvulcan")
        self.assertEqual(season(d, "sunvulcan")["status"], "watching")
        self.assertEqual(check(d), [])

    def test_correction_down_reopens_season(self):
        d = fresh()
        apply(d, "episode denziman 51")
        apply(d, "episode denziman 50")
        self.assertEqual(season(d, "denziman")["status"], "watching")
        self.assertEqual(d["current"]["id"], "denziman")
        self.assertEqual(check(d), [])

    def test_issue_title_prefix_is_accepted_by_cli(self):
        import subprocess
        out = subprocess.run([sys.executable, str(ROOT / "tools" / "log.py"), "log:", "episode", "denziman", "2", "--dry-run"],
                             capture_output=True, text=True)
        self.assertEqual(out.returncode, 0, out.stdout + out.stderr)
        self.assertIn("2 / 51", out.stdout)

    def test_errors(self):
        for cmd in ["episode nope 1", "episode denziman 99", "episode denziman x", "special nope", "dance", ""]:
            with self.subTest(cmd=cmd):
                with self.assertRaises(LogError):
                    apply(fresh(), cmd)

    def test_dump_round_trips(self):
        d = fresh()
        self.assertEqual(json.loads(dump(d)), d)

    def test_whole_watch_through(self):
        d = fresh()
        for s in d["seasons"]:
            apply(d, f"episode {s['id']} {s['episodes']}")
            for sp in d["specials"]:
                if sp["after"] == s["id"]:
                    apply(d, f"special {sp['id']}")
            self.assertEqual(check(d), [], s["id"])
        self.assertTrue(all(s["status"] == "done" for s in d["seasons"]))
        self.assertTrue(all(sp["status"] == "done" for sp in d["specials"]))


    def finished(self, *ids):
        d = fresh()
        for sid in ids:
            apply(d, f"episode {sid} {season(d, sid)['episodes']}")
        return d

    def test_rank_inserts_and_moves(self):
        d = self.finished("denziman", "sunvulcan", "goggle-v")
        apply(d, "rank denziman 1")
        apply(d, "rank sunvulcan 1")
        apply(d, "rank goggle-v 9")  # past the end goes last
        self.assertEqual(d["rankings"], ["sunvulcan", "denziman", "goggle-v"])
        apply(d, "rank goggle-v 1")  # moving keeps one entry
        self.assertEqual(d["rankings"], ["goggle-v", "sunvulcan", "denziman"])
        apply(d, "unrank sunvulcan")
        self.assertEqual(d["rankings"], ["goggle-v", "denziman"])
        self.assertEqual(check(d), [])

    def test_specials_rank_separately_and_notes(self):
        d = self.finished("denziman")
        mv = "denshi-sentai-denziman-the-movie"
        apply(d, f"special {mv}")
        apply(d, f"rank {mv} 1")
        apply(d, "rank denziman 1")
        self.assertEqual(d["rankings"], ["denziman"])
        self.assertEqual(d["special_rankings"], [mv])
        apply(d, "note denziman Better than I expected")
        self.assertEqual(season(d, "denziman")["note"], "Better than I expected")
        apply(d, f"note {mv} Short and loud")
        self.assertEqual(special(d, mv)["note"], "Short and loud")
        apply(d, "note denziman")
        self.assertIsNone(season(d, "denziman")["note"])
        self.assertEqual(check(d), [])
        self.assertEqual(json.loads(dump(d)), d)

    def test_rank_errors(self):
        d = self.finished("denziman")
        apply(d, "episode sunvulcan 3")
        for cmd in ["rank sunvulcan 1", "rank nope 1", "rank denziman 0", "rank denziman x",
                    "rank denziman", "unrank denziman", "unrank",
                    "rank denshi-sentai-denziman-the-movie 1", "note", "note nope hi"]:
            with self.subTest(cmd=cmd):
                with self.assertRaises(LogError):
                    apply(copy.deepcopy(d), cmd)

if __name__ == "__main__":
    unittest.main(verbosity=1)
