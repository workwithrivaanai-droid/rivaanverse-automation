// GLASS KIT v4 (2026-12-06). The reel look approved in the style lab (~/rivaan-reels/2026-12-06-localai-redesign/scenes).
// User, 2026-12-06: "I don't want those gradients and stuff ... it should not look AI-generated, make it glassy inside the
// cards"; same tone as the approved carousel v2; show REAL pages (e.g. the GitHub repo with its stars), not mock UI.
//
// LOOK
// - Flat charcoal ground + moving film grain. NO dot grid, NO radial glows, NO vignette, NO gradient overlays, NO light sweeps.
// - Headline: bold white sans line + italic serif line in light grey; RED only on the one key word (Hd's `red`).
// - GLASS panels: frosted translucent fill, 1 px light rim, a top inner highlight, a plain dark drop shadow. Never a red glow.
//   A faint real logo/still sits partly behind the glass (Ghost) so the blur has something to bend.
// - Real pages in glass browser windows (Win) with thin RED rings on the thing that matters (Ring). Real logos, white mono.
// - Presenter card + punch-ins + one-word captions + sound: same rules as premium v3 (calm and readable).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { SANS, SERIF, FPS, useT, clamp01, lin, easeOut, spr, CARD, Geom, SRC } from "./premium";

export { SANS, SERIF, FPS, useT, clamp01, lin, easeOut, spr, CARD, SRC };
export type { Geom };
const { fontFamily: MONO_F } = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });
export const MONO = MONO_F;
export const RED = "#E41620";
export const GROUND = "#0C0C0E";
const K = 0.6;

// ---------- ground ----------
const GRAIN = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/>" +
  "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>");

export const Ground: React.FC = () => <AbsoluteFill style={{ background: GROUND }} />;

/** Film grain on top of everything (moves every frame, like real film; never a static pattern). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const f = useCurrentFrame();
  const x = (f * 73) % 260, y = (f * 151) % 260;
  return <AbsoluteFill style={{ backgroundImage: `url("${GRAIN}")`, backgroundPosition: `${x}px ${y}px`, opacity, pointerEvents: "none" }} />;
};

// ---------- presence (enter / exit) ----------
/** 0..1 presence of an element shown from a to b: spring in, quick fade out. */
export const usePresence = (a: number, b: number) => {
  const t = useT();
  if (t < a - 0.05 || t >= b) return null;
  const pin = spr(t, a, { damping: 16, stiffness: 150, mass: 0.7 });
  const pout = easeOut(lin(t, b - 0.25, b));
  return { t, pin, pout, vis: clamp01(pin * 1.3) * (1 - pout) };
};

/** Section headline: sans line + serif line. `red` = the word(s) of the serif line drawn in red. */
export const Hd: React.FC<{ a: number; b: number; sans: string; serif: string; red?: string; y?: number }> = ({ a, b, sans, serif, red, y = 150 }) => {
  const p = usePresence(a, b); if (!p) return null;
  const p2 = spr(p.t, a + 0.12);
  const parts = red ? serif.split(red) : [serif];
  return (
    <div style={{ position: "absolute", top: y, left: 30, right: 30, textAlign: "center", opacity: 1 - p.pout }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1.4, lineHeight: 1.05, color: "#F2F2F0",
        opacity: clamp01(p.pin * 1.3), transform: `translateY(${(1 - p.pin) * -14}px)` }}>{sans}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 80, lineHeight: 1.05, color: "#D9D9D6", marginTop: 4,
        opacity: clamp01(p2 * 1.3), transform: `translateY(${(1 - p2) * 14}px)` }}>
        {parts.length > 1 ? <>{parts[0]}<span style={{ color: RED }}>{red}</span>{parts.slice(1).join(red)}</> : serif}
      </div>
    </div>
  );
};

// ---------- glass ----------
export const glassStyle: React.CSSProperties = {
  borderRadius: 34, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)",
  backdropFilter: "blur(26px) saturate(120%) brightness(1.08)", WebkitBackdropFilter: "blur(26px) saturate(120%) brightness(1.08)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(255,255,255,0.04), 0 40px 80px rgba(0,0,0,0.55)",
};

/** A glass panel shown from a to b. Rises in with a short de-blur; calm 1% push while it holds. */
export const Glass: React.FC<{ a: number; b: number; x: number; y: number; w: number; h?: number; pad?: number | string; style?: React.CSSProperties; children?: React.ReactNode }> =
  ({ a, b, x, y, w, h, pad = 0, style, children }) => {
  const p = usePresence(a, b); if (!p) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, padding: pad, ...glassStyle, ...style, opacity: p.vis,
      transform: `translateY(${(1 - p.pin) * 70 - p.pout * 30}px) scale(${(0.94 + 0.06 * p.pin) * (1 + 0.008 * Math.max(0, p.t - a))})`,
      filter: p.pin < 0.98 ? `blur(${(1 - p.pin) * 8}px)` : undefined }}>
      {children}
    </div>
  );
};

/** Glass browser window holding a REAL page (screenshot crop or clip). */
export const Win: React.FC<{ a: number; b: number; x: number; y: number; w: number; url: string; children: React.ReactNode }> = ({ a, b, x, y, w, url, children }) => (
  <Glass a={a} b={b} x={x} y={y} w={w}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "22px 26px 18px" }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: "rgba(255,255,255,0.18)" }} />)}
      <div style={{ marginLeft: 14, flex: 1, fontFamily: MONO, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.62)", background: "rgba(0,0,0,0.28)",
        border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "10px 18px" }}>{url}</div>
    </div>
    <div style={{ padding: "0 22px 22px", position: "relative" }}>{children}</div>
  </Glass>
);

/** A real screenshot crop inside a window. */
export const Shot: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{ display: "block", width: "100%", borderRadius: 18, border: "1px solid rgba(255,255,255,0.06)", ...style }} />
);

/** Thin red ring that draws on at `at` (marks the thing that matters on a real page). No glow. */
export const Ring: React.FC<{ at: number; x: number; y: number; w: number; h: number; r?: number }> = ({ at, x, y, w, h, r = 14 }) => {
  const t = useT(); const p = easeOut(lin(t, at, at + 0.35)); if (p <= 0) return null;
  const per = 2 * (w + h);
  return (
    <svg style={{ position: "absolute", left: x - 4, top: y - 4, overflow: "visible", zIndex: 6 }} width={w + 8} height={h + 8}>
      <rect x={4} y={4} width={w} height={h} rx={r} fill="none" stroke={RED} strokeWidth={3.5} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
};

/** A faint real logo/still partly behind the glass, so the frosting reads as glass. */
export const Ghost: React.FC<{ a: number; b: number; src: string; x: number; y: number; w: number; opacity?: number; mono?: boolean; radius?: number }> =
  ({ a, b, src, x, y, w, opacity = 0.18, mono, radius = 0 }) => {
  const p = usePresence(a - 0.1, b); if (!p) return null;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y + (1 - p.pin) * 30, width: w, opacity: opacity * p.vis, borderRadius: radius,
    filter: mono ? "brightness(0) invert(1)" : "grayscale(1) brightness(1.5)" }} />;
};

/** Element that springs in at `at` (build steps inside a panel). */
export const Pop: React.FC<{ at: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, dy = 26, style, children }) => {
  const t = useT(); const p = spr(t, at, { damping: 14, stiffness: 200, mass: 0.55 });
  if (t < at - 0.02) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  return <div style={{ ...style, opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * dy}px) scale(${0.92 + 0.08 * p})` }}>{children}</div>;
};

/** Small mono label (caps, spaced). */
export const Lbl: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", ...style }}>{children}</div>
);

/** Real logo in white (simple-icons / official SVG). */
export const Logo: React.FC<{ src: string; h: number; scale?: number; style?: React.CSSProperties }> = ({ src, h, scale = 1, style }) => (
  <Img src={staticFile(src)} style={{ height: h, filter: "brightness(0) invert(1)", transform: `scale(${scale})`, ...style }} />
);

/** Glass chip (pill). `red` = red rim, for the one that matters. */
export const Chip: React.FC<{ at: number; red?: boolean; children: React.ReactNode }> = ({ at, red, children }) => (
  <Pop at={at}><div style={{ ...glassStyle, borderRadius: 999, padding: "16px 30px", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#fff",
    borderColor: red ? "rgba(228,22,32,0.9)" : "rgba(255,255,255,0.14)", whiteSpace: "nowrap" }}>{children}</div></Pop>
);

/** Text that types out between a and b (terminal / code). */
export const Typed: React.FC<{ a: number; b: number; text: string }> = ({ a, b, text }) => {
  const t = useT(); const n = Math.round(text.length * clamp01((t - a) / (b - a)));
  const caret = t >= a && t < b + 0.6 && Math.floor(t * 2.5) % 2 === 0;
  return <>{text.slice(0, n)}<span style={{ opacity: caret ? 1 : 0 }}>▍</span></>;
};

// ---------- presenter ----------
/** Presenter card: the look's empty studio inside a rounded card with a thin glass rim; head rises above the edge. */
export const PresenterCard: React.FC<{ src: string; room: string; geom?: Geom }> = ({ src, room, geom = SRC }) => {
  const k = K * (1920 / geom.w);
  const vw = geom.w * k, vh = geom.h * k;
  const top = CARD.top - geom.eyeY * k;
  const left = 540 - geom.faceX * k;
  const box = { left: CARD.side, right: CARD.side };
  return (
    <>
      <div style={{ position: "absolute", ...box, top: CARD.top, bottom: -60, borderRadius: CARD.r, overflow: "hidden", background: "#111",
        boxShadow: "0 -20px 60px rgba(0,0,0,0.6)" }}>
        <Img src={staticFile(room)} style={{ position: "absolute", left: left - CARD.side, top: top - CARD.top, width: vw, height: vh, objectFit: "cover", filter: "brightness(0.86)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: CARD.r, border: "1px solid rgba(255,255,255,0.16)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)" }} />
      </div>
      <div style={{ position: "absolute", ...box, top: CARD.top - 260, bottom: 0, overflow: "hidden" }}>
        <OffthreadVideo src={staticFile(src)} transparent muted style={{ position: "absolute", left: left - CARD.side, top: top - (CARD.top - 260), width: vw, height: vh }} />
      </div>
    </>
  );
};

/** Full-screen punch-in close-up (no gradient overlays). */
export const FullPresenter: React.FC<{ src: string; room: string; at: number; zoom?: number; geom?: Geom }> = ({ src, room, at, zoom = 1.85, geom = SRC }) => {
  const t = useT();
  const z = (zoom + 0.02 * Math.max(0, t - at)) * (1920 / geom.w);
  const vw = geom.w * z, vh = geom.h * z;
  const left = 540 - geom.faceX * z, top = Math.min(0, 1920 - vh) * 0.5 - 20 * z;
  const st = { position: "absolute" as const, left, top, width: vw, height: vh };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(room)} style={{ ...st, objectFit: "cover", filter: "blur(16px) brightness(0.62)" }} />
      <OffthreadVideo src={staticFile(src)} transparent muted style={st} />
    </AbsoluteFill>
  );
};

/** One word at a time above the head; key words in white italic serif, bigger (2026-12-08 study: the reference creator's caption style). */
export const Captions: React.FC<{ words: { w: string; s: number; e: number }[]; keys: Set<string>; full: (t: number) => boolean; paper?: (t: number) => boolean }> = ({ words, keys, full, paper }) => {
  const t = useT();
  const i = words.findIndex((w, k) => t >= w.s - 0.04 && t < (words[k + 1]?.s ?? w.e + 0.3) - 0.04);
  if (i < 0) return null;
  const w = words[i];
  const txt = w.w.replace(/[.,!?;:]+$/, "");
  const key = keys.has(txt.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const p = spr(t, w.s - 0.04, { damping: 14, stiffness: 300, mass: 0.35 });
  const f = full(t);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: f ? 1400 : 1206, textAlign: "center", fontFamily: key ? SERIF : SANS, fontStyle: key ? "italic" : "normal",
      fontWeight: key ? 400 : 800, fontSize: (f ? 84 : 60) * (key ? 1.3 : 1), letterSpacing: key ? 0 : -1.2, color: paper?.(t) && !f ? "#111" : "#fff",
      textShadow: paper?.(t) && !f ? "none" : "0 3px 16px rgba(0,0,0,0.85)", opacity: clamp01(p * 1.6), transform: `scale(${0.9 + 0.1 * p})`, filter: p < 0.9 ? `blur(${(1 - p) * 6}px)` : undefined }}>{txt}</div>
  );
};

// ---------- MOTION v2 (2026-12-06, user: "every scene needs highlights / micro-animations", "clean, glassy, from the bottom") ----------
// Rule: on a held scene something small moves at least every ~1 s, timed to a spoken word. Never a raw paragraph on screen.
// Allowed: marker sweeps on real text, rising glass pills, counters, slow camera drift/zoom on real pages, rings, typed text,
// cursor clicks. NOT allowed (user rejected 2026-12-06): tilted stamps, solid red blocks slammed on the page, shakes.

/** Red marker that sweeps left-to-right behind real (light) text on a screenshot; screen blend keeps the text light. */
export const Marker: React.FC<{ at: number; x: number; y: number; w: number; h: number; dur?: number; until?: number }> = ({ at, x, y, w, h, dur = 0.35, until }) => {
  const t = useT(); const p = easeOut(lin(t, at, at + dur)); if (p <= 0) return null;
  const fade = until !== undefined ? 1 - lin(t, until, until + 0.25) : 1;
  return <div style={{ position: "absolute", left: x, top: y, width: w * p, height: h, background: RED, mixBlendMode: "screen", opacity: 0.85 * fade, borderRadius: 6 }} />;
};

/** Clean glass pill that rises in from below with a short de-blur. `red` = thin red rim + red dot. */
export const Pill: React.FC<{ at: number; red?: boolean; icon?: React.ReactNode; children: React.ReactNode }> = ({ at, red, icon, children }) => {
  const t = useT(); const p = clamp01(easeOut(lin(t, at, at + 0.5)));
  return (
    <div style={{ ...glassStyle, borderRadius: 999, display: "flex", alignItems: "center", gap: 16, padding: "20px 34px", fontFamily: SANS, fontWeight: 600, fontSize: 36,
      color: "#fff", whiteSpace: "nowrap", borderColor: red ? "rgba(228,22,32,0.85)" : "rgba(255,255,255,0.16)",
      opacity: p, transform: `translateY(${(1 - p) * 70}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined }}>
      {red ? <div style={{ width: 12, height: 12, borderRadius: 6, background: RED }} /> : icon}{children}
    </div>
  );
};

/** Row of pills, centred, at a fixed y. */
export const PillRow: React.FC<{ a: number; b: number; y: number; children: React.ReactNode }> = ({ a, b, y, children }) => {
  const t = useT(); if (t < a - 0.05 || t >= b) return null;
  const out = easeOut(lin(t, b - 0.25, b));
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 22, opacity: 1 - out }}>{children}</div>;
};

/** Number that counts up a..b (ease-out). */
export const useCount = (a: number, b: number, to: number) => {
  const t = useT(); const p = clamp01((t - a) / (b - a)); return { n: Math.round(to * (1 - Math.pow(1 - p, 3))), done: p >= 1 };
};

/** Arrow cursor that glides to (x,y) by `at` and clicks (small press) at `at`. */
export const Cursor: React.FC<{ from: [number, number]; to: [number, number]; a: number; at: number }> = ({ from, to, a, at }) => {
  const t = useT(); if (t < a) return null;
  const p = easeOut(lin(t, a, at)); const press = t >= at && t < at + 0.18 ? 0.85 : 1;
  const x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p;
  return (
    <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, zIndex: 9, transform: `scale(${press})`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,.6))" }}>
      <path d="M4 2l16 9.5-7 1.6-3.6 6.6z" fill="#fff" stroke="#111" strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
};

// ---------- MOTION v3 (2026-12-08, 100-reel study of the reference creator; benchmark approved by the user) ----------
// Measured rules: HARD CUTS between layouts (no crossfades); every entry lands ON the spoken word and takes ~0.2-0.3 s
// (de-blur + small rise, or a pop); graphics keep a slow push-in while they hold (+5% over the shot); a light sheen
// sweeps across a card when it is named; lists show unread rows blurred and the spoken row turns sharp; counters land
// exactly on the spoken number; real video plays INSIDE the graphics; the headline types on word by word and its key word
// gets a red bar wiped in behind it.

/** Slow push-in on a whole shot (wrap the shot's graphics): 1 -> `to` over a..b, origin in stage px. */
export const PushIn: React.FC<{ a: number; b: number; to?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ a, b, to = 1.05, ox = 540, oy = 760, children }) => {
  const t = useT(); const s = 1 + (to - 1) * lin(t, a, b);
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>;
};

/** Light sheen that sweeps across its parent at `at` (parent needs position:relative/absolute + overflow hidden). */
export const Sheen: React.FC<{ at: number; dur?: number }> = ({ at, dur = 0.55 }) => {
  const t = useT(); const p = lin(t, at, at + dur); if (p <= 0 || p >= 1) return null;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit", pointerEvents: "none", zIndex: 8 }}>
    <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "40%", left: `${-60 + 200 * e}%`, transform: "skewX(-12deg)",
      background: "linear-gradient(100deg,transparent,rgba(255,255,255,.13) 42%,rgba(255,255,255,.27) 50%,rgba(255,255,255,.13) 58%,transparent)" }} /></div>;
};

/** Entry the way the reference creator does it: de-blur + rise in ~0.25 s, landing on the word at `at`. */
export const In: React.FC<{ at: number; dy?: number; pop?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, dy = 34, pop, style, children }) => {
  const t = useT(); const p = easeOut(lin(t, at, at + (pop ? 0.24 : 0.28)));
  if (p <= 0) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  const over = pop ? Math.sin(Math.PI * p) * 0.06 : 0;
  return <div style={{ ...style, opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * (pop ? 0 : dy)}px) scale(${pop ? 0.55 + 0.45 * p + over : 1})`,
    filter: p < 0.98 ? `blur(${(1 - p) * 14}px)` : undefined }}>{children}</div>;
};

/** Headline that types on word by word (de-blur + rise, ~0.09 s apart) from `at`; the `bar` word gets a red bar wiped in
 *  behind it at `barAt` (text turns white on red). `serif` = italic serif line. */
export const TypeHead: React.FC<{ at: number; text: string; bar?: string; barAt?: number; y?: number; size?: number; serif?: boolean; color?: string }> =
  ({ at, text, bar, barAt, y = 150, size = 76, serif, color = "#fff" }) => {
  const t = useT(); const words = text.split(" ");
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", lineHeight: 1.12, fontSize: size, color,
      fontFamily: serif ? SERIF : SANS, fontStyle: serif ? "italic" : "normal", fontWeight: serif ? 400 : 800, letterSpacing: serif ? 0 : -1.6 }}>
      {words.map((w, i) => {
        const p = easeOut(lin(t, at + i * 0.09, at + i * 0.09 + 0.32));
        const isBar = bar && w.replace(/[^\w-]/g, "") === bar.replace(/[^\w-]/g, "");
        const bp = isBar && barAt !== undefined ? easeOut(lin(t, barAt, barAt + 0.3)) : 0;
        return <span key={i} style={{ display: "inline-block", position: "relative", margin: "0 0.12em", padding: isBar ? "0 14px" : 0,
          opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * 34}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 14}px)` : undefined, color: bp > 0.3 ? "#fff" : undefined }}>
          {isBar && <i style={{ position: "absolute", inset: "8px 0 2px", background: RED, borderRadius: 4, transformOrigin: "0 50%", transform: `scaleX(${bp})`, zIndex: -1 }} />}{w}</span>;
      })}
    </div>
  );
};

/** Small red kicker label above a headline ("WHAT IT DOES FOR YOU", "PLUS"). */
export const Kicker: React.FC<{ at: number; y: number; children: React.ReactNode }> = ({ at, y, children }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <In at={at} pop><div style={{ background: RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", padding: "8px 20px", borderRadius: 8, textTransform: "uppercase" }}>{children}</div></In>
  </div>
);

/** Numbered list: rows arrive blurred and dimmed together at `at`; each row turns sharp (red edge, sheen) on its spoken word
 *  time `on[i]` and stays sharp. Use for features/steps the voice walks through. */
export const FocusList: React.FC<{ at: number; items: string[]; on: number[]; y?: number; gap?: number }> = ({ at, items, on, y = 540, gap = 146 }) => {
  const t = useT();
  return <>{items.map((txt, i) => {
    const e = easeOut(lin(t, at + i * 0.07, at + i * 0.07 + 0.25)); if (e <= 0) return null;
    const s = easeOut(lin(t, on[i], on[i] + 0.18));
    return <div key={i} style={{ position: "absolute", left: 110, width: 860, height: 118, top: y + i * gap + (1 - e) * 30, borderRadius: 22, overflow: "hidden",
      display: "flex", alignItems: "center", paddingLeft: 40, fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff",
      background: `rgba(255,255,255,${0.043 + 0.075 * s})`, border: `2px solid rgba(255,255,255,${0.11 + 0.22 * s})`,
      opacity: e * (0.55 + 0.45 * s), filter: `blur(${(1 - e) * 16 + 9 * (1 - s) * e}px)` }}>
      <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, width: 96, color: s > 0.5 ? "#ff5a5f" : "rgba(255,255,255,.4)" }}>{String(i + 1).padStart(2, "0")}</span>{txt}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: RED, opacity: s }} />
      <Sheen at={on[i]} dur={0.4} />
    </div>;
  })}</>;
};

/** Pain list that gets struck through: rows de-blur in from `at`; each row's red line draws across on `hit[i]` (the word). */
export const StrikeList: React.FC<{ at: number; items: string[]; hit: number[]; y?: number; gap?: number }> = ({ at, items, hit, y = 520, gap = 156 }) => {
  const t = useT();
  return <>{items.map((txt, i) => {
    const e = easeOut(lin(t, at + i * 0.1, at + i * 0.1 + 0.25)); if (e <= 0) return null;
    const k = easeOut(lin(t, hit[i], hit[i] + 0.22));
    return <div key={i} style={{ position: "absolute", left: 110, width: 860, height: 130, top: y + i * gap + (1 - e) * 30, borderRadius: 24,
      display: "flex", alignItems: "center", paddingLeft: 44, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: `rgba(255,255,255,${1 - 0.45 * k})`,
      background: "rgba(255,255,255,0.043)", border: "2px solid rgba(255,255,255,0.11)", opacity: e, filter: e < 0.98 ? `blur(${(1 - e) * 12}px)` : undefined }}>
      {txt}
      <div style={{ position: "absolute", left: 30, right: 30, top: 61, height: 8, borderRadius: 4, background: RED, transformOrigin: "0 50%", transform: `scaleX(${k})` }} />
      <div style={{ position: "absolute", right: 40, fontFamily: SANS, fontWeight: 900, fontSize: 50, color: RED, opacity: k }}>✕</div>
    </div>;
  })}</>;
};

/** Real clips PLAYING inside graphics: up to 3 portrait cards fanned out (centre one in front), entering on `at`.
 *  Use the tool's real output / demo clips (OffthreadVideo, muted). */
export const ClipFan: React.FC<{ at: number; clips: string[]; y?: number; w?: number }> = ({ at, clips, y = 440, w = 420 }) => {
  const h = Math.round(w * 16 / 9);
  const pos = [{ x: 540 - w / 2 - 300, r: -6, z: 1, d: 0.08 }, { x: 540 - w / 2, r: 0, z: 3, d: 0 }, { x: 540 - w / 2 + 300, r: 6, z: 2, d: 0.14 }];
  const order = clips.length === 1 ? [1] : clips.length === 2 ? [0, 2] : [0, 1, 2];
  return <>{clips.map((c, i) => { const P = pos[order[i]]; return (
    <div key={i} style={{ position: "absolute", left: P.x, top: y + (P.r ? 70 : 0), width: w, height: h, zIndex: P.z, transform: `rotate(${P.r}deg)` }}>
      <In at={at + P.d} pop style={{ width: "100%", height: "100%" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", border: "1px solid rgba(255,255,255,.16)", boxShadow: "0 40px 80px rgba(0,0,0,.55)" }}>
          <OffthreadVideo src={staticFile(c)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <Sheen at={at + 0.5} dur={0.7} />
        </div>
      </In>
    </div>); })}</>;
};

// ---------- PAPER demo shot (MOTION v3, 2026-12-08) ----------
// The REAL product demo sits on light paper (benchmark shots D and K: the app with the link typing in, then the real result).
// Contrast with the charcoal idea beats makes the product pop. Headline in dark ink (TypeHead color="#121212"); captions
// turn dark (pass `paper` to Captions); the presenter card stays as is.

/** Light paper ground with a faint grid and multiply grain. Put it first in a paper shot. */
export const Paper: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#EFEEE9" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(0,0,0,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.045) 1px,transparent 1px)", backgroundSize: "54px 54px" }} />
    <AbsoluteFill style={{ backgroundImage: `url("${GRAIN}")`, backgroundPosition: `${(f * 73) % 260}px ${(f * 151) % 260}px`, opacity: 0.14, mixBlendMode: "multiply" }} />
  </AbsoluteFill>;
};

/** Real app/page window on paper. `push` is REQUIRED (user, 2026-12-08: "make sure the demo doesn't come out small"):
 *  a desktop screenshot at 1000 px wide has ~15 px text, unreadable on a phone; push in until the line being read is big.
 *  Real app/page window on paper: a REAL screenshot or screen recording (`src`; .mp4/.webm plays), de-blurs in at `a`,
 *  then pushes in from `push.at` to `push.scale` centred on the element being read (`push.x/y` in source px of the shown
 *  width `w`), so the one line that matters ends up big. Children draw on top in the same coordinates (Typed text, Ring, Cursor). */
export const PaperWin: React.FC<{ a: number; b: number; src: string; x?: number; y?: number; w?: number; h?: number;
  push: { at: number; dur?: number; scale: number; x: number; y: number }; children?: React.ReactNode }> =
  ({ a, b, src, x = 40, y = 430, w = 1000, h = 700, push, children }) => {
  const t = useT(); if (t < a - 0.02 || t >= b) return null;
  const e = easeOut(lin(t, a, a + 0.28));
  const pp = easeOut(lin(t, push.at, push.at + (push.dur ?? 1.6)));
  const sc = 1 + (push.scale - 1) * pp + 0.03 * lin(t, push.at, b);
  const tx = (w / 2 - push.x * push.scale) * pp, ty = (h / 2 - push.y * push.scale) * pp;
  const vid = /\.(mp4|webm|mov)$/i.test(src);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 24, overflow: "hidden", background: "#fff",
      boxShadow: "0 50px 80px -30px rgba(0,0,0,.45), 0 10px 24px -10px rgba(0,0,0,.3)", opacity: clamp01(e * 1.4), filter: e < 0.98 ? `blur(${(1 - e) * 16}px)` : undefined }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, transformOrigin: "0 0", transform: `translate(${tx}px,${ty}px) scale(${sc})` }}>
        {vid ? <OffthreadVideo src={staticFile(src)} muted style={{ width: w, display: "block" }} /> : <Img src={staticFile(src)} style={{ width: w, display: "block" }} />}
        {children}
      </div>
      <Sheen at={a + 0.9} />
    </div>
  );
};
