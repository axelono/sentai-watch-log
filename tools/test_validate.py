#!/usr/bin/env python3
"""Regression tests for tools/validate.py. Run: python3 tools/test_validate.py"""
import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate import check, ROOT  # noqa: E402

SAMPLE = json.loads((ROOT / "data" / "sample.json").read_text(encoding="utf-8"))
REAL = json.loads((ROOT / "data" / "sentai.json").read_text(encoding="utf-8"))


def broken(change, base=SAMPLE):
    d = copy.deepcopy(base)
    change(d)
    return check(d)


def season(d, sid):
    return next(s for s in d["seasons"] if s["id"] == sid)


class ShippedFiles(unittest.TestCase):
    def test_real_log_passes(self):
        self.assertEqual(check(REAL), [])

    def test_sample_passes(self):
        self.assertEqual(check(SAMPLE), [])


class ContainerShapes(unittest.TestCase):
    """A wrong container type must fail, never crash or pass (PR #9 review)."""

    def test_top_level_not_object(self):
        self.assertTrue(check([]))

    def test_specials_object_instead_of_array(self):
        errs = broken(lambda d: d.__setitem__("specials", {}))
        self.assertTrue(any("'specials' must be an array" in e for e in errs), errs)

    def test_seasons_not_array(self):
        self.assertTrue(broken(lambda d: d.__setitem__("seasons", "x")))

    def test_current_not_object(self):
        self.assertTrue(broken(lambda d: d.__setitem__("current", "kakuranger")))

    def test_rankings_not_array(self):
        self.assertTrue(broken(lambda d: d.__setitem__("rankings", {"a": 1})))

    def test_special_entry_not_object(self):
        errs = broken(lambda d: d["specials"].append("oops"))
        self.assertTrue(any("must be an object" in e for e in errs), errs)

    def test_season_entry_not_object(self):
        self.assertTrue(broken(lambda d: d["seasons"].__setitem__(0, 5)))

    def test_ranking_entry_not_string(self):
        self.assertTrue(broken(lambda d: d["rankings"].append(3)))


class FieldTypes(unittest.TestCase):
    """Documented field types are enforced; missing differs from allowed null (PR #9 review)."""

    def test_year_string(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("year", "unknown")))

    def test_title_null(self):
        errs = broken(lambda d: season(d, "denziman").__setitem__("title", None))
        self.assertTrue(any("'title' cannot be null" in e for e in errs), errs)

    def test_title_missing(self):
        errs = broken(lambda d: season(d, "denziman").pop("title"))
        self.assertTrue(any("missing required field 'title'" in e for e in errs), errs)

    def test_note_number(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("note", 7)))

    def test_note_blank(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("note", "  ")))

    def test_note_null_allowed(self):
        self.assertEqual(broken(lambda d: season(d, "denziman").__setitem__("note", None)), [])

    def test_special_rankings_must_be_done_specials(self):
        self.assertTrue(broken(lambda d: d["special_rankings"].append("denshi-sentai-denziman-the-movie")))
        self.assertTrue(broken(lambda d: d["special_rankings"].append("denziman")))

    def test_episodes_null_allowed_when_not_done(self):
        self.assertEqual(broken(lambda d: season(d, "kiramager").__setitem__("episodes", None)), [])

    def test_watched_float(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("watched", 50.0)))

    def test_short_empty(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("short", " ")))

    def test_special_year_string(self):
        self.assertTrue(broken(lambda d: d["specials"][0].__setitem__("year", "1991")))

    def test_special_after_episode_null(self):
        self.assertTrue(broken(lambda d: d["specials"][0].__setitem__("after_episode", None)))


class Rules(unittest.TestCase):
    def test_watched_above_episodes(self):
        self.assertTrue(broken(lambda d: season(d, "denziman").__setitem__("watched", 99)))

    def test_two_watching(self):
        def change(d):
            s = season(d, "kiramager")
            s.update(status="watching", watched=3)
        self.assertTrue(broken(change))

    def test_ranking_not_done(self):
        self.assertTrue(broken(lambda d: d["rankings"].append("kiramager")))

    def test_special_after_unknown_season(self):
        self.assertTrue(broken(lambda d: d["specials"][0].__setitem__("after", "nope")))

    def test_finished_watch_through_allows_done_current(self):
        def change(d):
            for s in d["seasons"]:
                s.update(status="done", watched=s["episodes"] or 1, episodes=s["episodes"] or 1)
            for sp in d["specials"]:
                sp["status"] = "done"
            d["current"]["id"] = d["seasons"][-1]["id"]
        self.assertEqual(broken(change), [])

    def test_done_current_rejected_while_items_remain(self):
        self.assertTrue(broken(lambda d: d["current"].__setitem__("id", "zyuranger")))

    def test_current_unknown(self):
        self.assertTrue(broken(lambda d: d["current"].__setitem__("id", "nope")))


if __name__ == "__main__":
    unittest.main(verbosity=1)
