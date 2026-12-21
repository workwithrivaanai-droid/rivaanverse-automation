#!/usr/bin/env python3
"""Sound check for STORY EDIT v6, MINIMAL SOUND (user, 2026-12-22): few effects, and cuts without a sound are CORRECT.
  python3 editor/tools/sfx_sync_check.py out/today/video_silent.mp4 out/today/cues.txt
Prints each sound with its nearest detected cut (a sound may also sit on a box or logo inside a shot: check those by eye).
Exits 1 only if there are more than 8 sounds a minute or two are under 3 s apart (remove cues and re-mix)."""
import subprocess, sys
vid, cues = sys.argv[1], sys.argv[2]
out = subprocess.run(["ffmpeg", "-i", vid, "-vf", "select='gt(scene,0.2)',metadata=print", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
cuts = sorted(float(l.split("pts_time:")[1].split()[0]) for l in out.splitlines() if "pts_time:" in l)
ts = sorted(float(l.split("s")[0]) for l in open(cues) if l.strip())
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid], capture_output=True, text=True).stdout)
for q in ts:
    d = min((q - c for c in cuts), key=abs, default=99)
    print(f"sound {q:6.2f}s  nearest cut {d * 1000:+6.0f} ms{'  (not on a cut: check it lands on its visual)' if abs(d) > 0.07 else ''}")
cap = max(1, round(8 * dur / 60)); close = [q for p, q in zip(ts, ts[1:]) if q - p < 2.98]
print(f"{len(ts)} sounds (max {cap}), {len(cuts)} cuts, too close together: {close}")
sys.exit(1 if len(ts) > cap or close else 0)
