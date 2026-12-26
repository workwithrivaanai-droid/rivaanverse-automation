#!/usr/bin/env python3
"""HeyGen avatar render through the HeyGen MCP (billed to the account's Creator plan credits, not an API wallet).

Auth: a one-time browser sign-in produced a refresh token. Each run trades it for a fresh access token. HeyGen ROTATES
refresh tokens, so the new one is written back to the repo secret HEYGEN_REFRESH_TOKEN (needs GH_SECRETS_PAT: a fine-grained
token for this repo only with "Secrets: read and write"). Tokens are masked in the log and never written to files.

Usage:
  heygen.py whoami
  heygen.py render --script-file spoken.txt --out presenter.webm [--look LOOK_ID] [--seconds-test]
  heygen.py fetch --video-id ID --out presenter.webm      (download a finished render again, no new credits)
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
# 2026-12-08 user: show the hand gestures, BUT "don't make it look weird; if it's not looking good, as long as the head isn't
# cut it's fine". So: a gentle nudge to gesture a little higher, natural first; never forced poses.
MOTION_PROMPT = ("Energetic, confident tech explainer talking to camera, relaxed and natural. Expressive hand gestures on most "
                 "sentences, with the hands comfortably raised around chest height so they stay in frame: open palms, counting on "
                 "fingers for lists and numbers, a small point toward the camera on 'you', hands framing size for 'huge' or 'big', a "
                 "light lean in on key points. Movements smooth and natural, never stiff or exaggerated. Steady head, warm engaged "
                 "expression, occasional smile.")


def mask(v):
    # Under Claude Code the output goes to Claude, not to the GitHub log: ::add-mask:: would only leak the token there.
    if os.environ.get("GITHUB_ACTIONS") and not os.environ.get("CLAUDECODE") and v:
        print(f"::add-mask::{v}", flush=True)


def access_token():
    """One refresh at a time per job (2026-12-19: two heygen.py commands refreshed with the SAME rotating token in
    parallel; HeyGen treats a reused refresh token as stolen and revoked the sign-in). A file lock serialises them."""
    import fcntl
    with open(JOB_RT + ".lock", "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        return _access_token()


def _access_token():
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
    print(f"render started (video id {vid}, look ...{look[-6:]})", flush=True)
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
            fetch_render(m, vid, a.out)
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


# ---------------------------------------------------------------------------------------------------------------
# KEY-MOMENTS MODE (2026-12-19, user: "I don't want to show me full time, reduce the HeyGen credits").
# 1) `speech`: the WHOLE script as one HeyGen voice track (the same voice clone): one continuous take, no voice jumps.
# 2) `keyclips`: cut only the on-camera lines out of that track, join them, and lip-sync the avatar to just that audio.
#    The edit shows the presenter only on those lines; everything else is voice-over with full-screen visuals.
# 3) `sounds`: fetch the user-picked HeyGen library sounds by id (never committed: public repo).
# ---------------------------------------------------------------------------------------------------------------
def download(url, out):
    with requests.get(url, stream=True, timeout=300) as r:
        r.raise_for_status()
        with open(out, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)


def fetch_render(m, vid, out, tries=40):
    """Download a finished transparent render without paying for it again. 2026-12-22: HeyGen returned a .mp4 link (403) for
    a webm render while the same path ending in .webm worked, so the .webm form is always tried first."""
    err = ""
    for i in range(tries):
        url = m.call("get_video", {"videoId": vid}).get("video_url") or ""
        base, _, query = url.partition("?")
        webm = (base[:-4] + ".webm" if base.endswith(".mp4") else base) + (f"?{query}" if query else "")
        for u in dict.fromkeys(x for x in (webm, url) if x):
            try:
                download(u, out)
            except requests.RequestException as e:
                err = str(e).split("?")[0][:200]; continue
            with open(out, "rb") as f:
                if f.read(4) == b"\x1a\x45\xdf\xa3":   # webm/matroska: the mp4 form has no transparency
                    return
            err = "the file is not a webm (no transparency)"
        print(f"render {vid} not downloadable yet ({i + 1}/{tries}): {err}", flush=True)
        time.sleep(30)
    sys.exit(f"HeyGen render {vid} finished but could not be downloaded: {err}. Do NOT render again; fetch it with: "
             f"heygen.py fetch --video-id {vid} --out {out}")


def fetch(a):
    fetch_render(Mcp(access_token()), a.video_id, a.out)
    print(json.dumps({"status": "completed", "out": a.out}))


def find_url(d):
    """First http(s) URL in a nested MCP result (field names differ between tools)."""
    if isinstance(d, str):
        return d if d.startswith("http") else None
    if isinstance(d, dict):
        for k in ("audio_url", "audioUrl", "url", "video_url"):
            if isinstance(d.get(k), str) and d[k].startswith("http"):
                return d[k]
        d = list(d.values())
    if isinstance(d, list):
        for v in d:
            u = find_url(v)
            if u:
                return u
    return None


def speech(a):
    text = " ".join(open(a.script_file).read().split())
    m = Mcp(access_token())
    voice = a.voice or os.environ.get("HEYGEN_VOICE_ID") or sys.exit("HEYGEN_VOICE_ID missing")
    before, resets, plan = credits(m)
    args = {"voiceId": voice, "text": text, "speed": min(1.25, max(0.75, a.speed)), "title": f"rivaanverse voice {datetime.date.today()}"}
    if voice == AI_VOICE:   # the same delivery as the WaCRM film
        args.update(language="en", expressivenessBoost=0.8)
    try:
        res = m.call("create_speech_without_player", args)
    except RuntimeError as e:
        if "without_player" not in str(e) and "Unknown tool" not in str(e):
            raise
        res = m.call("create_speech", args)
    url = find_url(res) or sys.exit(f"no audio url in speech result: {str(res)[:300]}")
    raw = a.out + ".raw"
    download(url, raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ar", "48000", "-ac", "1", a.out], check=True)
    os.remove(raw)
    after, resets, plan = credits(m)
    log_credits(before, after, resets, plan, "voice track (speech)")
    print(json.dumps({"status": "completed", "out": a.out}))


# FALLBACK VOICE (2026-12-27, the user: "when there is no HeyGen credits do the faceless AI voice, same voice we used for the
# WaCRM film"): HeyGen's public voice "Wade - Resonant & Narrative". It still costs ~1 credit per reel, so `mode` keeps enough
# credits back for it: the avatar stops while there is still one voice credit for every reel until the reset.
AI_VOICE = "a3a4aa242aaf431ea8ec2c4b3bb332fa"
PRESENTER_COST = 8     # voice 1 + avatar 5-6, plus a little margin
REELS_A_DAY = 2


def choose_mode(remaining, resets_at, now=None):
    """'presenter', 'faceless' (AI voice) or 'none' (not even a voice track is affordable)."""
    now = now or datetime.datetime.now(datetime.timezone.utc)
    try:
        days = max(0.0, (datetime.datetime.fromisoformat(str(resets_at).replace("Z", "+00:00")) - now).total_seconds() / 86400)
    except ValueError:
        days = 0.0
    if remaining >= PRESENTER_COST + int(days * REELS_A_DAY):
        return "presenter"
    return "faceless" if remaining >= 1 else "none"


def mode(a):
    """Checks the credits before a build. Out of avatar credits: the chosen script becomes a faceless reel with the AI voice."""
    left, resets, plan = credits(Mcp(access_token()))
    if not isinstance(left, (int, float)):
        sys.exit("HeyGen did not say how many credits are left")
    c = json.load(open(a.chosen))
    b = c.get("build") if isinstance(c.get("build"), dict) else {}
    m = choose_mode(left, resets)
    if m == "faceless" and b.get("mode") != "faceless":
        b = {"mode": "faceless", "style": "Micro-doc", "voice_id": AI_VOICE, "fallback": "no HeyGen avatar credits"}
        c["build"] = b
        json.dump(c, open(a.chosen, "w"), ensure_ascii=False, indent=1)
    json.dump({"mode": m, "left": left, "resets_at": resets, "faceless": b.get("mode") == "faceless"}, open(a.out, "w"))
    print(json.dumps({"mode": m, "left": left, "resets_at": resets}))


def _norm(w):
    return "".join(ch for ch in w.lower() if ch.isalnum())


def line_times(script_file, words_file):
    """Start/end time of every script line, by aligning script words to the transcript (difflib)."""
    import difflib
    lines = [l.strip() for l in open(script_file) if l.strip()]
    tw = [w for s in json.load(open(words_file))["segments"] for w in s.get("words", [])]
    tt = [_norm(w["word"]) for w in tw]
    st, owner = [], []
    for i, l in enumerate(lines):
        for w in l.split():
            if _norm(w):
                st.append(_norm(w)); owner.append(i)
    sm = difflib.SequenceMatcher(None, st, tt, autojunk=False)
    hit = {}
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            hit[b.a + k] = b.b + k
    out = []
    for i in range(len(lines)):
        idx = [hit[j] for j, o in enumerate(owner) if o == i and j in hit]
        if not idx:
            sys.exit(f"line {i + 1} not found in the transcript")
        out.append((tw[min(idx)]["start"], tw[max(idx)]["end"]))
    return lines, out


def keyclips(a):
    lines, times = line_times(a.script_file, a.words)
    want = sorted({int(x) for x in a.lines.split(",")})
    gap, pad_in, pad_out = 0.35, 0.10, 0.18
    tmp = os.path.join(os.environ.get("RUNNER_TEMP", "/tmp"), "keyclips"); os.makedirs(tmp, exist_ok=True)
    parts, segs, pos = [], [], 0.0
    sil = os.path.join(tmp, "gap.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(gap), sil], check=True)
    for n in want:
        s, e = times[n - 1]
        prev_end = times[n - 2][1] if n > 1 else 0.0
        nxt = times[n][0] if n < len(times) else e + 1
        s0, e0 = max(prev_end, s - pad_in), min(nxt, e + pad_out)
        f = os.path.join(tmp, f"l{n}.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.voice, "-ss", f"{s0:.3f}", "-to", f"{e0:.3f}", "-ar", "48000", "-ac", "1", f], check=True)
        d = e0 - s0
        segs.append({"line": n, "text": lines[n - 1], "voice_start": round(s0, 3), "voice_end": round(e0, 3),
                     "clip_start": round(pos, 3), "clip_end": round(pos + d, 3)})
        parts += [f, sil]; pos += d + gap
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts[:-1]))
    keys = os.path.join(tmp, "keys.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, keys], check=True)
    json.dump({"segments": segs, "clip_seconds": round(pos - gap, 3)}, open(a.map, "w"), indent=1)
    print(f"on-camera audio: {len(segs)} lines, {pos - gap:.1f} s", flush=True)
    # HeyGen needs a public URL for the audio: a temporary prerelease, deleted right after the render.
    repo = os.environ.get("GITHUB_REPOSITORY") or sys.exit("GITHUB_REPOSITORY missing")
    tag = f"keyaudio-{os.environ.get('GITHUB_RUN_ID', int(time.time()))}"
    subprocess.run(["gh", "release", "delete", tag, "-y", "--cleanup-tag"], capture_output=True)
    subprocess.run(["gh", "release", "create", tag, keys, "--prerelease", "--title", "temporary audio", "--notes", "Deleted after the avatar render."], check=True)
    try:
        look = a.look or pick_look()
        m = Mcp(access_token())
        args = {"avatarId": look, "audioUrl": f"https://github.com/{repo}/releases/download/{tag}/keys.wav",
                "outputFormat": "webm", "aspectRatio": a.aspect, "motionPrompt": MOTION_PROMPT,
                "title": f"rivaanverse key moments {datetime.date.today()}"}
        motion = os.environ.get("HEYGEN_MOTION_LOOK_ID")
        if motion and motion != look:
            args["engine"] = {"type": "heygen-avatar-6-turbo", "reference_look_id": motion}
        before, resets, plan = credits(m)
        v = m.call("create_video_from_avatar", args)
        vid = v.get("video_id") or v.get("videoId") or sys.exit(f"no video id: {str(v)[:200]}")
        print(f"key-moments render started (video id {vid}, look ...{look[-6:]})", flush=True)
        room = os.path.join("editor", "public", "brand", "rooms", f"{look}.png")
        if os.path.isfile(room):
            os.makedirs(os.path.join("editor", "public", "today"), exist_ok=True)
            import shutil; shutil.copy(room, os.path.join("editor", "public", "today", "room.png"))
        for _ in range(90):
            time.sleep(30)
            s = m.call("get_video", {"videoId": vid})
            if s.get("status") == "completed":
                fetch_render(m, vid, a.out)
                after, resets, plan = credits(m)
                log_credits(before, after, resets, plan, f"key-moments avatar {s.get('duration')} s")
                print(json.dumps({"status": "completed", "duration": s.get("duration"), "out": a.out, "map": a.map}))
                return
            if s.get("status") == "failed":
                sys.exit(f"HeyGen render failed: {s.get('failure_code')} {s.get('failure_message')}")
        sys.exit("HeyGen render timed out")
    finally:
        subprocess.run(["gh", "release", "delete", tag, "-y", "--cleanup-tag"], capture_output=True)


def sounds(a):
    """Download user-picked HeyGen library sounds. spec: [{"name","id","query","type"}]; the id must come back for the query."""
    m = Mcp(access_token())
    os.makedirs(a.outdir, exist_ok=True)
    got = 0
    for it in json.load(open(a.spec)):
        res = m.call("search_audio_sounds", {"query": it["query"], "type": it.get("type", "sound_effects"), "limit": 50, "minScore": 0.2})
        hit = next((x for x in res.get("items", []) if x.get("id") == it["id"]), None)
        if not hit:
            print(f"WARNING: {it['name']} ({it['id']}) not returned for its query", flush=True); continue
        ext = hit["audio_url"].split("?")[0].rsplit(".", 1)[-1]
        out = os.path.join(a.outdir, f"{it['name']}.{ext}")
        download(hit["audio_url"], out); got += 1
        print(f"{it['name']}: {hit.get('duration')} s, peak at {hit.get('peak_offset')} s", flush=True)
    print(json.dumps({"downloaded": got}))


p = argparse.ArgumentParser()
sub = p.add_subparsers(dest="cmd", required=True)
sub.add_parser("whoami").set_defaults(run=whoami)
r = sub.add_parser("render")
r.add_argument("--script-file", required=True); r.add_argument("--out", required=True)
r.add_argument("--look"); r.add_argument("--aspect", default="16:9")  # looks are wide studio shots; more pixels on the presenter for the card
r.set_defaults(run=render)
sp = sub.add_parser("speech")
sp.add_argument("--script-file", required=True); sp.add_argument("--out", required=True)
sp.add_argument("--voice"); sp.add_argument("--speed", type=float, default=1.12)
sp.set_defaults(run=speech)
k = sub.add_parser("keyclips")
k.add_argument("--voice", required=True); k.add_argument("--words", required=True); k.add_argument("--script-file", required=True)
k.add_argument("--lines", required=True, help="1-based script line numbers to show on camera, e.g. 1,6,11")
k.add_argument("--out", required=True); k.add_argument("--map", required=True)
k.add_argument("--look"); k.add_argument("--aspect", default="16:9")
k.set_defaults(run=keyclips)
fe = sub.add_parser("fetch")  # download an already paid render again
fe.add_argument("--video-id", required=True); fe.add_argument("--out", required=True)
fe.set_defaults(run=fetch)
mo = sub.add_parser("mode")
mo.add_argument("--chosen", required=True); mo.add_argument("--out", required=True)
mo.set_defaults(run=mode)
so = sub.add_parser("sounds")
so.add_argument("--spec", required=True); so.add_argument("--outdir", required=True)
so.set_defaults(run=sounds)
if __name__ == "__main__":
    a = p.parse_args()
    a.run(a)
