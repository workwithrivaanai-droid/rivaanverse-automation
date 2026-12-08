#!/usr/bin/env python3
"""HeyGen avatar render through the HeyGen MCP (billed to the account's Creator plan credits, not an API wallet).

Auth: a one-time browser sign-in produced a refresh token. Each run trades it for a fresh access token. HeyGen ROTATES
refresh tokens, so the new one is written back to the repo secret HEYGEN_REFRESH_TOKEN (needs GH_SECRETS_PAT: a fine-grained
token for this repo only with "Secrets: read and write"). Tokens are masked in the log and never written to files.

Usage:
  heygen.py whoami
  heygen.py render --script-file spoken.txt --out presenter.webm [--look LOOK_ID] [--seconds-test]
Env: HEYGEN_CLIENT_ID, HEYGEN_REFRESH_TOKEN, GH_SECRETS_PAT (optional locally), GITHUB_REPOSITORY,
     HEYGEN_LOOK_ID / HEYGEN_LOOK_IDS (comma list, rotated by day), HEYGEN_MOTION_LOOK_ID, HEYGEN_VOICE_ID
"""
import argparse, datetime, json, os, subprocess, sys, time
import requests

AS = "https://api2.heygen.com/v1/oauth/token"
MCP = "https://mcp.heygen.com/mcp/v1/"
RESOURCE = "https://mcp.heygen.com"
JOB_RT = os.path.join(os.environ.get("RUNNER_TEMP", "/tmp"), "heygen_rt")  # outside the repo; never uploaded
# 2026-12-05: more body language (premium explainer style): frequent expressive hand gestures, kept natural.
# 2026-12-08 user: "we should be showing the hand gestures or else it won't be good". The old prompt said chest height but the
# hands still sat low (near the stomach) and fell below the card. Be physical about it: elbows bent, hands raised high.
MOTION_PROMPT = ("Energetic, confident tech explainer talking to camera. Elbows bent and BOTH hands raised to upper-chest height, "
                 "just below the chin, clearly visible in the upper half of the frame for most of the video. Expressive gestures on "
                 "most sentences: open palms toward the camera, counting on fingers for lists and numbers, a small point toward the "
                 "camera on 'you', hands framing size for 'huge' or 'big', a light lean in on key points. Never rest the hands low "
                 "or out of frame. Natural pace, steady head, warm engaged expression, occasional smile.")


def mask(v):
    if os.environ.get("GITHUB_ACTIONS") and v:
        print(f"::add-mask::{v}", flush=True)


def access_token():
    cid, rt = os.environ.get("HEYGEN_CLIENT_ID"), os.environ.get("HEYGEN_REFRESH_TOKEN")
    # A second render in the same job must use the token rotated by the first one (the env still holds the old one).
    if os.path.isfile(JOB_RT):
        rt = open(JOB_RT).read().strip() or rt
    if not cid or not rt:
        sys.exit("HEYGEN_CLIENT_ID / HEYGEN_REFRESH_TOKEN missing")
    r = requests.post(AS, data={"grant_type": "refresh_token", "refresh_token": rt, "client_id": cid, "resource": RESOURCE}, timeout=60)
    d = r.json()
    if "access_token" not in d:
        sys.exit(f"HeyGen sign-in refresh failed ({d.get('error')}): re-login needed: run heygen_login.sh on the laptop")
    mask(d["access_token"])
    new_rt = d.get("refresh_token")
    if new_rt and new_rt != rt:
        mask(new_rt)
        save_refresh_token(new_rt)
    return d["access_token"]


def save_refresh_token(rt):
    """Write the rotated refresh token back so the next run (and the next call in this job) can use it."""
    if os.environ.get("GITHUB_ACTIONS"):
        with open(JOB_RT, "w") as f:
            f.write(rt)
        os.chmod(JOB_RT, 0o600)
    repo, pat = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GH_SECRETS_PAT")
    if repo and pat:
        p = subprocess.run(["gh", "secret", "set", "HEYGEN_REFRESH_TOKEN", "-R", repo], input=rt, text=True,
                           capture_output=True, env={**os.environ, "GH_TOKEN": pat})
        print("refresh token rotated and saved" if p.returncode == 0 else f"WARNING: could not save rotated token: {p.stderr[:200]}")
    else:
        path = os.path.expanduser("~/.config/rivaan-heygen/refresh_token")
        if os.path.isdir(os.path.dirname(path)):
            with open(path, "w") as f:
                f.write(rt)
            os.chmod(path, 0o600)
            print("refresh token rotated and saved locally")
        else:
            print("WARNING: rotated refresh token not saved anywhere")


class Mcp:
    def __init__(self, token):
        self.h = {"Authorization": f"Bearer {token}", "content-type": "application/json", "accept": "application/json, text/event-stream"}
        self.id = 0
        r = self._post({"method": "initialize", "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                                                           "clientInfo": {"name": "rivaanverse-autopilot", "version": "1"}}}, raw=True)
        sid = r.headers.get("mcp-session-id")
        if sid:
            self.h["mcp-session-id"] = sid
        self._post({"method": "notifications/initialized"}, notify=True)

    def _post(self, body, raw=False, notify=False):
        if not notify:
            self.id += 1
            body = {"jsonrpc": "2.0", "id": self.id, **body}
        else:
            body = {"jsonrpc": "2.0", **body}
        r = requests.post(MCP, headers=self.h, json=body, timeout=120)
        if raw or notify:
            return r
        text = r.text
        if "text/event-stream" in r.headers.get("content-type", ""):
            text = next((l[5:].strip() for l in text.splitlines() if l.startswith("data:")), "{}")
        return json.loads(text)

    def call(self, name, args):
        d = self._post({"method": "tools/call", "params": {"name": name, "arguments": args}})
        if "error" in d:
            raise RuntimeError(f"{name}: {d['error']}")
        res = d["result"]
        if res.get("isError"):
            raise RuntimeError(f"{name}: {res.get('content')}")
        txt = "".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
        try:
            return json.loads(txt)
        except json.JSONDecodeError:
            return {"text": txt}


def pick_look():
    looks = [x.strip() for x in os.environ.get("HEYGEN_LOOK_IDS", "").split(",") if x.strip()]
    if looks:  # rotate by day so consecutive reels use different looks
        return looks[datetime.date.today().toordinal() % len(looks)]
    return os.environ.get("HEYGEN_LOOK_ID") or sys.exit("HEYGEN_LOOK_ID(S) missing")


def credits(m):
    sub = m.call("get_current_user", {}).get("subscription", {})
    pc = sub.get("credits", {}).get("premium_credits", {})
    return pc.get("remaining"), pc.get("resets_at"), sub.get("plan")


def log_credits(before, after, resets, plan, note):
    """Credit tracking: printed, written to out/today/credits.json and appended to state/credits.jsonl."""
    used = (before - after) if isinstance(before, (int, float)) and isinstance(after, (int, float)) else None
    rec = {"date": datetime.date.today().isoformat(), "note": note, "plan": plan, "before": before, "after": after,
           "used": used, "resets_at": resets}
    print("HeyGen credits:", json.dumps(rec), flush=True)
    os.makedirs("out/today", exist_ok=True)
    json.dump(rec, open("out/today/credits.json", "w"))
    if os.path.isdir("state"):
        with open("state/credits.jsonl", "a") as f:
            f.write(json.dumps(rec) + "\n")


def whoami(_):
    m = Mcp(access_token())
    me = m.call("get_current_user", {})
    sub = me.get("subscription", {})
    print(json.dumps({"email_domain_ok": "workwithrivaan" in me.get("email", ""), "plan": sub.get("plan"),
                      "credits": sub.get("credits", {}).get("premium_credits", {}).get("remaining")}))


# 2026-12-05 hype test (tag pre-voice-hype-2026-12-05 to revert). A moderate blend on the SAME voice engine
# (keeps the cloned voice identical): a bit faster, more expressive, more pitch movement. HeyGen's own knobs:
# expressiveness 0-1, inflection 0.5-2.0 (1 = neutral). If HeyGen rejects them, fall back to the old plain settings.
# 2026-12-07: 1.12 -> 1.22. Study: both reference creators talk at 4.2-4.3 w/s; LocalAI at 1.12 came out 3.8 w/s after
# pause cutting (x1.10 needed). The user: follow the research. Plain fallback scaled the same way (1.08 -> 1.18).
# 2026-12-08: back to 1.12 (the user: the LocalAI voice sounds better); the pace is restored by cut_pauses.py --tempo 1.09.
SPEED = 1.12
HYPE = {"engine_type": "heygen_voice", "model": "heygen-voice-1", "expressiveness": 0.75, "inflection": 1.25}
PLAIN = {"engine_type": "heygen_voice", "model": "heygen-voice-1"}


def start(m, args):
    """Start a render; if HeyGen rejects the hype knobs, retry once with the plain settings."""
    try:
        v = m.call("create_video_from_avatar", args)
    except Exception as e:
        if args["voiceSettings"]["engine_settings"] == PLAIN:
            raise
        print(f"hype voice settings rejected ({str(e)[:120]}); using the plain settings", flush=True)
        args["voiceSettings"] = {"speed": 1.08, "engine_settings": PLAIN}
        v = m.call("create_video_from_avatar", args)
    return v.get("video_id") or v.get("videoId") or sys.exit(f"no video id: {str(v)[:200]}")


def render(a):
    script = " ".join(open(a.script_file).read().split())  # ONE paragraph: newlines cause pauses
    look = a.look or pick_look()
    m = Mcp(access_token())
    args = {"avatarId": look, "script": script, "voiceId": os.environ.get("HEYGEN_VOICE_ID"),
            "voiceSettings": {"speed": SPEED, "engine_settings": dict(HYPE)},
            "outputFormat": "webm", "aspectRatio": a.aspect, "motionPrompt": MOTION_PROMPT,
            "title": f"rivaanverse autopilot {datetime.date.today()}"}
    motion = os.environ.get("HEYGEN_MOTION_LOOK_ID")
    if motion and motion != look:
        args["engine"] = {"type": "heygen-avatar-6-turbo", "reference_look_id": motion}
    if not args["voiceId"]:
        args.pop("voiceId")  # fall back to the avatar's default voice
    before, resets, plan = credits(m)
    vid = start(m, args)
    print(f"render started (look ...{look[-6:]})", flush=True)
    # The card shows this look's own (empty) studio: editor/public/brand/rooms/<look id>.png -> editor/public/today/room.png
    room = os.path.join("editor", "public", "brand", "rooms", f"{look}.png")
    if os.path.isfile(room):
        os.makedirs(os.path.join("editor", "public", "today"), exist_ok=True)
        import shutil; shutil.copy(room, os.path.join("editor", "public", "today", "room.png"))
    for _ in range(90):  # up to ~45 min
        time.sleep(30)
        s = m.call("get_video", {"videoId": vid})
        st = s.get("status")
        if st == "completed":
            with requests.get(s["video_url"], stream=True, timeout=300) as r:
                r.raise_for_status()
                with open(a.out, "wb") as f:
                    for chunk in r.iter_content(1 << 20):
                        f.write(chunk)
            print(json.dumps({"status": "completed", "duration": s.get("duration"), "out": a.out}))
            after, resets, plan = credits(m)
            log_credits(before, after, resets, plan, f"reel render {s.get('duration')} s")
            return
        if st == "failed":
            if args["voiceSettings"]["engine_settings"] != PLAIN:  # render failed with the hype knobs: retry once plain
                print(f"render failed with hype settings ({s.get('failure_code')}); retrying plain", flush=True)
                args["voiceSettings"] = {"speed": 1.08, "engine_settings": PLAIN}
                vid = start(m, args); continue
            sys.exit(f"HeyGen render failed: {s.get('failure_code')} {s.get('failure_message')}")
    sys.exit("HeyGen render timed out")


p = argparse.ArgumentParser()
sub = p.add_subparsers(dest="cmd", required=True)
sub.add_parser("whoami").set_defaults(run=whoami)
r = sub.add_parser("render")
r.add_argument("--script-file", required=True); r.add_argument("--out", required=True)
r.add_argument("--look"); r.add_argument("--aspect", default="16:9")  # looks are wide studio shots; more pixels on the presenter for the card
r.set_defaults(run=render)
a = p.parse_args()
a.run(a)
