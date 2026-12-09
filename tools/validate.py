#!/usr/bin/env python3
"""Check the watch-log data files against the rules in docs/DATA.md.

Usage: python3 tools/validate.py [file ...]
With no arguments it checks data/sentai.json and data/sample.json.
Exits with status 1 if any rule is broken.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATUSES = {"planned", "next", "watching", "done"}
ERAS = {"Showa", "Heisei", "Reiwa"}
SPECIAL_TYPES = {"movie", "vs", "vcinema", "special"}
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def check(data):
    errors = []
    err = errors.append

    for key in ("current", "seasons", "specials", "rankings"):
        if key not in data:
            err(f"missing top-level field '{key}'")
    if errors:
        return errors

    seasons, specials = data["seasons"], data["specials"]
    ids = {}

    # Seasons
    if len(seasons) != 41:
        err(f"expected 41 seasons, found {len(seasons)}")
    last_year = 0
    for s in seasons:
        sid = s.get("id", "?")
        where = f"season '{sid}'"
        for f in ("id", "title", "year", "era", "watched", "status"):
            if f not in s:
                err(f"{where}: missing '{f}'")
        if not SLUG.match(str(sid)):
            err(f"{where}: id must be a lowercase slug")
        if sid in ids:
            err(f"{where}: duplicate id")
        ids[sid] = s
        if s.get("era") not in ERAS:
            err(f"{where}: era must be one of {sorted(ERAS)}")
        if is_int(s.get("year")):
            if s["year"] < last_year:
                err(f"{where}: seasons must be in broadcast order")
            last_year = s["year"]
        eps, watched, status = s.get("episodes"), s.get("watched"), s.get("status")
        if status not in STATUSES:
            err(f"{where}: status must be one of {sorted(STATUSES)}")
        if eps is not None and (not is_int(eps) or eps <= 0):
            err(f"{where}: episodes must be a positive integer or null")
        if not is_int(watched) or watched < 0:
            err(f"{where}: watched must be an integer >= 0")
            continue
        if is_int(eps) and watched > eps:
            err(f"{where}: watched ({watched}) is above episodes ({eps})")
        if status in ("planned", "next") and watched != 0:
            err(f"{where}: status '{status}' requires watched = 0")
        if status == "watching":
            if watched == 0:
                err(f"{where}: status 'watching' requires watched > 0")
            if is_int(eps) and watched >= eps:
                err(f"{where}: status 'watching' requires watched < episodes")
        if status == "done":
            if eps is None:
                err(f"{where}: status 'done' requires episodes to be filled in")
            elif watched != eps:
                err(f"{where}: status 'done' requires watched = episodes")
        if "short" in s and (not isinstance(s["short"], str) or not s["short"].strip()):
            err(f"{where}: short must be a non-empty string")
        ee = s.get("enamel_episode")
        if ee is not None and (not is_int(ee) or ee < 1 or (is_int(eps) and ee > eps)):
            err(f"{where}: enamel_episode must be an episode number within the season")
        r = s.get("rating")
        if r is not None and not isinstance(r, (int, float)):
            err(f"{where}: rating must be a number or null")

    if sum(s.get("status") == "watching" for s in seasons) > 1:
        err("more than one season is 'watching'")

    # Specials
    seen_special = set()
    for sp in specials:
        sid = sp.get("id", "?")
        where = f"special '{sid}'"
        for f in ("id", "title", "year", "type", "after", "status"):
            if f not in sp:
                err(f"{where}: missing '{f}'")
        if not SLUG.match(str(sid)):
            err(f"{where}: id must be a lowercase slug")
        if sid in ids or sid in seen_special:
            err(f"{where}: duplicate id")
        seen_special.add(sid)
        if sp.get("type") not in SPECIAL_TYPES:
            err(f"{where}: type must be one of {sorted(SPECIAL_TYPES)}")
        if sp.get("status") not in STATUSES:
            err(f"{where}: status must be one of {sorted(STATUSES)}")
        after = sp.get("after")
        if after not in ids:
            err(f"{where}: 'after' must be a season id (got {after!r})")
        ae = sp.get("after_episode")
        if ae is not None:
            eps = ids.get(after, {}).get("episodes")
            if not is_int(ae) or ae < 1 or (is_int(eps) and ae > eps):
                err(f"{where}: after_episode must be an episode number within '{after}'")
    if sum(sp.get("status") == "watching" for sp in specials) > 1:
        err("more than one special is 'watching'")

    # Current pointer and 'next'
    all_items = {**ids, **{sp["id"]: sp for sp in specials if "id" in sp}}
    cur = data["current"].get("id") if isinstance(data["current"], dict) else None
    if cur not in all_items:
        err(f"current.id {cur!r} does not name a season or special")
    elif all_items[cur].get("status") not in ("next", "watching"):
        err(f"current item '{cur}' must have status 'next' or 'watching'")
    nexts = [i for i, x in all_items.items() if x.get("status") == "next"]
    if len(nexts) > 1:
        err(f"more than one item is 'next': {nexts}")
    if nexts and nexts[0] != cur:
        err(f"'{nexts[0]}' is 'next' but is not current.id")

    # Rankings
    for rid in data["rankings"]:
        if rid not in ids:
            err(f"rankings: unknown season id {rid!r}")
        elif ids[rid].get("status") != "done":
            err(f"rankings: '{rid}' is ranked but not done")
    if len(set(data["rankings"])) != len(data["rankings"]):
        err("rankings: duplicate season")

    return errors


def main(argv):
    files = argv or ["data/sentai.json", "data/sample.json"]
    failed = False
    for name in files:
        path = Path(name) if Path(name).is_absolute() else ROOT / name
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            print(f"FAIL {name}: cannot read JSON ({e})")
            failed = True
            continue
        errors = check(data)
        if errors:
            failed = True
            print(f"FAIL {name}")
            for e in errors:
                print(f"  - {e}")
        else:
            print(f"OK   {name}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
