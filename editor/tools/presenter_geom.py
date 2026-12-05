#!/usr/bin/env python3
"""Measure where the presenter's head is in the transparent HeyGen webm, so the card edge can sit at eye level
(head above the card) for ANY look. Writes JSON {w, h, headTop, eyeY, faceX} (source pixels), median of 7 frames.

  python3 editor/tools/presenter_geom.py editor/public/today/presenter.webm editor/public/today/geom.json
"""
import json, subprocess, sys, tempfile, os
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip() or 10)
res = []
with tempfile.TemporaryDirectory() as d:
    for i in range(7):
        t = dur * (i + 1) / 8
        f = os.path.join(d, f"{i}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-c:v", "libvpx-vp9", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", "-pix_fmt", "rgba", f], check=True)
        im = Image.open(f); A = np.array(im.getchannel("A")) > 128
        rows = np.where(A.any(1))[0]
        if len(rows) == 0 or A.all():
            continue
        top = int(rows[0])
        def span(y):
            xs = np.where(A[min(y, A.shape[0] - 1)])[0]; return (xs.min(), xs.max()) if len(xs) else (0, 0)
        hx = span(top + 120); hw = max(1, hx[1] - hx[0])
        sh = next((y for y in range(top + 120, A.shape[0]) if (lambda s: s[1] - s[0])(span(y)) > 1.6 * hw), A.shape[0] - 1)
        chin = sh - 40
        res.append((im.width, im.height, top, top + 0.45 * (chin - top), (hx[0] + hx[1]) / 2))
if not res:
    sys.exit("no alpha in the presenter video")
m = np.median(np.array(res), 0)
g = {"w": int(m[0]), "h": int(m[1]), "headTop": int(m[2]), "eyeY": int(m[3]), "faceX": int(m[4])}
json.dump(g, open(out, "w")); print(json.dumps(g))
