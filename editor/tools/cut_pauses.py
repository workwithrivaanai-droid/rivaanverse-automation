#!/usr/bin/env python3
"""Cut the silences out of the HeyGen presenter video (premium pace: no pauses). Keeps the alpha channel.
Every gap between words longer than --max-gap becomes --keep seconds; words.json is re-timed to match.

  python3 editor/tools/cut_pauses.py editor/public/today/presenter.webm editor/public/today/words.json \
      editor/public/today/presenter_cut.webm editor/public/today/words_cut.json
Then use the _cut files in the composition, and hide each jump cut (printed) with a visual change.
"""
import argparse, json, subprocess
p = argparse.ArgumentParser()
p.add_argument("video"); p.add_argument("words"); p.add_argument("out_video"); p.add_argument("out_words")
p.add_argument("--max-gap", type=float, default=0.25); p.add_argument("--keep", type=float, default=0.10)
# 2026-12-08 user: "this pace (1.22) is good, but the LocalAI voice (1.12) is good". HeyGen's speed knob changes the
# read itself (higher, flatter). So HeyGen reads at 1.12 and we speed the finished clip up here instead: atempo keeps
# the pitch and the rise-and-fall, video is retimed with it so the lips stay in sync. By default the tempo is just enough
# to reach --target-wps after the pauses are cut (the Dec 7 reel the user liked: ~4.1-4.5 w/s), never above 1.10.
p.add_argument("--tempo", type=float, default=0, help="fixed tempo; 0 = automatic from --target-wps")
p.add_argument("--target-wps", type=float, default=4.3)
a = p.parse_args()
W = json.load(open(a.words))
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video], capture_output=True, text=True).stdout)
segs, s0 = [], 0.0
for w, n in zip(W, W[1:]):
    if n["s"] - w["e"] > a.max_gap:
        segs.append((s0, w["e"] + a.keep / 2)); s0 = n["s"] - a.keep / 2
segs.append((s0, min(dur, W[-1]["e"] + 0.4)))
fc, ins = [], ""
for i, (s, e) in enumerate(segs):
    fc.append(f"[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{i}]")
    fc.append(f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0, e - s - 0.012):.3f}:d=0.012[a{i}]")
    ins += f"[v{i}][a{i}]"
fc.append(f"{ins}concat=n={len(segs)}:v=1:a=1[vc][ac]")
kept = sum(e - s for s, e in segs)
T = a.tempo or round(min(1.10, max(1.0, a.target_wps / (len(W) / kept))), 3)
fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", a.video],
                     capture_output=True, text=True).stdout.strip() or "25"
fc.append(f"[vc]setpts=PTS/{T},fps={fps}[v]")
fc.append(f"[ac]atempo={T}[araw]")
# 2026-12-05 voice clarity (tag pre-voice-hype-2026-12-05 to revert): our HeyGen voice had ~4% presence / 0% air vs
# 7-12% / 2-6% in the reference reels, so it sounded quiet on phones at the same LUFS. Cut mud, lift presence + air, even out words.
VOICE_FX = ("highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=4.5,highshelf=f=8000:g=5,"
            "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,alimiter=limit=0.95")
fc.append(f"[araw]{VOICE_FX}[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-c:v", "libvpx-vp9", "-i", a.video, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "4M", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-c:a", "libopus", a.out_video], check=True)
def remap(t):
    off = 0.0
    for s, e in segs:
        if t < s: return off
        if t <= e: return off + t - s
        off += e - s
    return off
out = [{**w, "s": round(remap(w["s"]) / T, 3), "e": round(remap(w["e"]) / T, 3)} for w in W]
json.dump(out, open(a.out_words, "w"))
cuts, off = [], 0.0
for s, e in segs[:-1]:
    off += e - s; cuts.append(round(off / T, 2))
print(json.dumps({"before_s": round(dur, 2), "after_s": round((off + segs[-1][1] - segs[-1][0]) / T, 2), "tempo": T, "jump_cuts_at": cuts}))
