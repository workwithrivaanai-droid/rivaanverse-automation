#!/usr/bin/env python3
"""Edit gate: measures the rendered reel against the reference reels (studied 2026-12-05), recalibrated 2026-12-06 for glass v4 + motion.
Needs the reel plus three audio stems rendered from the same composition (prop stem="voice", "bed" and "sfx"):

  npx remotion render src/index.ts Today out/voice.wav --props='{"stem":"voice"}'
  npx remotion render src/index.ts Today out/bed.wav   --props='{"stem":"bed"}'
  npx remotion render src/index.ts Today out/sfx.wav   --props='{"stem":"sfx"}'
  python3 tools/edit_check.py out/today/reel.mp4 --voice out/voice.wav --bed out/bed.wav --sfx out/sfx.wav --words public/today/words_cut.json

Prints every number with PASS/FAIL and exits 1 if anything fails.
"""
import argparse, json, re, subprocess, sys
import numpy as np

REF = {  # min..max from the reference reels; recalibrated 2026-12-06 on the approved glass v4 + motion reel (LocalAI):
    # it scored top_moving 28.7 % (glass holds move in small areas: markers, pills, counters), music bed -18.4 dB (user wants a
    # soft bed), 100 sfx/min. Floors only for visuals: calm + readable beats busy (user 2026-12-05).
    # 2026-12-07: raised after the 108-reel study (two reference creators: top changes 127-147/min, moving 52-58 %, hard cuts
    # 19-33/min, 5 changes in the first 3 s; our LocalAI: 75, 29 %, 9, 2). Still floors, still calm: cut between clean shots.
    "top_changes_per_min": (100, None), "top_moving_pct": (35, None), "top_empty_pct": (None, 31),
    "hard_cuts_per_min": (15, None), "first3s_changes": (4, None),
    "pauses_per_min": (None, 2), "lufs": (-14.5, -13.5), "true_peak": (None, -1.0),
    "music_bed_vs_voice_db": (-20, -12), "sfx_per_min": (None, 12), "sfx_peak_vs_voice_db": (None, -12),  # MINIMAL SOUND (user, 2026-12-22): few and quiet; 8 a minute planned
    "sfx_brightness_hz": (None, 1600), "harsh_clicks": (None, 0),
}

def pcm(path, sr=22050):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def frames_db(x, hop):
    n = len(x) // hop
    r = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, 1))
    return 20 * np.log10(r + 1e-9)

p = argparse.ArgumentParser()
p.add_argument("reel"); p.add_argument("--voice", required=True); p.add_argument("--bed", required=True); p.add_argument("--words", required=True)
p.add_argument("--sfx", help="effects-only stem (stem=\"sfx\"); without it the music bed's own beat is counted as effects")
a = p.parse_args()
m = {}

# --- visuals: top 55% of the frame, 10 fps, 54x96 grey (same method as the reference study)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.reel, "-vf", "fps=10,scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(np.float32)
top = v[:, 4:56, :]; d = np.abs(np.diff(top, axis=0)).mean((1, 2)); dur = len(v) / 10
m["top_changes_per_min"] = round(float((d > 6).sum() / dur * 60), 1)
m["top_moving_pct"] = round(float((d > 1.5).mean() * 100), 1)
m["top_empty_pct"] = round(float(((top < 25).mean((1, 2)) > 0.80).mean() * 100), 1)
dfull = np.abs(np.diff(v, axis=0)).mean((1, 2))
m["hard_cuts_per_min"] = round(float((dfull > 25).sum() / dur * 60), 1)   # big full-frame jumps (same method as the study)
m["first3s_changes"] = int((dfull[:30] > 6).sum())

# --- pace
W = json.load(open(a.words)); gaps = [n["s"] - w["e"] for w, n in zip(W, W[1:])]
m["pauses_per_min"] = round(sum(g > 0.35 for g in gaps) / (W[-1]["e"] / 60), 2)

# --- loudness
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.reel, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
m["lufs"] = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1]); m["true_peak"] = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", out)[-1])

# --- sound: music bed + effects vs voice
sr = 22050; hop = int(sr * 0.02)
vo, bd = pcm(a.voice), pcm(a.bed); n = min(len(vo), len(bd)); vo, bd = vo[:n], bd[:n]
dv, db = frames_db(vo, hop), frames_db(bd, hop)
vlev = float(np.median(dv[dv > dv.max() - 25]))
m["music_bed_vs_voice_db"] = round(float(np.median(db)) - vlev, 1)
if a.sfx:   # measure the effects alone (2026-12-07: the deep-pulse bed by itself scored 99 "effects"/min)
    bd = pcm(a.sfx)[:n]; bd = np.pad(bd, (0, n - len(bd))); db = frames_db(bd, hop)
else:
    print("WARNING: no --sfx stem; sfx_* numbers include the music bed's beat", file=sys.stderr)
med = np.array([np.median(db[max(0, i - 75): i + 1]) for i in range(len(db))])
ev, last = [], -99
for i in range(1, len(db)):
    if db[i] - med[i] > 6 and db[i] - db[i - 1] > 2 and i - last > 10 and db[i] > vlev - 45:
        ev.append(i); last = i
peaks, cents, harsh = [], [], 0
for i in ev:
    seg = bd[i * hop: i * hop + 2048 * 4]
    if len(seg) < 2048: continue
    X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / sr)
    c = float((f * X).sum() / (X.sum() + 1e-9)); cents.append(c)
    peaks.append(float(db[i: i + 25].max()) - vlev)
    attack = int(np.argmax(db[i: i + 25])) * 20
    if attack <= 20 and c > 2500: harsh += 1
m["sfx_per_min"] = round(len(ev) / (len(db) * 0.02 / 60), 1)
m["sfx_peak_vs_voice_db"] = round(float(np.median(peaks)) if peaks else -99, 1)
m["sfx_brightness_hz"] = round(float(np.median(cents)) if cents else 0)
m["harsh_clicks"] = harsh

ok = True
for k, val in m.items():
    lo, hi = REF[k]; good = (lo is None or val >= lo) and (hi is None or val <= hi); ok &= good
    rng = f"{'' if lo is None else lo}..{'' if hi is None else hi}"
    print(f"{'PASS' if good else 'FAIL'}  {k:24} {val:>8}   target {rng}")
print(json.dumps(m))
sys.exit(0 if ok else 1)
