#!/usr/bin/env python3
"""Reel style lab v1 (2026-12-06): today's LocalAI reel, one static 1080x1920 frame per situation.
New look (user, 2026-12-06): no gradients / glow / "AI-generated" feel; GLASS cards; carousel v2 tone
(charcoal + film grain, sans line + red italic serif line, monochrome logos, red only as the spark); REAL pages.
  python3 build_scenes.py  ->  scenes/s01.html ... + scenes/index.html
"""
import os, pathlib

OUT = pathlib.Path(__file__).parent / "scenes"
OUT.mkdir(exist_ok=True)
A = "../assets/"

GRAIN = ("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>"
         "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/>"
         "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter>"
         "<rect width='100%' height='100%' filter='url(%23n)'/></svg>")

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#0c0c0e}
body{font-family:Inter,sans-serif;color:#f2f2f0;position:relative}
.grain{position:absolute;inset:0;background-image:url("%GRAIN%");opacity:.06;pointer-events:none;z-index:50}
/* header: sans line + italic serif line (red only on the key word) */
.hd{position:absolute;left:0;right:0;top:150px;text-align:center;z-index:5}
.hd .s{font-weight:800;font-size:58px;letter-spacing:-.02em;line-height:1.05}
.hd .i{font-family:'Instrument Serif',serif;font-style:italic;font-size:78px;line-height:1.05;color:#d9d9d6;margin-top:6px}
.r{color:#e41620}
/* the faint shape behind the glass, so the blur has something to bend (no gradients) */
.ghost{position:absolute;z-index:1;opacity:.22;filter:grayscale(1) brightness(1.5)}
/* GLASS */
.glass{position:absolute;z-index:3;border-radius:34px;background:rgba(255,255,255,.06);
  border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(26px) saturate(120%) brightness(1.08);-webkit-backdrop-filter:blur(26px) saturate(120%) brightness(1.08);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -1px 0 rgba(255,255,255,.04),0 40px 80px rgba(0,0,0,.55)}
.win .bar{display:flex;align-items:center;gap:14px;padding:22px 26px 18px}
.win .dot{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.18)}
.win .url{margin-left:14px;flex:1;font:500 24px 'JetBrains Mono',monospace;color:rgba(255,255,255,.62);
  background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 18px}
.win .body{padding:0 22px 22px}
.win img.shot{display:block;width:100%;border-radius:18px;border:1px solid rgba(255,255,255,.06)}
.ring{position:absolute;border:3px solid #e41620;border-radius:14px;z-index:6}
.mono{filter:brightness(0) invert(1)}
.lbl{font:600 22px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.5)}
/* presenter card */
.card{position:absolute;left:66px;right:66px;top:1405px;bottom:0;border-radius:46px 46px 0 0;overflow:hidden;z-index:8;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
.card .room{position:absolute;inset:0;background:url(%A%room.png) center 38%/cover}
.card .edge{position:absolute;inset:0;border-radius:46px 46px 0 0;border:1px solid rgba(255,255,255,.16);border-bottom:0;z-index:3;pointer-events:none}
.pres{position:absolute;z-index:9;width:1220px;left:50%;transform:translateX(-50%);top:1262px;
  clip-path:inset(0 133px 0 133px)}
.cap{position:absolute;left:0;right:0;top:1268px;text-align:center;z-index:12;font-weight:800;font-size:58px;letter-spacing:-.01em;
  text-shadow:0 2px 18px rgba(0,0,0,.6)}
.tag{position:absolute;right:30px;top:24px;z-index:60;font:700 20px 'JetBrains Mono',monospace;color:rgba(255,255,255,.35)}
"""


# Opened in a normal browser window: scale the 1080x1920 frame to fit the window (Instagram 9:16), centred on black,
# with arrow keys to step through the scenes. At exactly 1080x1920 (the screenshot pass) nothing changes.
FIT = """<script>(function(){
const n=+location.pathname.match(/s(\\d+)\\.html/)[1];
addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;
  const m=n+k;if(m>=1&&m<=%TOTAL%)location.href='s'+String(m).padStart(2,'0')+'.html';});
function fit(){const W=innerWidth,H=innerHeight;if(W===1080&&H===1920)return;
  const s=Math.min(W/1080,H/1920);const d=document.documentElement,b=document.body;
  d.style.cssText='width:100vw;height:100vh;overflow:hidden;background:#000';
  b.style.transformOrigin='0 0';b.style.transform='scale('+s+')';
  b.style.position='absolute';b.style.left=((W-1080*s)/2)+'px';b.style.top=((H-1920*s)/2)+'px';}
fit();addEventListener('resize',fit);})();</script>"""


def page(n, title, body, card=True, cap=""):
    pres = (f'<div class="card"><div class="room"></div><div class="edge"></div></div>'
            f'<img class="pres" src="{A}presenter.png">') if card else ""
    capd = f'<div class="cap">{cap}</div>' if cap else ""
    html = f"""<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>
<style>{CSS.replace('%GRAIN%', GRAIN).replace('%A%', A)}</style></head><body>
{body}{pres}{capd}<div class="grain"></div><div class="tag">S{n:02d}</div>{FIT}</body></html>"""
    (OUT / f"s{n:02d}.html").write_text(html)
    return n, title


def hd(sans, serif):
    return f'<div class="hd"><div class="s">{sans}</div><div class="i">{serif}</div></div>'


def win(url, inner, x, y, w):
    return (f'<div class="glass win" style="left:{x}px;top:{y}px;width:{w}px"><div class="bar"><i class="dot"></i><i class="dot"></i>'
            f'<i class="dot"></i><div class="url">{url}</div></div><div class="body">{inner}</div></div>')


ICON = {
 "chat": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 "image": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
 "mic": '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
 "video": '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
 "cpu": '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
}


def icon(k, px=64, col="#f2f2f0"):
    return (f'<svg width="{px}" height="{px}" viewBox="0 0 24 24" fill="none" stroke="{col}" stroke-width="1.6" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICON[k]}</svg>')


scenes = []

# S01 hook: the real homepage, framed in glass
scenes.append(page(1, "Hook: real homepage",
  hd('Your own ChatGPT-style AI', 'on a laptop, <span class="r">free</span>')
  + f'<img class="ghost" src="{A}localai.svg" style="width:560px;left:-120px;top:330px;opacity:.20">'
  + win('localai.io', f'<img class="shot" src="{A}home_hero.png">', 195, 400, 690), cap="This"))

# S02 name reveal
scenes.append(page(2, "Name reveal",
  hd("It's called LocalAI", 'an <span class="r">open source</span> AI engine')
  + f'<img class="ghost" src="{A}localai.svg" style="width:520px;left:520px;top:330px;opacity:.16;border-radius:90px">'
  + f'''<div class="glass" style="left:240px;top:470px;width:600px;height:600px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">
  <img src="{A}localai.svg" style="width:250px;border-radius:44px">
  <div style="font-weight:800;font-size:82px;letter-spacing:-.03em">LocalAI</div>
  <div class="lbl">mudler / LocalAI</div></div>''', cap="LocalAI"))

# S03 GitHub proof: real buttons + real About panel, red ring on the star count
scenes.append(page(3, "Proof: real GitHub page",
  hd('MIT licensed, free', 'over <span class="r">50 thousand</span> stars')
  + f'<img class="ghost mono" src="{A}github.svg" style="width:520px;left:560px;top:330px;opacity:.14">'
  + win('github.com/mudler/LocalAI', f'''
  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 6px 22px">
    <img src="{A}gh_name.png" style="height:64px"><div style="display:flex;gap:14px;position:relative">
    <img src="{A}gh_fork.png" style="height:62px"><img src="{A}gh_star.png" style="height:62px;position:relative">
    <div class="ring" style="right:-9px;top:-9px;width:211px;height:80px"></div></div></div>
  <img class="shot" src="{A}gh_about.png">''', 110, 430, 860), cap="stars"))

# S04 what it runs: glass tiles, red spark = CPU alone
tiles = "".join(f'''<div class="glass" style="position:relative;height:200px;display:flex;flex-direction:column;justify-content:center;
  padding:0 40px;gap:18px">{icon(k,58)}<div style="font-weight:700;font-size:44px">{t}</div></div>'''
  for k, t in [("chat", "Chat"), ("image", "Images"), ("mic", "Speech"), ("video", "Video")])
scenes.append(page(4, "What it runs",
  hd('Runs open models', '<span class="r">CPU alone</span> is enough')
  + f'<img class="ghost" src="{A}localai.svg" style="width:600px;left:-170px;top:640px;opacity:.18;border-radius:100px">'
  + f'''<div style="position:absolute;left:110px;right:110px;top:450px;display:grid;grid-template-columns:1fr 1fr;gap:26px;z-index:3">{tiles}</div>
  <div class="glass" style="left:110px;right:110px;top:906px;height:150px;display:flex;align-items:center;gap:30px;padding:0 40px">
   {icon("cpu",64,"#e41620")}<div style="font-weight:700;font-size:44px">Works on a <span class="r">CPU alone</span></div></div>''',
  cap="video"))

# S05 faster with a GPU: monochrome real logos in glass
logos = "".join(f'<div class="glass" style="position:relative;height:170px;display:flex;align-items:center;justify-content:center">'
                f'<img class="mono" src="{A}{n}.svg" style="height:{h}px;transform:scale({k})"></div>'
                for n, h, k in [("nvidia", 70, 1.15), ("amd", 70, 2.6), ("intel", 70, 1.6), ("apple", 76, 1)])
scenes.append(page(5, "GPU vendors",
  hd('Faster with a GPU', 'from <span class="r">any</span> of these')
  + f'<div style="position:absolute;left:110px;right:110px;top:500px;display:grid;grid-template-columns:1fr 1fr;gap:26px;z-index:3">{logos}</div>'
  + f'<div style="position:absolute;left:0;right:0;top:920px;text-align:center;z-index:3" class="lbl">optional &middot; not required</div>',
  cap="Intel"))

# S06 drop-in API: one changed line
scenes.append(page(6, "One line of code",
  hd('Change one line', 'the <span class="r">base URL</span>')
  + f'''<div style="position:absolute;left:0;right:0;top:430px;display:flex;justify-content:center;gap:40px;align-items:center;z-index:3">
   <img class="mono" src="{A}openai.svg" style="height:70px;opacity:.85"><span class="lbl">and</span>
   <img class="mono" src="{A}anthropic.svg" style="height:56px;opacity:.85"></div>
  <div class="glass" style="left:90px;right:90px;top:580px;padding:46px 44px;font:500 33px/1.8 'JetBrains Mono',monospace">
   <div class="lbl" style="margin-bottom:22px">your_app.py</div>
   <div style="color:rgba(255,255,255,.4);text-decoration:line-through;text-decoration-color:rgba(228,22,32,.8)">base_url = "https://api.openai.com/v1"</div>
   <div>base_url = "<span style="color:#fff;border-bottom:3px solid #e41620">http://localhost:8080/v1</span>"</div>
   <div style="color:rgba(255,255,255,.4);margin-top:18px"># everything else stays the same</div></div>''',
  cap="localhost"))

# S07 install: the real one-line command from localai.io
scenes.append(page(7, "Install (Linux / Mac)",
  hd('Super simple install', 'Linux or <span class="r">Mac</span>')
  + f'''<div style="position:absolute;left:0;right:0;top:450px;display:flex;justify-content:center;gap:50px;z-index:3">
   <img class="mono" src="{A}linux.svg" style="height:80px"><img class="mono" src="{A}apple.svg" style="height:80px"></div>
  <div class="glass" style="left:90px;right:90px;top:600px;padding:34px 40px">
   <div class="lbl" style="margin-bottom:24px">terminal</div>
   <div style="font:500 29px/1.9 'JetBrains Mono',monospace;white-space:nowrap"><span class="r">$</span> curl -sSL https://localai.io/install.sh | sh<br>
   <span class="r">$</span> local-ai run</div></div>
  <div style="position:absolute;left:90px;right:90px;top:930px;z-index:3"><div class="lbl" style="margin-bottom:14px">the same line on localai.io</div>
   <img src="{A}home_curl.png" style="width:100%;border-radius:16px;border:1px solid rgba(255,255,255,.1)"></div>''',
  cap="command"))

# S08 Windows: the real download options from the docs
scenes.append(page(8, "Windows",
  hd('On Windows', 'same <span class="r">page</span>')
  + win('localai.io/basics/getting_started', f'<div class="lbl" style="padding:10px 8px 18px">other systems</div><img class="shot" src="{A}qs_mac.png" style="width:66%;opacity:.45;margin-bottom:18px"><div style="position:relative"><img class="shot" src="{A}qs_windows.png"><div class="ring" style="inset:-10px"></div></div>', 110, 470, 860), cap="Windows"))

# S09 open localhost: the real 4-step quickstart
scenes.append(page(9, "Open localhost:8080",
  hd('Open localhost 8080', 'pick a model, <span class="r">chat</span>')
  + win('localai.io &middot; quickstart', f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px"><img class="shot" src="{A}qs_step2.png"><img class="shot" src="{A}qs_step3.png"></div>', 90, 440, 900), cap="chatting"))

# S10 full-screen punch-in (no card)
scenes.append(page(10, "Punch-in close-up",
  f'''<div style="position:absolute;inset:0;background:url({A}room.png) center/cover;filter:blur(6px) brightness(.75);transform:scale(1.05)"></div>
  <img src="{A}presenter.png" style="position:absolute;height:1650px;left:50%;top:330px;transform:translateX(-50%);z-index:2">''',
  card=False, cap="Here's the <span class='r'>best part</span>"))

# S11 CTA
scenes.append(page(11, "CTA",
  hd('Want the link?', 'comment <span class="r">below</span>')
  + f'''<div class="glass" style="left:150px;right:150px;top:500px;height:520px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px">
   <div class="lbl">comment</div>
   <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:150px;line-height:1;color:#e41620">LOCALAI</div>
   <div style="font-size:34px;color:rgba(255,255,255,.65)">and I'll send you the link</div></div>''',
  cap="LOCALAI"))

# ---------------- FOOTAGE SITUATIONS (yesterday's Pillowfort reel, real Google Labs clips) ----------------
P = A + "pf/"


def vid(name, style="", pos="center"):
    """real product footage, silent, looping (the export seeks it frame by frame later)"""
    return (f'<video src="{P}{name}.mp4" poster="{P}{name}.jpg" muted autoplay loop playsinline '
            f'style="display:block;width:100%;object-fit:cover;object-position:{pos};border-radius:18px;'
            f'border:1px solid rgba(255,255,255,.06);{style}"></video>')


def chip(t, red=False):
    c = "border-color:rgba(228,22,32,.9);color:#fff" if red else ""
    return (f'<span class="glass" style="position:relative;display:inline-block;border-radius:999px;padding:16px 30px;'
            f'font-weight:600;font-size:32px;{c}">{t}</span>')


FOOT0 = len(scenes) + 1

# S12 hero footage: the product itself, big, in a glass frame
scenes.append(page(12, "Footage: hero clip",
  hd("Google's new tool", 'builds a game from a <span class="r">prompt</span>')
  + win('labs.google.com/pillowfort', vid("pf_game", "height:520px"), 70, 440, 940)
  + f'''<div style="position:absolute;left:0;right:0;top:1105px;display:flex;justify-content:center;gap:16px;z-index:4">
     {chip('<img class="mono" src="' + P + 'google_g.svg" style="height:26px;vertical-align:-4px;margin-right:10px">Google Labs')}{chip('Pillowfort')}</div>''',
  cap="Pillowfort"))

# S13 full-bleed footage behind the presenter card (no gradient scrim: flat dim + glass title bar)
scenes.append(page(13, "Footage: full-bleed",
  f'''<video src="{P}pf_hoard.mp4" poster="{P}pf_hoard.jpg" muted autoplay loop playsinline
      style="position:absolute;left:0;top:0;width:1080px;height:1500px;object-fit:cover;object-position:50% 50%;z-index:1;filter:brightness(.78)"></video>
  <div class="glass" style="left:90px;right:90px;top:120px;padding:30px 40px;text-align:center">
    <div style="font-weight:800;font-size:54px">Made from one prompt</div>
    <div style="font-family:'Instrument Serif',serif;font-style:italic;font-size:66px;color:#d9d9d6">a <span class="r">real</span> playable game</div></div>''',
  cap="game"))

# S14 step 1: big serif numeral + the real prompt box
scenes.append(page(14, "Footage: step 1 (prompt)",
  hd('Step 1', 'describe your <span class="r">game</span>')
  + f'''<div style="position:absolute;left:70px;top:430px;z-index:4;font-family:'Instrument Serif',serif;font-style:italic;font-size:150px;line-height:1;color:#e41620">01</div>'''
  + win('labs.google.com/pillowfort', vid("pf_prompt", "height:420px", "50% 30%"), 70, 600, 940)
  + f'<div style="position:absolute;left:0;right:0;top:1140px;display:flex;justify-content:center;gap:16px;z-index:4">{chip("plain words")}{chip("or upload art", True)}</div>',
  cap="game"))

# S15 step 2: guided questions, real card names called out
scenes.append(page(15, "Footage: step 2 (guided questions)",
  hd('Step 2', 'it asks <span class="r">you</span> first')
  + win('labs.google.com/pillowfort', vid("pf_questions", "height:560px;transform:scale(1.35);transform-origin:50% 40%", "50% 40%")
        .replace('<video', '<div style="overflow:hidden;border-radius:18px"><video').replace('</video>', '</video></div>'), 70, 430, 940)
  + f'''<div style="position:absolute;left:70px;right:70px;top:1110px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;z-index:4">
     {chip("Mechanics")}{chip("Concept")}{chip("Player")}{chip("Style", True)}</div>''',
  cap="style"))

# S16 step 3: play and edit
scenes.append(page(16, "Footage: step 3 (play + edit)",
  hd('Step 3', 'play it, then <span class="r">edit</span>')
  + win('labs.google.com/pillowfort', vid("pf_play", "height:540px"), 70, 440, 940)
  + f'''<div style="position:absolute;left:0;right:0;top:1130px;display:flex;justify-content:center;gap:18px;z-index:4">
     {chip("&#9654;&nbsp; Play")}{chip("Edit while it updates", True)}</div>''',
  cap="editing"))

# S17 share dialog: zoom into the real dialog, ring the real button
scenes.append(page(17, "Footage: share (zoom + ring)",
  hd("When it's ready", 'share it <span class="r">your way</span>')
  + f'''<div class="glass win" style="left:150px;top:430px;width:780px"><div class="bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i>
     <div class="url">share</div></div><div class="body" style="position:relative"><div style="overflow:hidden;border-radius:18px;height:520px">
     <video src="{P}pf_share.mp4" poster="{P}pf_share.jpg" muted autoplay loop playsinline
       style="width:1900px;margin-left:-1150px;margin-top:-20px;display:block"></video></div>
     <div class="ring" style="left:4px;top:352px;width:574px;height:84px"></div></div></div>
  <div style="position:absolute;left:0;right:0;top:1100px;display:flex;justify-content:center;gap:14px;z-index:4">
     {chip("Share a link", True)}{chip("Remix")}{chip("Export a zip")}</div>''',
  cap="link"))

# S18 fine print / limits: glass rows, red only on the number
rows = "".join(f'''<div style="display:flex;justify-content:space-between;align-items:center;padding:34px 42px;
  {'border-top:1px solid rgba(255,255,255,.08);' if i else ''}"><span style="font-size:40px;color:rgba(255,255,255,.72)">{a}</span>
  <span style="font-weight:800;font-size:46px">{b}</span></div>'''
  for i, (a, b) in enumerate([("Age", '<span class="r">18+</span>'), ("AI output", "can make mistakes"), ("Generations", "weekly limit")]))
scenes.append(page(18, "Fine print / limits",
  hd("It's a preview", 'so know the <span class="r">limits</span>')
  + f'<img class="ghost" src="{P}pf_intro.jpg" style="width:700px;left:520px;top:400px;opacity:.30;border-radius:30px">'
  + f'<div class="glass" style="left:90px;right:90px;top:560px">{rows}</div>',
  cap="mistakes"))

# S19 price + availability
INDIA = ('<svg width="96" height="64" viewBox="0 0 9 6" style="border-radius:6px"><rect width="9" height="2" fill="#FF9933"/>'
         '<rect y="2" width="9" height="2" fill="#fff"/><rect y="4" width="9" height="2" fill="#138808"/>'
         '<circle cx="4.5" cy="3" r=".8" fill="none" stroke="#000080" stroke-width=".12"/></svg>')
scenes.append(page(19, "Price + availability",
  hd('Free preview', 'now open in <span class="r">India</span>')
  + f'<img class="ghost" src="{P}pf_game.jpg" style="width:760px;left:420px;top:420px;opacity:.30;border-radius:30px">'
  + f'''<div class="glass" style="left:120px;right:120px;top:540px;padding:56px 56px;display:flex;flex-direction:column;gap:40px">
     <div style="display:flex;align-items:center;justify-content:space-between"><span class="lbl">price</span>
       <span style="font-family:'Instrument Serif',serif;font-style:italic;font-size:120px;line-height:.9;color:#e41620">Free</span></div>
     <div style="height:1px;background:rgba(255,255,255,.1)"></div>
     <div style="display:flex;align-items:center;justify-content:space-between"><span class="lbl">open in</span>
       <span style="display:flex;align-items:center;gap:22px;font-weight:800;font-size:56px">{INDIA} India</span></div>
     <div style="display:flex;align-items:center;justify-content:space-between"><span class="lbl">since</span>
       <span style="font-weight:700;font-size:46px">December 3</span></div></div>''',
  cap="free"))

# S20 prompt -> result: the real prompt text, a thin red arrow, the real game
scenes.append(page(20, "Prompt to result",
  hd('One sentence in', 'a <span class="r">game</span> out')
  + f'''<div class="glass" style="left:110px;right:110px;top:420px;padding:32px 38px">
     <div class="lbl" style="margin-bottom:14px">the prompt</div>
     <div style="font-size:36px;line-height:1.35">"Make a cozy puzzle game where you play as a little sprout with a watering can, pushing rocks..."</div></div>
  <svg style="position:absolute;left:520px;top:690px;z-index:4" width="40" height="90" viewBox="0 0 40 90">
     <path d="M20 4 V80 M8 68 L20 82 L32 68" stroke="#e41620" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'''
  + win('the result', vid("pf_play", "height:330px"), 110, 790, 860),
  cap="game"))

for f in OUT.glob("s*.html"):
    f.write_text(f.read_text().replace("%TOTAL%", str(len(scenes))))

def grid(items):
    return "".join(f'<a href="s{n:02d}.html" target="_blank"><iframe src="s{n:02d}.html" scrolling="no"></iframe>'
                   f'<b>S{n:02d}</b> {t}</a>' for n, t in items)


cards = (f'<h2>A. Explainer situations (today: LocalAI)</h2><div class="g">{grid(scenes[:FOOT0-1])}</div>'
         f'<h2>B. Footage situations (yesterday: Google Pillowfort, real Google Labs clips)</h2><div class="g">{grid(scenes[FOOT0-1:])}</div>')
(OUT / "index.html").write_text(f"""<!doctype html><html><head><meta charset="utf-8"><title>Reel style lab v1 - LocalAI</title>
<style>body{{background:#111;color:#ddd;font:15px Inter,sans-serif;margin:24px}}h1{{font-weight:800;font-size:22px}}h2{{font-weight:700;font-size:17px;margin:30px 0 12px;color:#fff}}
.g{{display:flex;flex-wrap:wrap;gap:22px}}a{{color:#ddd;text-decoration:none;width:324px}}
iframe{{width:1080px;height:1920px;border:0;transform:scale(.3);transform-origin:0 0;pointer-events:none;display:block;margin-bottom:-1344px;border-radius:10px}}
b{{color:#e41620}}</style></head><body><h1>Reel style lab v1, one frame per situation</h1>
<p>Glass cards, no gradients or glow, carousel v2 tone, real pages. Click a frame to open it full size.</p>{cards}</body></html>""")
print("ok", len(scenes), "scenes ->", OUT)
