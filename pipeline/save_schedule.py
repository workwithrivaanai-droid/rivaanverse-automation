#!/usr/bin/env python3
"""Save a finished build's schedule to main, on top of whatever is there now.

2026-12-21: a build that had waited behind another one hit a merge conflict in state/history.json and state/credits.jsonl
(both builds append to the end), so its reel was built but never scheduled. Instead of a text merge, this takes the latest
main and re-adds only what this build added: its schedule file, its new history entries and its new credit lines.

Usage: save_schedule.py state/scheduled_pm.json "commit message"
"""
import json
import subprocess
import sys
import time

HISTORY, CREDITS = "state/history.json", "state/credits.jsonl"


def git(*a, check=True):
    return subprocess.run(["git", *a], check=check, capture_output=True, text=True)


def at(ref, path):
    r = git("show", f"{ref}:{path}", check=False)
    return r.stdout if r.returncode == 0 else ""


def local(path):
    try:
        return open(path, encoding="utf-8").read()
    except FileNotFoundError:
        return ""


def main(sched, message):
    schedule = local(sched)
    json.loads(schedule)
    old_lines = at("HEAD", CREDITS).splitlines()
    new_lines = local(CREDITS).splitlines()[len(old_lines):]   # append-only log; identical lines can be legitimate
    try:
        old = json.loads(at("HEAD", HISTORY) or "[]")
        new_entries = [e for e in json.loads(local(HISTORY) or "[]") if e not in old]
    except ValueError as e:   # a broken history file must not stop the reel from being scheduled
        print(f"::warning::history.json is not valid JSON, entry not saved: {e}")
        new_entries = []

    for i in range(1, 7):
        git("fetch", "-q", "origin", "main")
        git("reset", "-q", "origin/main")   # keeps the working files, moves the branch to the latest main
        git("checkout", "-q", "origin/main", "--", "state")
        open(sched, "w", encoding="utf-8").write(schedule)
        if new_lines:
            base = local(CREDITS)
            if base and not base.endswith("\n"):
                base += "\n"
            open(CREDITS, "w", encoding="utf-8").write(base + "\n".join(new_lines) + "\n")
        if new_entries:
            hist = json.loads(local(HISTORY) or "[]")
            hist += [e for e in new_entries if e not in hist]
            open(HISTORY, "w", encoding="utf-8").write(json.dumps(hist, ensure_ascii=False, indent=1) + "\n")
        git("add", *[p for p in (sched, HISTORY, CREDITS) if local(p)])
        if git("diff", "--cached", "--quiet", check=False).returncode == 0:
            print("already saved on main")
            return 0
        git("commit", "-q", "-m", message)
        r = git("push", "-q", "origin", "HEAD:main", check=False)
        if r.returncode == 0:
            print(f"schedule saved: {sched} (try {i})")
            return 0
        print(f"push try {i} failed: {r.stderr.strip()[-200:]}")
        time.sleep(2 * i)
    print("::error::could not save the schedule")
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
