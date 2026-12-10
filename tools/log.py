#!/usr/bin/env python3
"""Log watch progress in data/sentai.json.

Commands (also accepted as an issue title starting with "log:"):
  episode <season-id> <n>   set that season's watched count to n (idempotent)
  special <special-id>      mark a special as watched (idempotent)
  unspecial <special-id>    undo a special
  rank <id> <pos>           put a finished season or special at that place in its ranking
                            (1 = best; seasons and specials are ranked separately);
                            moves it if it is already ranked
  unrank <id>               take a season or special out of its ranking
  note <id> <text>          set the one-line note shown beside a season or special
  note <id>                 clear that note
Options:
  --file PATH               data file to edit (default data/sentai.json)
  --dry-run                 print the result instead of writing it

Only `watched` counts and special `done` flags are stored decisions. Every status and the
current pointer are derived from them by walking the watch order, so the file always ends up
consistent with docs/DATA.md and passes tools/validate.py.
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate import ROOT, check  # noqa: E402


class LogError(Exception):
    pass


def watch_order(data):
    """Yield the watch-order steps: ('ep', season, k) and ('sp', special)."""
    by_season = {}
    for sp in data["specials"]:
        by_season.setdefault(sp["after"], []).append(sp)
    for s in data["seasons"]:
        eps = s.get("episodes")
        if not isinstance(eps, int):
            raise LogError(f"season '{s['id']}' has no episode count; fill it in before logging")
        attached = by_season.get(s["id"], [])
        mid = sorted((x for x in attached if x.get("after_episode")), key=lambda x: x["after_episode"])
        end = [x for x in attached if not x.get("after_episode")]
        for k in range(1, eps + 1):
            yield ("ep", s, k)
            for sp in mid:
                if sp["after_episode"] == k:
                    yield ("sp", sp)
        for sp in end:
            yield ("sp", sp)


def normalize(data):
    """Derive every status and current.id from watched counts and done specials."""
    first_open = None
    for step in watch_order(data):
        done = step[1]["watched"] >= step[2] if step[0] == "ep" else step[1]["status"] == "done"
        if not done:
            first_open = step
            break

    for s in data["seasons"]:
        if s["watched"] >= s["episodes"]:
            s["status"] = "done"
        elif s["watched"] > 0:
            s["status"] = "watching"
        else:
            s["status"] = "planned"
    for sp in data["specials"]:
        if sp["status"] != "done":
            sp["status"] = "planned"

    if first_open is None:
        # Everything watched: keep the pointer on the last season, which is done.
        data["current"] = {"id": data["seasons"][-1]["id"]}
        return
    item = first_open[1]
    data["current"] = {"id": item["id"]}
    if first_open[0] == "ep":
        if item["watched"] == 0:
            item["status"] = "next"
    else:
        item["status"] = "next"


def apply(data, command):
    words = command.split()
    if not words:
        raise LogError("empty command")
    verb, args = words[0].lower(), words[1:]
    seasons = {s["id"]: s for s in data["seasons"]}
    specials = {sp["id"]: sp for sp in data["specials"]}

    if verb == "episode":
        if len(args) != 2 or not re.fullmatch(r"\d+", args[1]):
            raise LogError("usage: episode <season-id> <n>")
        sid, n = args[0].lower(), int(args[1])
        if sid not in seasons:
            raise LogError(f"unknown season '{sid}'")
        s = seasons[sid]
        if not isinstance(s.get("episodes"), int):
            raise LogError(f"season '{sid}' has no episode count")
        if n > s["episodes"]:
            raise LogError(f"{sid} has {s['episodes']} episodes, cannot log {n}")
        s["watched"] = n
        summary = f"{s.get('short', s['title'])}: {n} / {s['episodes']} episodes"
    elif verb in ("special", "unspecial"):
        if len(args) != 1:
            raise LogError(f"usage: {verb} <special-id>")
        spid = args[0].lower()
        if spid not in specials:
            raise LogError(f"unknown special '{spid}'")
        specials[spid]["status"] = "done" if verb == "special" else "planned"
        summary = f"{specials[spid]['title']}: {'watched' if verb == 'special' else 'not watched'}"
    elif verb in ("rank", "unrank"):
        want = 2 if verb == "rank" else 1
        if len(args) != want or (verb == "rank" and not re.fullmatch(r"[1-9]\d*", args[1])):
            raise LogError("usage: rank <id> <position>" if verb == "rank" else "usage: unrank <id>")
        rid = args[0].lower()
        item = seasons.get(rid) or specials.get(rid)
        if item is None:
            raise LogError(f"unknown season or special '{rid}'")
        key, kind = ("rankings", "season") if rid in seasons else ("special_rankings", "special")
        name = item.get("short", item["title"])
        ranks = [r for r in data[key] if r != rid]
        if verb == "unrank":
            if len(ranks) == len(data[key]):
                raise LogError(f"{rid} is not ranked")
            data[key] = ranks
            return f"{name}: taken out of the {kind} ranking"
        if item["status"] != "done":
            raise LogError(f"{rid} is not finished yet; only finished items can be ranked")
        pos = min(int(args[1]), len(ranks) + 1)
        ranks.insert(pos - 1, rid)
        data[key] = ranks
        return f"{name}: {kind} ranking #{pos} of {len(ranks)}"
    elif verb == "note":
        if not args:
            raise LogError("usage: note <id> <text>")
        rid = args[0].lower()
        item = seasons.get(rid) or specials.get(rid)
        if item is None:
            raise LogError(f"unknown season or special '{rid}'")
        text = " ".join(args[1:]).strip() or None
        item["note"] = text
        name = item.get("short", item["title"])
        return f"{name}: note {'set to “' + text + '”' if text else 'cleared'}"
    else:
        raise LogError(f"unknown command '{verb}' (use episode, special, unspecial, rank, unrank or note)")

    normalize(data)
    cur = data["current"]["id"]
    now = seasons.get(cur) or specials.get(cur)
    return f"{summary}. Up next: {now.get('short', now['title'])}"


def dump(data):
    def block(v):
        return "[\n" + ",\n".join("    " + json.dumps(x, ensure_ascii=False) for x in v) + "\n  ]"
    return "{\n" + ",\n".join(
        f"  {json.dumps(k)}: " + (block(v) if k in ("seasons", "specials") else json.dumps(v, ensure_ascii=False))
        for k, v in data.items()) + "\n}\n"


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", nargs="+")
    ap.add_argument("--file", default="data/sentai.json")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    command = " ".join(a.command).strip()
    command = re.sub(r"^log:\s*", "", command, flags=re.I)
    path = Path(a.file) if Path(a.file).is_absolute() else ROOT / a.file
    data = json.loads(path.read_text(encoding="utf-8"))
    try:
        message = apply(data, command)
    except LogError as e:
        print(f"ERROR: {e}")
        return 2
    errors = check(data)
    if errors:
        print("ERROR: result breaks the data rules:\n  - " + "\n  - ".join(errors))
        return 3
    if a.dry_run:
        print(message)
        return 0
    path.write_text(dump(data), encoding="utf-8")
    print(message)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
