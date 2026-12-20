// STORY EDIT v6 kit (LOCKED 2026-12-20, user approved the Beal + Gemini Helium reels). Reuse for every story/news reel:
// - Times on the ORIGINAL voice timeline; the voice is sped up K=1.1 in the mix (useS() = real seconds * K).
// - Cut = hard cut + slow push; Photo = full-bleed real photo; Zoom = push-in on a REAL page crop (capture_quote.mjs) with
//   highlighter sweeps on the exact words read; Head = headline with a red box on the key words (dark=true on paper);
//   Logo = real logo pop; Counter, Strike, Check, CommentBox (word=KEYWORD); Cap = one big word at a time, key words red.
// - On full-face presenter shots put headlines at y>=1100 (chest), NEVER over the face (user, 2026-12-20).
// - Plain asset names resolve to beal/img; pass paths like "today/img/x.png" for anything else.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS, SERIF, RED, clamp01, lin, easeOut } from "./v5";

export const K = 1.1;
export const useS = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (f / fps) * K; };
const B = "beal/img/";
const A = (src: string) => (src.includes("/") ? src : B + src); // plain names = beal/img, paths = from public/

// ---------- primitives ----------
export const Cut: React.FC<{ a: number; b: number; push?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ a, b, push = 1.06, ox = 540, oy = 760, children }) => {
  const s = useS(); if (s < a || s >= b) return null;
  return <AbsoluteFill style={{ overflow: "hidden" }}><AbsoluteFill style={{ transform: `scale(${1 + (push - 1) * lin(s, a, b)})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill></AbsoluteFill>;
};
export const Pop: React.FC<{ at: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, dy = 40, style, children }) => {
  const s = useS(); const p = easeOut(lin(s, at, at + 0.22)); if (p <= 0) return null;
  const over = Math.sin(Math.PI * clamp01((s - at) / 0.22)) * 0.05;
  return <div style={{ ...style, opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * dy}px) scale(${0.92 + 0.08 * p + over})`, filter: p < 0.97 ? `blur(${(1 - p) * 10}px)` : undefined }}>{children}</div>;
};
export const Ink: React.FC = () => <AbsoluteFill style={{ background: "#111112" }}><AbsoluteFill style={{ background: "radial-gradient(closest-side at 50% 40%, rgba(255,255,255,.08), rgba(255,255,255,0) 70%)" }} /></AbsoluteFill>;
export const PaperBg: React.FC = () => <AbsoluteFill style={{ background: "#EFEEE9" }}><AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(0,0,0,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.045) 1px,transparent 1px)", backgroundSize: "54px 54px" }} /></AbsoluteFill>;

/** Full-bleed real photo, darkened at top and bottom so headline and captions read. */
export const Photo: React.FC<{ src: string; pos?: string; gray?: boolean }> = ({ src, pos = "50% 50%", gray }) => (
  <AbsoluteFill>
    <Img src={staticFile(A(src))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: gray ? "grayscale(1) contrast(1.15) brightness(.8)" : "brightness(.9)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,.05) 30%, rgba(0,0,0,.05) 58%, rgba(0,0,0,.8) 100%)" }} />
  </AbsoluteFill>
);

/** Headline: white heavy sans, optional red box behind `red` (the key word). */
export const Head: React.FC<{ at: number; text: string; red?: string; redAt?: number; y?: number; size?: number; dark?: boolean }> = ({ at, text, red, redAt, y = 230, size = 96, dark }) => {
  const s = useS(); const rp = easeOut(lin(s, redAt ?? at + 0.15, (redAt ?? at + 0.15) + 0.25));
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center" }}>
      <Pop at={at}>
        <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.05, letterSpacing: -2.5, color: dark ? "#111" : "#fff", textShadow: dark ? "none" : "0 4px 24px rgba(0,0,0,.7)", ...(dark && text ? { background: "rgba(239,238,233,.96)", padding: "18px 30px", borderRadius: 26, boxShadow: "0 20px 60px rgba(0,0,0,.18)" } : {}) }}>
          {text}{red ? <>{text ? <br /> : null}<span style={{ position: "relative", display: "inline-block", padding: "4px 22px", marginTop: 14 }}>
            <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${rp * 100}%`, background: RED, borderRadius: 14, boxShadow: `0 0 ${40 * rp}px rgba(228,22,32,.65)` }} />
            <span style={{ position: "relative", color: "#fff" }}>{red}</span></span></> : null}
        </div>
      </Pop>
    </div>
  );
};

/** Push-in on a REAL page (paper scan or screenshot). `box` = the region being read, in image px; it ends up `w1` px wide,
 *  centred at (540, cy). `hl` = highlighter sweeps over real text (image px rects), one after another from `at`. */
export const Zoom: React.FC<{ a: number; b: number; src: string; iw: number; box: [number, number, number, number]; w0: number; w1: number; cy?: number;
  hl?: { at: number; r: [number, number, number, number][]; ats?: number[] }; children?: (sc: number, ox: number, oy: number) => React.ReactNode }> = ({ a, b, src, iw, box, w0, w1, cy = 700, hl, children }) => {
  // Fit rule (user, 2026-12-20: "while zooming few cards go out of screen"): the zoom box never grows past MAXW, and a quote
  // card (a narrow crop, iw <= 1500) is never wider than MAXW, so its edges stay inside the 1080 frame with 50 px margins.
  // Full-page screenshots (iw > 1500) may extend past the frame, but the highlighted box always stays inside.
  const MAXW = 980;
  const s = useS(); const zRaw = w0 + (w1 - w0) * easeOut(lin(s, a, Math.min(b, a + 1.6))) + (w1 * 0.04) * lin(s, a + 1.6, b);
  const bw = box[2] - box[0];
  const scMax = Math.min(MAXW / bw, iw <= 1500 ? MAXW / iw : Infinity);
  const sc = Math.min(zRaw / bw, scMax); const cx = (box[0] + box[2]) / 2, cyy = (box[1] + box[3]) / 2;
  let ox = 540 - cx * sc; const oy = cy - cyy * sc;
  const fits = iw * sc <= 1080 - 100;
  if (fits) ox = Math.min(Math.max(ox, 50), 1030 - iw * sc); // whole card fits: keep both edges inside
  else ox = Math.min(Math.max(ox, 50 - box[0] * sc), 1030 - box[2] * sc); // big page: keep the highlighted box inside
  // Big page: show it through a card window (50..1030 wide, box +-260 px tall) so nothing runs off the screen edges.
  const win = fits ? null : { l: 50, t: Math.max(oy, oy + box[1] * sc - 260), r: 1030, b: oy + box[3] * sc + 260 };
  return (
    <AbsoluteFill>
      <PaperBg />
      {win ? (
        <div style={{ position: "absolute", left: win.l, top: win.t, width: win.r - win.l, height: win.b - win.t, overflow: "hidden", borderRadius: 18, background: "#fff", boxShadow: "0 40px 120px rgba(0,0,0,.35)" }}>
          <Img src={staticFile(A(src))} style={{ position: "absolute", left: ox - win.l, top: oy - win.t, width: iw * sc, display: "block" }} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: ox, top: oy, width: iw * sc, boxShadow: "0 40px 120px rgba(0,0,0,.35)" }}>
          <Img src={staticFile(A(src))} style={{ width: "100%", display: "block" }} />
        </div>
      )}
      {hl ? hl.r.map((r, i) => {
        const st = hl.ats ? hl.ats[i] : hl.at + i * 0.3; const p = easeOut(lin(s, st, st + 0.32)); if (p <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: ox + r[0] * sc - 6, top: oy + r[1] * sc - 4, width: ((r[2] - r[0]) * sc + 12) * p, height: (r[3] - r[1]) * sc + 8, background: "rgba(255,206,0,.62)", mixBlendMode: "multiply", borderRadius: 8 }} />;
      }) : null}
      {children ? children(sc, ox, oy) : null}
    </AbsoluteFill>
  );
};

/** Source tag (top-left pill) so every page shot says where it comes from. */
export const Src: React.FC<{ at: number; text: string; dark?: boolean }> = ({ at, text, dark }) => (
  <div style={{ position: "absolute", left: 50, top: 120 }}><Pop at={at} dy={14}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: dark ? "#fff" : "#111", background: dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.9)", padding: "10px 22px", borderRadius: 40, border: `2px solid ${RED}` }}>{text}</div>
  </Pop></div>
);

export const Logo: React.FC<{ at: number; src: string; h: number; y?: number; name?: string; dark?: boolean }> = ({ at, src, h, y = 640, name, dark = true }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - h / 2, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Pop at={at} dy={0}><Img src={staticFile(A(src))} style={{ height: h, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.25))" }} /></Pop>
    {name ? <Pop at={at + 0.12} dy={20}><div style={{ marginTop: 50, fontFamily: SANS, fontWeight: 900, fontSize: 76, letterSpacing: -2, color: dark ? "#111" : "#fff", textAlign: "center", lineHeight: 1.05 }}>{name}</div></Pop> : null}
  </div>
);

export const Counter: React.FC<{ at: number; land: number; to: number; pre?: string; post?: string; y?: number; size?: number; color?: string }> = ({ at, land, to, pre = "", post = "", y = 760, size = 220, color = "#fff" }) => {
  const s = useS(); if (s < at) return null; const p = clamp01((s - at) / Math.max(0.2, land - at)); const n = Math.round(to * (1 - Math.pow(1 - p, 3)));
  const hit = Math.sin(Math.PI * clamp01((s - land) / 0.25)) * 0.08;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y - size / 2, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -8, color, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + hit})`, textShadow: "0 10px 50px rgba(0,0,0,.6)" }}>{pre}{n.toLocaleString("en-US")}{post}</div>;
};

/** Red strike line drawing across at `at`. */
export const Strike: React.FC<{ at: number; x: number; y: number; w: number }> = ({ at, x, y, w }) => {
  const s = useS(); const p = easeOut(lin(s, at, at + 0.25)); if (p <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w * p, height: 22, background: RED, borderRadius: 11, boxShadow: "0 0 30px rgba(228,22,32,.8)" }} />;
};

export const Check: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 96 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}><Pop at={at} dy={0}>
    <svg width={size} height={size} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#1E9E4A" /><path d="M28 52 L44 67 L73 36" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </Pop></div>
);

/** The equation A^x + B^y = C^z, terms land on their spoken words; `redAt` turns the powers red. */
const Equation: React.FC<{ t1: number; t2: number; t3: number; redAt?: number }> = ({ t1, t2, t3, redAt }) => {
  const s = useS(); const red = redAt !== undefined && s >= redAt;
  const pw = (c: string) => <sup style={{ fontSize: 90, color: red ? RED : "#fff", textShadow: red ? "0 0 30px rgba(228,22,32,.8)" : undefined, marginLeft: 4 }}>{c}</sup>;
  const term = (at: number, el: React.ReactNode) => <Pop at={at} style={{ display: "inline-block" }}>{el}</Pop>;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 170, color: "#fff", whiteSpace: "nowrap" }}>
      {term(t1, <span>A{pw("x")}</span>)}{term(t2, <span style={{ fontStyle: "normal" }}>&nbsp;+&nbsp;</span>)}{term(t2 + 0.15, <span>B{pw("y")}</span>)}
      <br />{term(t3, <span><span style={{ fontStyle: "normal" }}>=&nbsp;</span>C{pw("z")}</span>)}
    </div>
  );
};

/** Instagram-style comment box; BEAL types in from `at`. */
export const CommentBox: React.FC<{ at: number; sendAt: number; word?: string }> = ({ at, sendAt, word = "BEAL" }) => {
  const s = useS(); const n = Math.max(0, Math.min(word.length, Math.floor((s - at) / 0.09))); const sent = s >= sendAt;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 640 }}><Pop at={at - 0.3}>
      <div style={{ background: "#fff", borderRadius: 60, padding: "34px 44px", display: "flex", alignItems: "center", gap: 30, boxShadow: "0 40px 100px rgba(0,0,0,.6)" }}>
        <div style={{ width: 90, height: 90, borderRadius: 45, background: "linear-gradient(135deg,#feda75,#d62976,#4f5bd5)" }} />
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 900, fontSize: 92, letterSpacing: 2, color: "#111" }}>{word.slice(0, n)}<span style={{ opacity: Math.floor(s * 3) % 2 ? 1 : 0.15, color: RED }}>|</span></div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: sent ? "#fff" : "#0095f6", background: sent ? "#0095f6" : "transparent", padding: "12px 26px", borderRadius: 30 }}>Post</div>
      </div>
    </Pop></div>
  );
};

export const KEYS_DEFAULT = new Set(["million", "openai", "beal", "beals", "lean", "paid", "github", "fermats", "bonus", "journal", "first", "planet", "nobody"]);
/** One big word at a time, landing on the spoken word; white on dark shots, ink on paper shots. */
export const Cap: React.FC<{ words: { w: string; s: number; e: number }[]; topAt?: (t: number) => number; light?: [number, number][]; keys?: Set<string> }> = ({ words, topAt, light: LT = [], keys = KEYS_DEFAULT }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const i = words.findIndex((w, k) => t >= w.s - 0.04 && t < (words[k + 1]?.s ?? w.e + 0.4) - 0.04); if (i < 0) return null;
  const txt = words[i].w.replace(/[.,!?;:'"]+$/, "").replace(/^['"]/, ""); const key = keys.has(txt.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const light = LT.some(([a, b]) => t * K >= a && t * K < b); const p = easeOut(lin(t, words[i].s - 0.04, words[i].s + 0.1));
  return <div style={{ position: "absolute", left: 0, right: 0, top: topAt ? topAt(t) : 1390, textAlign: "center" }}>
    <span style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: key ? 104 : 88, letterSpacing: -2, padding: "6px 26px", borderRadius: 20,
      color: key ? "#fff" : light ? "#111" : "#fff", background: key ? RED : light ? "rgba(239,238,233,.96)" : "transparent", boxShadow: light && !key ? "0 14px 40px rgba(0,0,0,.18)" : undefined, textShadow: light || key ? "none" : "0 4px 20px rgba(0,0,0,.9)",
      transform: `scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 1.5) }}>{txt}</span></div>;
};

// light (paper) beats: captions turn dark there

