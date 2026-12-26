#!/usr/bin/env python3
"""Run `claude -p` and survive the Claude usage limit (2026-12-27).

When the limit is hit, the reset time goes to Telegram, this waits until the reset and continues the SAME session, so finished
work (and paid HeyGen renders) are kept. If the reset is too far away for this job, it exits 75 and writes the reset time
(epoch seconds) to $CLAUDE_WAIT_FILE; the nightly workflow then starts the work again after the reset.
Usage: claude_run.py --label "the 7 AM reel" --log logs/x.md --max-turns 200 < prompt     Env: JOB_DEADLINE (epoch seconds)
Exit: 0 done, 75 wait for the reset, 1 Claude failed.
"""
import argparse, datetime, json, os, re, subprocess, sys, time
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tg import say, ist

DEFER = 75
NEED_AFTER_RESET = 35 * 60    # enough time left in the job to finish after the wait
LIMIT = re.compile(r"(hit your .{0,30}limit|usage limit reached)", re.I)


def parse_reset(text, now=None):
    """'resets 7:50pm (Asia/Kolkata)' / 'resets Dec 30, 5am (UTC)' / '...limit reached|1798308600' -> epoch, or None."""
    now = now or time.time()
    m = re.search(r"limit reached\|(\d{10})", text)
    if m:
        return int(m.group(1))
    m = re.search(r"resets\s+(?:([A-Z][a-z]{2})[a-z]*\s+(\d{1,2}),?\s+(?:at\s+)?)?(\d{1,2})(?::(\d{2}))?\s*([ap]m)\s*(?:\(([^)]+)\))?", text)
    if not m:
        return None
    mon, day, h, mi, ap, zone = m.groups()
    try:
        tz = ZoneInfo(zone or "Asia/Kolkata")
    except Exception:
        tz = ZoneInfo("Asia/Kolkata")
    cur = datetime.datetime.fromtimestamp(now, tz)
    t = cur.replace(hour=int(h) % 12 + (12 if ap == "pm" else 0), minute=int(mi or 0), second=0, microsecond=0)
    if mon:
        t = t.replace(month=datetime.datetime.strptime(mon, "%b").month, day=int(day))
        if t < cur - datetime.timedelta(days=2):
            t = t.replace(year=t.year + 1)
    elif t <= cur:
        t += datetime.timedelta(days=1)
    return int(t.timestamp())


def once(prompt, turns, resume):
    cmd = ["claude", "-p", "--dangerously-skip-permissions", "--max-turns", str(turns), "--output-format", "stream-json", "--verbose"]
    if resume:
        cmd += ["--resume", resume]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    p.stdin.write(prompt); p.stdin.close()
    out = {"sid": resume, "text": "", "error": True, "reset": None, "limited": False, "worked": False}
    raw = []
    for line in p.stdout:
        try:
            d = json.loads(line)
        except ValueError:
            raw.append(line.strip()[:300]); continue
        if not isinstance(d, dict):
            continue
        kind = d.get("type")
        out["sid"] = d.get("session_id") or out["sid"]
        if kind == "rate_limit_event":
            info = d.get("rate_limit_info") or {}
            out["reset"] = info.get("resetsAt") if info.get("status") == "rejected" else None
        elif kind == "user":
            out["worked"] = True      # a tool result came back: there is progress worth resuming
        elif kind == "result":
            out["text"] = str(d.get("result") or ""); out["error"] = bool(d.get("is_error")) or d.get("subtype") != "success"
    code = p.wait()
    out["error"] = out["error"] or code != 0
    if not out["text"]:
        out["text"] = "\n".join(raw[-10:])
    out["limited"] = out["error"] and bool(out["reset"] or LIMIT.search(out["text"]))
    return out


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--label", required=True); a.add_argument("--log", required=True); a.add_argument("--max-turns", type=int, default=200)
    a = a.parse_args()
    prompt = original = sys.stdin.read()
    deadline = int(os.environ.get("JOB_DEADLINE") or time.time() + 5 * 3600)
    resume, told = None, False
    while True:
        r = once(prompt, a.max_turns, resume)
        print(r["text"], flush=True)
        with open(a.log, "a") as f:
            f.write(r["text"] + "\n")
        if not r["limited"]:
            if told and not r["error"]:
                say(f"Claude is back. {a.label}: work finished after the wait.")
            return 1 if r["error"] else 0
        reset = r["reset"] or parse_reset(r["text"]) or int(time.time()) + 3600
        reset = max(int(reset), int(time.time()) + 60)
        fits = reset + 120 + NEED_AFTER_RESET < deadline
        say(f"⏳ Claude limit reached while working on {a.label}.\nIt resets at {ist(reset)}.\n"
            + ("I will continue by myself right after that." if fits else "I will start this reel again after the reset.")
            + " If the post time has passed by then, the reel posts about 30 minutes after it is ready.")
        if not fits:
            wf = os.environ.get("CLAUDE_WAIT_FILE")
            if wf:
                with open(wf, "w") as f:
                    f.write(str(reset + 120))
            return DEFER
        told = True
        time.sleep(reset + 120 - time.time())
        if r["worked"] and r["sid"]:
            resume, prompt = r["sid"], "The usage limit has reset. Continue exactly where you stopped and finish the whole task. Do not redo finished or paid steps."
        else:
            resume, prompt = None, original


if __name__ == "__main__":
    sys.exit(main())
