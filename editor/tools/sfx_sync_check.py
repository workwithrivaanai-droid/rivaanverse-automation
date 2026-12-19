#!/usr/bin/env python3
"""Gate for STORY EDIT v6: every visual cut in the render must have a HeyGen sound within 70 ms (one to two frames).
  python3 editor/tools/sfx_sync_check.py out/today/video_silent.mp4 out/today/cues.txt
Prints each detected cut with its nearest sound; exits 1 if any cut has none (add a cue at that cut and re-mix)."""
import subprocess, sys
vid, cues = sys.argv[1], sys.argv[2]
out = subprocess.run(["ffmpeg", "-i", vid, "-vf", "select='gt(scene,0.2)',metadata=print", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
cuts = [float(l.split("pts_time:")[1].split()[0]) for l in out.splitlines() if "pts_time:" in l]
ts = [float(l.split("s")[0]) for l in open(cues) if l.strip()]
bad = []
for c in cuts:
    d = min(ts, key=lambda q: abs(q - c)) - c
    print(f"cut {c:6.2f}s  nearest sound {d * 1000:+5.0f} ms{'  <-- MISSING' if abs(d) > 0.07 else ''}")
    if abs(d) > 0.07: bad.append(round(c, 2))
print(f"{len(cuts)} cuts, {len(bad)} without a sound: {bad}")
sys.exit(1 if bad else 0)
