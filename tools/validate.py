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
MISSING = object()


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def is_text(v):
    return isinstance(v, str) and v.strip() != ""


# Field specs: (name, required, nullable, type check, type description)
SEASON_FIELDS = [
    ("id", True, False, lambda v: isinstance(v, str) and bool(SLUG.match(v)), "a lowercase slug"),
    ("title", True, False, is_text, "a non-empty string"),
    ("short", False, False, is_text, "a non-empty string"),
    ("year", True, False, is_int, "an integer"),
    ("era", True, False, lambda v: v in ERAS, f"one of {sorted(ERAS)}"),
    ("episodes", True, True, lambda v: is_int(v) and v > 0, "a positive integer or null"),
    ("watched", True, False, lambda v: is_int(v) and v >= 0, "an integer >= 0"),
    ("status", True, False, lambda v: v in STATUSES, f"one of {sorted(STATUSES)}"),
    ("note", True, True, is_text, "a non-empty string or null"),
    ("enamel_episode", False, True, lambda v: is_int(v) and v >= 1, "a positive integer or null"),
]
SPECIAL_FIELDS = [
    ("id", True, False, lambda v: isinstance(v, str) and bool(SLUG.match(v)), "a lowercase slug"),
    ("title", True, False, is_text, "a non-empty string"),
    ("year", True, False, is_int, "an integer"),
    ("type", True, False, lambda v: v in SPECIAL_TYPES, f"one of {sorted(SPECIAL_TYPES)}"),
    ("after", True, False, is_text, "a season id"),
    ("after_episode", False, False, lambda v: is_int(v) and v >= 1, "a positive integer"),
    ("status", True, False, lambda v: v in STATUSES, f"one of {sorted(STATUSES)}"),
    ("note", False, True, is_text, "a non-empty string or null"),
]


def check_fields(obj, spec, where, err):
    """Report missing/null/mistyped fields. Returns True if all present fields are valid."""
    ok = True
    for name, required, nullable, check, desc in spec:
        v = obj.get(name, MISSING)
        if v is MISSING:
            if required:
                err(f"{where}: missing required field '{name}'")
                ok = False
            continue
        if v is None:
            if not nullable:
                err(f"{where}: '{name}' cannot be null (must be {desc})")
                ok = False
            continue
        if not check(v):
            err(f"{where}: '{name}' must be {desc} (got {v!r})")
            ok = False
    return ok


def check(data):
    errors = []
    err = errors.append

    # Container shapes first: nothing below may iterate a non-list or read a non-object.
    if not isinstance(data, dict):
        return ["top level must be a JSON object"]
    shapes = {"current": dict, "seasons": list, "specials": list, "rankings": list, "special_rankings": list}
    for key, kind in shapes.items():
        if key not in data:
            err(f"missing top-level field '{key}'")
        elif not isinstance(data[key], kind):
            err(f"'{key}' must be {'an object' if kind is dict else 'an array'} (got {type(data[key]).__name__})")
    if errors:
        return errors
    for key in ("seasons", "specials"):
        for n, item in enumerate(data[key]):
            if not isinstance(item, dict):
                err(f"{key}[{n}] must be an object (got {type(item).__name__})")
    for key in ("rankings", "special_rankings"):
        for n, rid in enumerate(data[key]):
            if not isinstance(rid, str):
                err(f"{key}[{n}] must be an id string (got {type(rid).__name__})")
    if errors:
        return errors

    seasons, specials = data["seasons"], data["specials"]
    ids = {}

    # Seasons
    if len(seasons) != 41:
        err(f"expected 41 seasons, found {len(seasons)}")
    last_year = 0
    for n, s in enumerate(seasons):
        sid = s.get("id")
        where = f"season '{sid}'" if isinstance(sid, str) else f"seasons[{n}]"
        valid = check_fields(s, SEASON_FIELDS, where, err)
        if isinstance(sid, str):
            if sid in ids:
                err(f"{where}: duplicate id")
            ids[sid] = s
        if not valid:
            continue  # cross-field rules need well-typed fields
        if s["year"] < last_year:
            err(f"{where}: seasons must be in broadcast order")
        last_year = s["year"]
        eps, watched, status = s["episodes"], s["watched"], s["status"]
        if eps is not None and watched > eps:
            err(f"{where}: watched ({watched}) is above episodes ({eps})")
        if status in ("planned", "next") and watched != 0:
            err(f"{where}: status '{status}' requires watched = 0")
        if status == "watching":
            if watched == 0:
                err(f"{where}: status 'watching' requires watched > 0")
            if eps is not None and watched >= eps:
                err(f"{where}: status 'watching' requires watched < episodes")
        if status == "done":
            if eps is None:
                err(f"{where}: status 'done' requires episodes to be filled in")
            elif watched != eps:
                err(f"{where}: status 'done' requires watched = episodes")
        ee = s.get("enamel_episode")
        if is_int(ee) and eps is not None and ee > eps:
            err(f"{where}: enamel_episode ({ee}) is above episodes ({eps})")

    if sum(s.get("status") == "watching" for s in seasons) > 1:
        err("more than one season is 'watching'")

    # Specials
    seen_special = set()
    for n, sp in enumerate(specials):
        sid = sp.get("id")
        where = f"special '{sid}'" if isinstance(sid, str) else f"specials[{n}]"
        valid = check_fields(sp, SPECIAL_FIELDS, where, err)
        if isinstance(sid, str):
            if sid in ids or sid in seen_special:
                err(f"{where}: duplicate id")
            seen_special.add(sid)
        if not valid:
            continue
        after = sp["after"]
        if after not in ids:
            err(f"{where}: 'after' must be a season id (got {after!r})")
            continue
        ae, eps = sp.get("after_episode"), ids[after].get("episodes")
        if is_int(ae) and is_int(eps) and ae > eps:
            err(f"{where}: after_episode ({ae}) is above {after}'s episodes ({eps})")
    if sum(sp.get("status") == "watching" for sp in specials) > 1:
        err("more than one special is 'watching'")

    # Current pointer and 'next'
    all_items = {**ids, **{sp["id"]: sp for sp in specials if isinstance(sp.get("id"), str)}}
    cur = data["current"].get("id")
    if not isinstance(cur, str) or cur not in all_items:
        err(f"current.id {cur!r} does not name a season or special")
    elif all_items[cur].get("status") not in ("next", "watching"):
        everything_done = all(x.get("status") == "done" for x in all_items.values())
        if not everything_done:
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
    special_ids = {sp.get("id"): sp for sp in specials if isinstance(sp, dict)}
    for rid in data["special_rankings"]:
        if rid not in special_ids:
            err(f"special_rankings: unknown special id {rid!r}")
        elif special_ids[rid].get("status") != "done":
            err(f"special_rankings: '{rid}' is ranked but not done")
    if len(set(data["special_rankings"])) != len(data["special_rankings"]):
        err("special_rankings: duplicate special")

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
