#!/usr/bin/env python3
"""LOCKED reel cover (approved 2026-12-04, "logo cover"; 2026-12-06 v2: the two side tiles are GLASS with WHITE logos and the
red box has no glow; the dot grid + red glow behind the head + logo-colour glow stay, user: "looks good use this"): dark dot grid, a big REAL logo at the top, the presenter in the
middle (smiling, eyes open) between two tilted app-icon tiles with real logos, and two lines of big uppercase text, the
second in a red box. Everything important sits inside the 3:4 profile-grid crop (y 240-1680).

Rendered as HTML by headless Chrome (sharp text, real SVG logos).

  make_cover.py --face-video presenter.webm --face-time 12.4 \
      --top-logo amazon_white.svg [--top-name "Claude"] \
      --left-tile google_g.svg [--left-bg "#ffffff"] --right-tile aws_white.svg [--right-bg "#232F3E"] \
      --line1 "1.1 Trillion Params" --line2 "Mostly Asleep" --out out/today/cover.png
  (or --face-png me.png: a transparent cut-out of the presenter)

Logos: official SVG/PNG files only (Wikimedia Commons originals, press kits). On the dark background recolor dark
wordmarks to white and keep the brand accent. --top-name adds a wordmark next to an icon-only logo (e.g. the Claude
spark + "Claude").
"""
import argparse, html, os, shutil, subprocess, sys, tempfile
from PIL import Image

PINK = "#D7141F"  # 2026-12-05: red accent (was pink #FF2E63), matching the reels

TEMPLATE = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@800;900&display=block" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;background:#0A0A0B;overflow:hidden;position:relative;font-family:Inter,sans-serif}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,0.10) 1.8px,transparent 2px);background-size:28px 28px}
.glow{position:absolute;inset:0;background:radial-gradient(ellipse 60% 30% at 50% 42%,rgba(215,20,31,0.30) 0%,transparent 70%),radial-gradient(ellipse 50% 25% at 50% 20%,__ACCENT__ 0%,transparent 70%)}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse 90% 60% at 50% 45%,transparent 50%,rgba(0,0,0,0.7) 100%)}
.top{position:absolute;top:290px;left:0;right:0;height:200px;display:flex;align-items:center;justify-content:center;gap:28px}
.top img{height:185px;width:auto;max-width:760px;object-fit:contain;filter:drop-shadow(0 8px 30px rgba(0,0,0,.6))}
.top .icon{height:150px;width:150px}
.top span{font-weight:800;font-size:150px;color:#fff;letter-spacing:-4px;line-height:1}
.me{position:absolute;top:440px;left:50%;transform:translateX(-50%);width:1120px;z-index:2;
  -webkit-mask-image:linear-gradient(180deg,#000 66%,transparent 90%);mask-image:linear-gradient(180deg,#000 66%,transparent 90%)}
.tile{position:absolute;width:250px;height:250px;border-radius:52px;display:flex;align-items:center;justify-content:center;overflow:hidden;
  background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(26px) saturate(120%) brightness(1.08);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 40px 80px rgba(0,0,0,.55)}
.tile img{filter:brightness(0) invert(1)}
.tile img{width:62%;height:62%;object-fit:contain}
.t1{left:40px;top:690px;z-index:1;background:__LBG__;transform:rotate(-9deg)}
.t2{right:40px;top:660px;z-index:1;background:__RBG__;transform:rotate(8deg)}
.txt{position:absolute;top:1250px;left:40px;right:40px;text-align:center;z-index:3}
.l1{font-weight:900;font-size:__L1SIZE__px;color:#fff;letter-spacing:-2px;line-height:1;text-shadow:0 6px 24px rgba(0,0,0,.8);text-transform:uppercase;white-space:nowrap}
.l2{display:inline-block;margin-top:18px;background:__PINK__;color:#fff;font-weight:900;font-size:__L2SIZE__px;letter-spacing:-1.5px;line-height:1;
  padding:10px 26px 14px;text-transform:uppercase;white-space:nowrap}
</style></head><body>
<div class="dots"></div><div class="glow"></div>
<div class="top">__TOP__</div>
<div class="tile t1"><img src="__LEFT__"></div>
<div class="tile t2"><img src="__RIGHT__"></div>
<img class="me" src="me.png">
<div class="vig"></div>
<div class="txt"><div class="l1">__L1__</div><div class="l2">__L2__</div></div>
</body></html>"""


def fit(text, base, limit):
    """Shrink the font so one uppercase line fits ~1000 px (Inter 900 uppercase averages ~0.58 em per character)."""
    return int(min(base, limit / max(1, 0.58 * len(text))))


def face_from_video(video, t, out):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-c:v", "libvpx-vp9", "-ss", str(t), "-i", video, "-frames:v", "1",
                    "-pix_fmt", "rgba", out], check=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--face-video"); p.add_argument("--face-time", type=float, default=0.5); p.add_argument("--face-png")
    p.add_argument("--top-logo", required=True); p.add_argument("--top-name", default="")
    p.add_argument("--left-tile", required=True); p.add_argument("--left-bg", default="#ffffff")
    p.add_argument("--right-tile", required=True); p.add_argument("--right-bg", default="#1b1b1f")
    p.add_argument("--accent", default="rgba(255,153,0,0.18)", help="soft glow behind the top logo, in the brand's color")
    p.add_argument("--line1", required=True); p.add_argument("--line2", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args()

    d = tempfile.mkdtemp(prefix="cover_")
    raw = os.path.join(d, "raw.png")
    if a.face_png:
        shutil.copy(a.face_png, raw)
    elif a.face_video:
        face_from_video(a.face_video, a.face_time, raw)
    else:
        sys.exit("give --face-video (+ --face-time) or --face-png")
    im = Image.open(raw).convert("RGBA")
    bb = im.getbbox() or (0, 0, im.width, im.height)
    if im.getchannel("A").getextrema()[0] == 255:
        sys.exit("the face frame has no transparency: use the transparent HeyGen webm or a cut-out PNG")
    # 2026-12-05 (user: "my picture should be zoomed in, logos can sit a little behind me"): crop around the FACE, not the
    # whole cut-out (a mic arm or chair in the alpha made the face tiny). Head width sets the zoom.
    import numpy as np
    A = np.array(im.getchannel("A")) > 128
    rows = np.where(A.any(1))[0]; top = int(rows[0])
    def span(y):
        xs = np.where(A[min(y, A.shape[0] - 1)])[0]
        return (int(xs.min()), int(xs.max())) if len(xs) else (0, 0)
    # head width: narrowest solid span in the first rows below the top of the head (ignores thin mic arms by taking the
    # widest CONTIGUOUS run that contains the head centre)
    def head_run(y):
        xs = np.where(A[min(y, A.shape[0] - 1)])[0]
        if not len(xs): return (0, 0)
        runs = np.split(xs, np.where(np.diff(xs) > 3)[0] + 1)
        r = max(runs, key=len); return (int(r[0]), int(r[-1]))
    hl, hr = head_run(top + int(0.12 * im.height))
    hw = max(40, hr - hl); cx = (hl + hr) / 2
    x0, x1 = int(cx - 1.95 * hw), int(cx + 1.95 * hw)
    y0, y1 = int(top - 0.22 * hw), int(top + 3.6 * hw)
    canvas = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
    canvas.paste(im.crop((max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1))), (max(0, -x0), max(0, -y0)))
    canvas.save(os.path.join(d, "me.png"))

    names = {}
    for key, path in (("top", a.top_logo), ("left", a.left_tile), ("right", a.right_tile)):
        ext = os.path.splitext(path)[1] or ".png"
        names[key] = f"{key}{ext}"
        shutil.copy(path, os.path.join(d, names[key]))

    s1, s2 = fit(a.line1, 92, 1000), fit(a.line2, 92, 900)
    if min(s1, s2) < 66:
        sys.exit(f"cover text too long for big type (line 1 max ~22 characters, line 2 max ~19): {a.line1!r} / {a.line2!r}")
    top = f'<img class="{"icon" if a.top_name else ""}" src="{names["top"]}">'
    if a.top_name:
        top += f"<span>{html.escape(a.top_name)}</span>"
    page = (TEMPLATE.replace("__TOP__", top).replace("__LEFT__", names["left"]).replace("__RIGHT__", names["right"])
            .replace("__LBG__", a.left_bg).replace("__RBG__", a.right_bg).replace("__ACCENT__", a.accent)
            .replace("__PINK__", PINK).replace("__L1__", html.escape(a.line1)).replace("__L2__", html.escape(a.line2))
            .replace("__L1SIZE__", str(s1)).replace("__L2SIZE__", str(s2)))
    with open(os.path.join(d, "cover.html"), "w") as f:
        f.write(page)

    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    if not chrome:
        sys.exit("no Chrome/Chromium found")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=8000",
                    "--window-size=1080,1920", f"--screenshot={os.path.abspath(a.out)}", f"file://{d}/cover.html"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out = Image.open(a.out)
    if out.size != (1080, 1920):
        sys.exit(f"cover has the wrong size {out.size}")
    # 3:4 grid-crop preview next to the cover, for the visual check
    prev = os.path.splitext(a.out)[0] + "_check.png"
    sheet = Image.new("RGB", (540 + 20 + 360, 960), (30, 30, 30))
    sheet.paste(out.convert("RGB").resize((540, 960)), (0, 0))
    sheet.paste(out.convert("RGB").crop((0, 240, 1080, 1680)).resize((360, 480)), (560, 0))
    sheet.save(prev)
    print(f"cover: {a.out}  (check: {prev})")


if __name__ == "__main__":
    main()
