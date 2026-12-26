#!/usr/bin/env python3
"""The nightly autopilot (2026-12-27, the user: 2 reels a day, no Telegram pick, start at 1 AM).

  auto.py nightly                                   write scripts, pick Claude's recommendation, start the build, per slot
  auto.py mark --day D --slot S --status X [--wait EPOCH]     save a slot's state on main

State: state/auto/<day>.<slot>.json {"status": pending|building|failed, "wait_until": epoch, "tries": n}. The workflow runs many
times a day; every run only does what is still missing, so a skipped GitHub cron or a Claude limit never loses a reel.
"""
import argparse, datetime, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tg import say, ist

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLOTS = {"am": ("7 AM news", "state/scheduled.json", ""), "pm": ("7 PM story", "state/scheduled_pm.json", ".pm")}
MAX_TRIES = 3


def path(day, slot):
    return os.path.join(ROOT, "state", "auto", f"{day}.{slot}.json")


def load(p, default):
    try:
        with open(p) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def git(*a, check=True):
    return subprocess.run(["git", "-C", ROOT, *a], check=check, capture_output=True, text=True)


def push(msg):
    git("config", "user.name", "rivaanverse-autopilot"); git("config", "user.email", "actions@users.noreply.github.com")
    git("add", "state/"); git("commit", "-m", msg, check=False)
    for i in range(6):
        if git("pull", "--rebase", "--autostash", "-q", check=False).returncode == 0 and git("push", "-q", check=False).returncode == 0:
            return True
        time.sleep(5)
    print("WARNING: could not push:", msg, flush=True)
    return False


def mark(day, slot, status, wait=0, tries=None):
    s = load(path(day, slot), {"tries": 0})
    s.update(status=status, wait_until=int(wait or 0))
    if tries is not None:
        s["tries"] = tries
    os.makedirs(os.path.dirname(path(day, slot)), exist_ok=True)
    with open(path(day, slot), "w") as f:
        json.dump(s, f)
    return push(f"auto: {day} {slot} {status}")


def choose(day, slot):
    """Claude's own pick; the runner-up or another option when the pick's link did not open. -> (n, title, why) or None"""
    base = os.path.join(ROOT, "state", "candidates", day + SLOTS[slot][2])
    opts = {int(o["n"]): o for o in load(base + ".json", [])}
    pick = load(base + ".pick.json", {})
    if not opts:
        return None
    avoid = {int(a.get("n", 0)) for a in pick.get("avoid") or []}
    order = [int(pick.get("n") or 0), int(pick.get("runner_up") or 0)] + [n for n in opts if n not in avoid] + list(opts)
    order = [n for n in order if n in opts]
    ok = [n for n in order if (opts[n].get("automation") or {}).get("link_checked") is not False] or order
    n = ok[0]
    return n, opts[n].get("title", ""), (pick.get("why", "") if n == int(pick.get("n") or 0) else "The first pick had a link that did not open.")


def nightly():
    now = datetime.datetime.now()          # TZ=Asia/Kolkata in the workflow
    if now.hour >= 23:                     # started early on purpose (GitHub is often 30-60 min late): wait for 1 AM
        day = (now + datetime.timedelta(days=1)).date().isoformat()
        start = (now + datetime.timedelta(days=1)).replace(hour=1, minute=0, second=0, microsecond=0)
    elif now.hour >= 18:
        print("too late in the day to start a reel"); return 0
    else:
        day, start = now.date().isoformat(), now.replace(hour=1, minute=0, second=0, microsecond=0)
    if start > now:
        print(f"waiting for 1 AM ({day})", flush=True); time.sleep((start - now).total_seconds())
        git("pull", "--rebase", "--autostash", "-q", check=False)
    bad = 0
    for slot, (label, sched, suf) in SLOTS.items():
        s, st = load(os.path.join(ROOT, sched), {}), load(path(day, slot), {"status": "pending", "tries": 0})
        if s.get("date") == day:
            print(slot, "already", s.get("status")); continue
        if st.get("status") != "pending":
            print(slot, "is", st["status"]); continue
        if st.get("wait_until", 0) > time.time():
            print(slot, "waits for Claude until", ist(st["wait_until"])); continue
        tries = st.get("tries", 0) + 1
        opts = os.path.join(ROOT, "state", "candidates", day + suf + ".json")
        if not load(opts, []):
            if os.path.exists(opts):
                os.remove(opts)
            wf = os.path.join(os.environ.get("RUNNER_TEMP", "/tmp"), "claude_wait")
            if os.path.exists(wf):
                os.remove(wf)
            code = subprocess.run(["bash", os.path.join(ROOT, "pipeline", "run_scripts.sh")],
                                  env={**os.environ, "AUTO": "1", "REEL_SLOT": slot, "REEL_DAY": day, "CLAUDE_WAIT_FILE": wf}).returncode
            if code == 75:
                until = int(open(wf).read()) if os.path.exists(wf) else time.time() + 3600
                for x in SLOTS:            # the limit counts for the other slot too
                    if load(path(day, x), {"status": "pending"}).get("status") == "pending":
                        mark(day, x, "pending", wait=until)
                break
            if code or not load(opts, []):
                last = tries >= MAX_TRIES
                say(f"❌ The scripts for the {label} reel ({day}) failed (try {tries} of {MAX_TRIES}). "
                    + ("I gave up: no reel for this slot today." if last else "I will try again in about an hour.")
                    + f"\n{os.environ.get('RUN_URL', '')}")
                mark(day, slot, "failed" if last else "pending", tries=tries); bad = 1
                continue
            push(f"scripts: {day} {slot}")
        n, title, why = choose(day, slot)
        if tries > MAX_TRIES:
            say(f"❌ The {label} reel ({day}) could not be built after {MAX_TRIES} tries. Nothing will be posted for it.")
            mark(day, slot, "failed"); continue
        # Saved BEFORE the build starts: two builds of one reel would be worse than a missed one.
        if not mark(day, slot, "building", tries=tries):
            say(f"❌ Could not save the state for the {label} reel ({day}); not starting it. I will try again in about an hour."); bad = 1; continue
        r = subprocess.run(["gh", "workflow", "run", "2-build.yml", "--ref", "main", "-f", f"date={day}", "-f", f"choice={n}", "-f", f"slot={slot}"],
                           cwd=ROOT, capture_output=True, text=True)
        if r.returncode:
            print(r.stderr[:300]); mark(day, slot, "pending"); bad = 1
            say(f"❌ Could not start the build of the {label} reel ({day}). I will try again in about an hour."); continue
        say(f"🤖 {label} reel for {day}\nPicked by itself: {title}\n{why}\nThe build is starting now. You get the preview with a Cancel button when it is ready.")
    return bad


if __name__ == "__main__":
    p = argparse.ArgumentParser(); sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("nightly")
    m = sub.add_parser("mark")
    m.add_argument("--day", required=True); m.add_argument("--slot", required=True); m.add_argument("--status", required=True); m.add_argument("--wait", type=int, default=0)
    a = p.parse_args()
    if a.cmd == "nightly":
        sys.exit(nightly())
    if a.slot in SLOTS:                    # mid is only built by hand now
        mark(a.day, a.slot, a.status, a.wait)
