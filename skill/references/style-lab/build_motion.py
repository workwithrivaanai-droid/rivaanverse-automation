#!/usr/bin/env python3
"""Reel style lab v2: MOTION (2026-12-06). User: a held scene must never be stale - every scene needs highlights /
micro-animations timed to the voice (marker sweeps, counters, stamps, zooms), and never a raw paragraph.
Each page plays the real voice for its section and animates on the spoken words.
  python3 build_motion.py -> scenes/m01.html, m03.html, motion.html
  open with ?t=1.5 to freeze at 1.5 s (frame checks); click anywhere to replay with sound.
"""
import json, pathlib, re, sys
sys.argv = [sys.argv[0]]
import build_scenes as B  # reuses the approved glass CSS, header, window and presenter card

OUT = B.OUT; A = B.A
WORDS = json.load(open(pathlib.Path.home() / "Desktop/thoda-hustle/rivaanverse-autopilot/editor/public/today/words_cut.json"))
KEYS = {"free", "localai", "gpu", "mit", "50,000", "stars", "laptop", "chatgpt", "github"}

MOTION_CSS = """
.cap{transition:none}
.vp{position:relative;overflow:hidden;border-radius:18px}
.cam{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.mk{position:absolute;background:#e41620;mix-blend-mode:screen;transform-origin:0 50%;transform:scaleX(0);border-radius:6px}
.stamp{position:absolute;z-index:7;font:900 54px Inter,sans-serif;letter-spacing:.02em;padding:14px 30px;border-radius:16px;white-space:nowrap;opacity:0}
.stamp.o{color:#fff;border:4px solid #fff;background:rgba(12,12,14,.55);backdrop-filter:blur(10px)}
.stamp.f{color:#fff;background:#e41620;border:4px solid #e41620}
.ul{position:absolute;left:0;right:0;bottom:-4px;height:5px;background:#e41620;transform-origin:0 50%;transform:scaleX(0);border-radius:3px}
.ghbtn{display:flex;align-items:center;height:62px;border:1px solid #3d444d;border-radius:12px;background:#212830;color:#f0f6fc;
  font:600 26px -apple-system,'Segoe UI',Inter,sans-serif;overflow:hidden}
.ghbtn .a{display:flex;align-items:center;gap:10px;padding:0 18px;height:100%}
.ghbtn .c{display:flex;align-items:center;height:100%;padding:0 18px;border-left:1px solid #3d444d;background:#2a313c;font-variant-numeric:tabular-nums;min-width:132px;justify-content:center}
.ray{position:absolute;width:5px;height:22px;background:#e41620;border-radius:3px;opacity:0}
.pill{position:absolute;z-index:7;display:flex;align-items:center;gap:16px;padding:20px 34px;border-radius:999px;font:600 36px Inter,sans-serif;color:#fff;white-space:nowrap;opacity:0;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(26px) saturate(120%) brightness(1.08);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 30px 60px rgba(0,0,0,.5)}
.pill.red{border-color:rgba(228,22,32,.85)}
.pill .d{width:12px;height:12px;border-radius:50%;background:#e41620}
.prow{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:22px;z-index:7}
.prow .pill{position:relative}
.play{position:absolute;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;font:700 40px Inter;color:#fff;background:rgba(0,0,0,.55);cursor:pointer}
"""

ENGINE = """<script>
const DUR=%DUR%, WORDS=%WORDS%, KEYS=new Set(%KEYS%);
const LIST=[]; const EASE='cubic-bezier(.2,.8,.2,1)';
const RISE=[{transform:'translateY(70px)',opacity:0,filter:'blur(10px)'},{transform:'none',opacity:1,filter:'blur(0)'}]; // [selector, keyframes, at, dur, easing]
function A(sel,kf,at,dur,ease){LIST.push([sel,kf,at,dur,ease||'cubic-bezier(.2,.9,.25,1.15)'])}
%TIMELINE%
const anims=[];
for(const [sel,kf,at,dur,ease] of LIST) document.querySelectorAll(sel).forEach(el=>{
  const a=el.animate(kf,{delay:at*1000,duration:dur*1000,fill:'both',easing:ease}); a.pause(); anims.push(a);});
const cap=document.querySelector('.cap');
function render(t){
  for(const a of anims) a.currentTime=Math.max(0,t*1000);
  let w=null; for(let i=0;i<WORDS.length;i++){const nx=WORDS[i+1]?WORDS[i+1].s:WORDS[i].e+.3; if(t>=WORDS[i].s-.04&&t<nx-.04){w=WORDS[i];break;}}
  if(cap){ if(w){const txt=w.w.replace(/[.,!?;:]+$/,''); cap.textContent=txt;
      cap.style.color=KEYS.has(txt.toLowerCase())?'#e41620':'#fff';} else cap.textContent=''; }
  if(window.onT) onT(t);
}
const q=new URLSearchParams(location.search), freeze=q.get('t');
const au=document.getElementById('au');
if(freeze!==null){ render(+freeze); document.querySelector('.play')?.remove(); }
else{
  let t0=null, playing=false;
  function loop(){ const t=playing?au.currentTime:((performance.now()-t0)/1000)%(DUR+1); render(Math.min(t,DUR)); requestAnimationFrame(loop);}
  t0=performance.now(); requestAnimationFrame(loop);
  document.querySelector('.play').onclick=()=>{document.querySelector('.play').style.display='none';playing=true;au.currentTime=0;au.play();};
  au.onended=()=>{playing=false;t0=performance.now()-DUR*1000; document.querySelector('.play').style.display='flex';};
  addEventListener('click',e=>{ if(playing){au.currentTime=0;au.play();} });
}
</script>"""


def mpage(n, title, body, t0, t1, timeline, audio):
    words = [{"w": w["w"].replace("localai", "LocalAI"), "s": round(w["s"] - t0, 3), "e": round(w["e"] - t0, 3)}
             for w in WORDS if t0 - 0.01 <= w["s"] < t1]
    for i in range(len(words) - 1, 0, -1):  # join ",000" / "-line" tokens
        if words[i]["w"][0] in ",-":
            words[i - 1]["w"] += words[i]["w"]; words[i - 1]["e"] = words[i]["e"]; del words[i]
    eng = (ENGINE.replace("%DUR%", str(round(t1 - t0, 2))).replace("%WORDS%", json.dumps(words))
           .replace("%KEYS%", json.dumps(sorted(KEYS))).replace("%TIMELINE%", timeline))
    pres = (f'<div class="card"><div class="room"></div><div class="edge"></div></div><img class="pres" src="{A}presenter.png">')
    html = f"""<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>
<style>{B.CSS.replace('%GRAIN%', B.GRAIN).replace('%A%', A)}{MOTION_CSS}</style></head><body>
{body}{pres}<div class="cap"></div><div class="grain"></div><div class="tag">M{n:02d}</div>
<div class="play">&#9654; tap to play with voice</div><audio id="au" src="{A}{audio}" preload="auto"></audio>
{eng}{B.FIT.replace('s(\\d+)', 'm(\\d+)').replace("'s'+", "'m'+").replace('%TOTAL%', '3')}</body></html>"""
    (OUT / f"m{n:02d}.html").write_text(html)
    return n, title


def hd_ul(sans, pre, red, post):
    return (f'<div class="hd"><div class="s">{sans}</div><div class="i">{pre}<span class="r" style="position:relative;display:inline-block">'
            f'{red}<i class="ul"></i></span>{post}</div></div>')


S = 816 / 1260  # home_hero.png shown 816 px wide inside the window
def box(x0, y0, x1, y1, pad=6):
    return f"left:{x0*S-pad:.0f}px;top:{y0*S-pad:.0f}px;width:{(x1-x0)*S+2*pad:.0f}px;height:{(y1-y0)*S+2*pad:.0f}px"

pages = []

# ---------- M01 HOOK: the real homepage headline, big, with marker sweeps on the spoken words ----------
m01 = (hd_ul('Your own ChatGPT-style AI', 'on a laptop, ', 'free', '')
  + f'<img class="ghost" src="{A}localai.svg" style="width:560px;left:-140px;top:360px;opacity:.20;border-radius:90px">'
  + f'''<div class="glass win" id="w1" style="left:110px;top:420px;width:860px"><div class="bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i>
  <div class="url">localai.io</div></div><div class="body"><div class="vp" style="height:440px">
  <div class="cam" id="cam1"><img src="{A}home_hero.png" style="width:816px;display:block">
    <i class="mk" id="mk1" style="{box(80,372,800,482)}"></i>
    <i class="mk" id="mk2" style="{box(80,522,797,618)}"></i>
    <i class="mk" id="mk3" style="{box(80,650,672,748)}"></i>
  </div></div></div></div>
  <div class="prow" style="top:1010px"><div class="pill red" id="p1"><i class="d"></i>No GPU needed</div></div>''')
tl1 = """
A('#w1',[{transform:'translateY(70px) scale(.94)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'blur(0)'}],0,.45);
A('#cam1',[{transform:'translate(-30px,-236px) scale(1.30)'},{transform:'translate(-40px,-262px) scale(1.37)'}],0,4.08,'linear');
A('.hd .ul',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],.5,.3,'ease-out');
A('#mk1',[{transform:'scaleX(0)',opacity:.85},{transform:'scaleX(1)',opacity:.85}],1.12,.4,'ease-out');
A('#mk2',[{transform:'scaleX(0)',opacity:.85},{transform:'scaleX(1)',opacity:.85}],2.36,.3,'ease-out');
A('#mk3',[{transform:'scaleX(0)',opacity:.85},{transform:'scaleX(1)',opacity:.85}],2.6,.3,'ease-out');
A('#mk1',[{opacity:.85},{opacity:.0}],2.36,.25,'ease-out');
A('#p1',RISE,3.22,.5,EASE);
"""
pages.append(mpage(1, "Hook: headline + marker sweeps", m01, 0, 4.08, tl1, "aud_s01.mp3"))

# ---------- M03 GITHUB: stamps on MIT / free, zoom to the Star button, count 0 -> 50,700, star fills red ----------
rays = "".join(f'<i class="ray" style="left:33px;top:20px;transform:rotate({a}deg) translateY(-46px)"></i>' for a in range(0, 360, 45))
m03 = (hd_ul('MIT licensed, free', 'over ', '50 thousand', ' stars')
  + f'<img class="ghost mono" src="{A}github.svg" style="width:520px;left:580px;top:330px;opacity:.14">'
  + f'''<div class="glass win" id="w3" style="left:110px;top:430px;width:860px"><div class="bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i>
  <div class="url">github.com/mudler/LocalAI</div></div><div class="body"><div class="vp" style="height:540px">
  <div class="cam" id="cam3" style="width:816px">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 6px 22px">
      <img src="{A}gh_name.png" style="height:64px">
      <div style="display:flex;gap:14px;align-items:center">
        <img src="{A}gh_fork.png" style="height:62px">
        <div class="ghbtn" id="star"><div class="a" style="position:relative">
          <svg id="sic" width="30" height="30" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"
            fill="none" stroke="#9198a1" stroke-width="1.8" stroke-linejoin="round"/></svg>{rays}Star</div><div class="c" id="cnt">0</div></div>
      </div></div>
    <img src="{A}gh_about.png" style="width:100%;display:block;border-radius:18px;border:1px solid rgba(255,255,255,.06)">
  </div></div></div></div>
  <div class="prow" style="top:1110px"><div class="pill" id="pMIT"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/></svg>MIT license</div><div class="pill red" id="pFREE"><i class="d"></i>Completely free</div></div>''')
tl3 = """
A('#w3',[{transform:'translateY(70px) scale(.94)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'blur(0)'}],0,.45);
A('#pMIT',RISE,.24,.5,EASE);
A('#pFREE',RISE,1.48,.5,EASE);
A('#cam3',[{transform:'none'},{transform:'translate(-1292px,127px) scale(2.5)'}],2.24,.6,'cubic-bezier(.6,0,.2,1)');
A('.hd .ul',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],3.04,.3,'ease-out');
A('#sic path',[{fill:'none',stroke:'#9198a1'},{fill:'#e41620',stroke:'#e41620'}],3.6,.12,'linear');
A('#sic',[{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(1)'}],3.6,.3,'ease-out');
A('.ray',[{opacity:0,scale:'1 .2'},{opacity:1,scale:'1 1'},{opacity:0,scale:'1 .4'}],3.6,.45,'ease-out');
const cnt=document.getElementById('cnt');
window.onT=t=>{const p=Math.min(1,Math.max(0,(t-2.84)/0.8)), e=1-Math.pow(1-p,3);
  cnt.textContent=Math.round(50700*e).toLocaleString('en-US'); cnt.style.color=p>=1?'#ff4d55':'#f0f6fc';};
"""
pages.append(mpage(3, "GitHub: stamps + star counter", m03, 7.18, 11.3, tl3, "aud_s03.mp3"))

(OUT / "motion.html").write_text("""<!doctype html><html><head><meta charset="utf-8"><title>Reel lab v2: motion</title>
<style>body{background:#111;color:#ddd;font:15px Inter,sans-serif;margin:24px}a{color:#fff;font-size:20px;display:block;margin:12px 0}</style></head>
<body><h1>Reel lab v2: motion scenes</h1><p>Open one, tap to play with the voice. Arrow keys switch scenes.</p>"""
  + "".join(f'<a href="m{n:02d}.html">M{n:02d} {t}</a>' for n, t in pages) + "</body></html>")
print("ok", pages)
