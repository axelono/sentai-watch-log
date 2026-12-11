#!/usr/bin/env python3
"""Undo the last logged change to data/sentai.json (the "log: undo" issue).

It only undoes a change the watch-log bot made from a "log: ..." issue, and only when that
change is still the newest change to the data file. So it never throws away a hand edit, a
merged pull request, or anything logged after it. Running it twice in a row does not undo
two logs: the newest change is then the undo itself, and it refuses.

  python3 tools/undo.py            restore the file and print what was undone
  python3 tools/undo.py --dry-run  only print what would be undone

Exit codes: 0 done, 2 nothing safe to undo.
"""
import argparse
import subprocess
import sys
from pathlib import Path

BOT = "watch-log bot"
DATA = "data/sentai.json"


class UndoError(Exception):
    pass


def git(repo, *args):
    return subprocess.run(["git", "-C", str(repo), *args], check=True,
                          capture_output=True, text=True).stdout


def last_change(repo):
    """Return (sha, author, subject) of the newest commit that touched the data file."""
    out = git(repo, "log", "-1", "--format=%H%x00%an%x00%s", "--", DATA).strip()
    if not out:
        raise UndoError("the data file has no history")
    return tuple(out.split("\x00", 2))


def undo(repo, dry_run=False):
    sha, author, subject = last_change(repo)
    if author != BOT or not subject.lower().startswith("log:"):
        raise UndoError(f"the newest change to the log was not made by the log button: “{subject}”")
    if subject.lower().startswith("log: undo"):
        raise UndoError("the newest change is already an undo; log the right value instead")
    try:
        before = git(repo, "show", f"{sha}^:{DATA}")
    except subprocess.CalledProcessError:
        raise UndoError("that change created the data file; there is nothing before it")
    if not dry_run:
        (Path(repo) / DATA).write_text(before, encoding="utf-8")
    return f"Undid “{subject}”"


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--repo", default=str(Path(__file__).resolve().parent.parent))
    a = ap.parse_args(argv)
    try:
        print(undo(a.repo, a.dry_run))
    except UndoError as e:
        print(f"ERROR: {e}")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
