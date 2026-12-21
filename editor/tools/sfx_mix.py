#!/usr/bin/env python3
"""STORY EDIT v6 audio mix (locked 2026-12-20, Beal + Helium reels): voice (optionally sped up), the suspense bed
14 dB under the voice with swells, and a FEW soft HeyGen sounds, each placed so its PEAK lands on its visual.
MINIMAL SOUND (user, 2026-12-22: "its too much, i am not able to concentrate"): at most 8 effects a minute (about 6 in a 45 s
reel), at least 3 s apart, about 14 dB under the voice. The mix refuses a busier cue list: remove cues, never raise the limit.

  python3 editor/tools/sfx_mix.py --voice editor/public/today/voice.wav --tempo 1.1 --sfx editor/public/today/sfx \
      --cues out/today/cues.json --dur 45.5 --out out/today/mix.wav

cues.json: {"cues": [[t, "sound", "what changes on screen"], ...], "swells": [[a, b, dB], ...]}
  t = time on the ORIGINAL voice timeline (the same numbers the composition uses; real time = t / tempo).
  sound = a file stem in --sfx: 01..08 (whooshes/thud/impact/riser/glitch/chime), page, typing, clock, cash, ding, camera.
  The bed is <sfx>/bed.* (any audio format). Writes mix.wav (-14 LUFS, limiter) and cues.txt (time, frame, file, what) next to --out.
"""
import argparse, glob, json, os, subprocess
import numpy as np

SR = 48000
TARGET = {"01": -30, "02": -30, "03": -29, "04": -29, "05": -31, "06": -31, "07": -31, "08": -31, "page": -30, "typing": -32,
          "clock": -36, "cash": -31, "ding": -31, "camera": -31}   # LUFS of each hit: 13-16 dB under the -16 LUFS voice
MAX_PER_MIN, MIN_GAP = 8, 3.0                                        # real seconds; see MINIMAL SOUND above
CLIP = {"typing": 0.38, "clock": 2.6}                                # long beds cut to a short burst


def load(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", af] if af else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).reshape(-1, 2).copy()


def lufs(path):
    out = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in out.splitlines() if l.strip().startswith("I:")][-1].split()[1])


def peak_i(a):
    e = np.convolve(np.abs(a).mean(1), np.ones(480) / 480, "same"); return int(np.argmax(e))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True); ap.add_argument("--tempo", type=float, default=1.0)
    ap.add_argument("--sfx", required=True); ap.add_argument("--cues", required=True)
    ap.add_argument("--dur", type=float, required=True, help="reel length in REAL seconds"); ap.add_argument("--out", required=True)
    ap.add_argument("--bed-under", type=float, default=14.0, help="dB the bed sits under the voice")
    a = ap.parse_args()
    spec = json.load(open(a.cues)); K = a.tempo
    ts = sorted(c[0] / K for c in spec["cues"]); cap = max(1, round(MAX_PER_MIN * a.dur / 60))
    close = [round(q, 2) for p, q in zip(ts, ts[1:]) if q - p < MIN_GAP - 0.01]
    if len(ts) > cap or close:
        raise SystemExit(f"TOO MANY SOUNDS: {len(ts)} cues (max {cap} for {a.dur:g} s), closer than {MIN_GAP:g} s at {close}. Keep only the key moments.")
    files = {}
    for f in sorted(glob.glob(os.path.join(a.sfx, "*.*"))):
        stem = os.path.splitext(os.path.basename(f))[0]; files[stem] = f; files.setdefault(stem.split("_")[0], f)
    N = int(a.dur * SR) + SR; mix = np.zeros((N, 2), np.float32)
    voice = load(a.voice, f"atempo={K}" if K != 1 else None)[:N]; mix[: len(voice)] += voice
    vl = lufs(a.voice)
    bedf = files.get("bed")
    if bedf:
        bed = load(bedf)[:N]; bg = 10 ** ((vl - a.bed_under - lufs(bedf)) / 20)
        env = np.full(len(bed), bg, np.float32); tt = np.arange(len(bed)) / SR * K
        for s0, s1, db in spec.get("swells", []):
            env[(tt >= s0) & (tt < s1)] = bg * 10 ** (db / 20)
        env = np.convolve(env, np.ones(SR // 4) / (SR // 4), "same").astype(np.float32)
        fade = np.clip((a.dur - np.arange(len(bed)) / SR) / 0.6, 0, 1); mix[: len(bed)] += bed * (env * fade)[:, None]
    lines = []
    for t, name, what in spec["cues"]:
        path = files.get(name) or files.get(f"sfx_{name}") or exit(f"no sound file for '{name}' in {a.sfx}")
        x = load(path)
        if name in CLIP:
            x = x[: int(CLIP[name] * SR)]; n = int(0.06 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; pk = int(0.03 * SR)
        else:
            pk = peak_i(x)
        g = 10 ** ((TARGET.get(name, -30) + (vl + 16) - lufs(path)) / 20); at = int(t / K * SR) - pk
        if at < 0: x, at = x[-at:], 0
        mix[at: at + len(x)] += x[: max(0, N - at)] * g
        lines.append(f"{t / K:6.2f}s  frame {round(t / K * 30):4d}  {os.path.basename(path):30s} {what}")
    mix = mix[: int(a.dur * SR)]
    raw = a.out + ".raw.wav"; f32 = raw + ".f32"; mix.astype(np.float32).tofile(f32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", f32, raw], check=True); os.remove(f32)
    g = -14 - lufs(raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"volume={g:.2f}dB,alimiter=limit=0.85:level=false", "-ar", str(SR), a.out], check=True)
    os.remove(raw)
    open(os.path.join(os.path.dirname(os.path.abspath(a.out)), "cues.txt"), "w").write("\n".join(lines) + "\n")
    print(json.dumps({"cues": len(lines), "lufs": lufs(a.out)}))


if __name__ == "__main__":
    main()
