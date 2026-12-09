// KIT v5 (2026-12-09): the reference-creator style the user approved in the AutoClip benchmark. REPLACES the glass look.
// User, 2026-12-09, after the Chrome DevTools build came out as small glass boxes: "remove the glassy thing", "where is the
// paper one", "you could have a Google animation on the first word", "use the real Chrome logo, no white logo".
//
// LOOK
// - Charcoal ground (#111) for idea beats; LIGHT PAPER (Paper + PaperWin) for the real product demo and the real result.
// - Big, full-width elements: every graphic spans >= 85% of the frame width; body text >= 44 px, terminal/code >= 32 px,
//   headline 76-92 px. Never a small box floating in empty space. Never frosted/blurred glass panels.
// - REAL LOGOS IN THEIR REAL COLOURS (Chrome = its 4-colour logo, Google = its colours, Claude = #D97757 spark). Never a
//   white/mono logo, never a text tile where a logo belongs.
// - Red (#E41620) only for: the headline bar wipe, a ring, a strike line, list edges, the kicker.
// MOTION (measured on 100 reels): hard cuts between shots; every entry lands ON its spoken word in ~0.25 s (de-blur + rise,
// or a pop); slow push-in on every graphics shot; the headline types on word by word with a red bar on its key word; counters
// land on the spoken number; real clips play inside the graphics.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { useT, clamp01, lin, easeOut, SANS, SERIF, MONO, RED, In, Sheen, Typed } from "./glass";

export { Paper, PaperWin, PushIn, Sheen, In, TypeHead, Kicker, FocusList, StrikeList, ClipFan, Typed, useCount, PresenterCard, FullPresenter, Captions, Grain, Ring, Cursor } from "./glass";
export type { Geom } from "./glass";
export { useT, clamp01, lin, easeOut, SANS, SERIF, MONO, RED };

/** Charcoal ground with a faint soft light in the middle (the "soft light behind objects" of the idea beats). */
export const Ink: React.FC = () => (
  <AbsoluteFill style={{ background: "#111112" }}>
    <AbsoluteFill style={{ background: "radial-gradient(closest-side at 50% 42%, rgba(255,255,255,.07), rgba(255,255,255,0) 70%)" }} />
  </AbsoluteFill>
);

/** One shot: shown from a to b (HARD cut in and out), with a slow push-in while it holds. */
export const Shot: React.FC<{ a: number; b: number; push?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ a, b, push = 1.05, ox = 540, oy = 760, children }) => {
  const t = useT(); if (t < a || t >= b) return null;
  return <AbsoluteFill style={{ transform: `scale(${1 + (push - 1) * lin(t, a, b)})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>;
};

/** BIG real logo hit on the spoken brand name (the hook's first word, any famous name). Real colours, soft light behind,
 *  pops in ~0.25 s at `at`; optional name under it. `h` = logo height (default 360). */
export const LogoHit: React.FC<{ at: number; src: string; name?: string; h?: number; y?: number }> = ({ at, src, name, h = 360, y = 700 }) => {
  const t = useT(); const p = easeOut(lin(t, at, at + 0.26)); if (p <= 0) return null;
  const over = Math.sin(Math.PI * clamp01((t - at) / 0.26)) * 0.07;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - h / 2, height: h + 160, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "absolute", top: -h * 0.35, width: h * 2.2, height: h * 1.7, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,.16), rgba(255,255,255,0))", opacity: p }} />
      <Img src={staticFile(src)} style={{ height: h, opacity: clamp01(p * 1.5), transform: `scale(${0.55 + 0.45 * p + over})`, filter: p < 0.98 ? `blur(${(1 - p) * 14}px) drop-shadow(0 30px 60px rgba(0,0,0,.6))` : "drop-shadow(0 30px 60px rgba(0,0,0,.6))" }} />
      {name ? <div style={{ marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1.5, color: "#fff", opacity: clamp01((t - at - 0.12) / 0.2) }}>{name}</div> : null}
    </div>
  );
};

/** Two real logos joined by a red line that draws on (A works with B). */
export const LogoPair: React.FC<{ at: number; lineAt: number; bAt: number; a: { src: string; name: string }; b: { src: string; name: string }; y?: number }> = ({ at, lineAt, bAt, a, b, y = 770 }) => {
  const t = useT(); const lp = easeOut(lin(t, lineAt, lineAt + 0.35));
  const tile = (x: number, s: { src: string; name: string }, when: number) => (
    <div style={{ position: "absolute", left: x - 140, top: y - 140, width: 280, height: 280 }}>
      <In at={when} pop style={{ width: "100%", height: "100%" }}>
        <div style={{ width: 280, height: 280, borderRadius: 60, background: "#1b1b1b", border: "2px solid rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px rgba(0,0,0,.6)" }}>
          <Img src={staticFile(s.src)} style={{ width: 170, height: 170, objectFit: "contain" }} />
        </div>
        <div style={{ textAlign: "center", marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap" }}>{s.name}</div>
      </In>
    </div>);
  return (<>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M330 ${y} C480 ${y - 70} 600 ${y - 70} 750 ${y}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - lp)} />
    </svg>
    {tile(300, a, at)}{tile(780, b, bAt)}
  </>);
};

/** The big number card: counts 0 -> `to` and LANDS exactly at `land` (the spoken number). Real logo as a faint watermark. */
export const BigNum: React.FC<{ at: number; land: number; to: number; label: string; sub?: string; logo?: string; y?: number; suffix?: string }> = ({ at, land, to, label, sub, logo, y = 480, suffix = "" }) => {
  const t = useT(); const e = easeOut(lin(t, at, at + 0.24)); if (e <= 0) return null;
  const p = clamp01((t - at) / Math.max(0.3, land - at)); const n = Math.round(to * (1 - Math.pow(1 - p, 3)));
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: y, height: 560, borderRadius: 40, overflow: "hidden", opacity: e, transform: `translateX(${(1 - e) * 500}px)`, filter: e < 0.98 ? `blur(${(1 - e) * 10}px)` : undefined,
      background: "linear-gradient(150deg,#4a0b10,#1a0507 60%,#120405)", boxShadow: "0 0 0 2px rgba(255,90,95,.33), 0 40px 90px rgba(0,0,0,.8)" }}>
      {logo ? <Img src={staticFile(logo)} style={{ position: "absolute", right: -80, bottom: -110, width: 560, opacity: 0.14 }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "rgba(255,255,255,.85)" }}>{label}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 180, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, lineHeight: 1, letterSpacing: -6, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-US")}{suffix}</div>
      {sub ? <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "rgba(255,255,255,.7)" }}>{sub}</div> : null}
      <Sheen at={land - 0.1} dur={0.6} />
    </div>
  );
};

/** Terminal, FULL WIDTH and readable (32-36 px mono). `cmd` types from `at` over `dur`; `out` lines appear on their times.
 *  Use the REAL command and the REAL output. */
export const Term: React.FC<{ at: number; cmd: string; dur?: number; out?: [number, string][]; y?: number; size?: number; title?: string }> = ({ at, cmd, dur = 1.0, out = [], y = 990, size = 34, title = "Terminal" }) => {
  const t = useT(); const e = easeOut(lin(t, at, at + 0.25)); if (e <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: y, borderRadius: 24, overflow: "hidden", background: "#0b0b0b", border: "2px solid rgba(255,255,255,.17)",
      boxShadow: "0 30px 60px rgba(0,0,0,.8)", opacity: e, transform: `translateY(${(1 - e) * 40}px)`, filter: e < 0.98 ? `blur(${(1 - e) * 12}px)` : undefined }}>
      <div style={{ height: 52, background: "#1a1a1a", display: "flex", alignItems: "center", gap: 12, paddingLeft: 22, fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#888" }}>
        {[0, 1, 2].map((i) => <i key={i} style={{ width: 15, height: 15, borderRadius: 8, background: "#444", display: "inline-block" }} />)}<span style={{ marginLeft: 10 }}>{title}</span>
      </div>
      <div style={{ padding: "28px 30px", fontFamily: MONO, fontWeight: 500, fontSize: size, lineHeight: 1.5, color: "#f2f2f2", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
        <span style={{ color: "#D97757" }}>$ </span><Typed a={at + 0.15} b={at + 0.15 + dur} text={cmd} />
        {out.filter(([w]) => t >= w).map(([w, line], i) => <div key={i} style={{ color: /error|fail/i.test(line) ? "#ff6b6b" : "#bdbdbd", opacity: clamp01((t - w) / 0.15) }}>{line}</div>)}
      </div>
      <Sheen at={at + dur + 0.4} dur={0.6} />
    </div>
  );
};

/** Platform tag with its REAL logo (real colours), popping in on the spoken name. */
export const Tag: React.FC<{ at: number; x: number; y: number; icon: string; label: string; iconBg?: string }> = ({ at, x, y, icon, label, iconBg = "rgba(255,255,255,.08)" }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    <In at={at} pop>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px 14px 14px", borderRadius: 50, background: "#1d1d1f", border: "2px solid rgba(255,255,255,.22)", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff", whiteSpace: "nowrap" }}>
        <span style={{ width: 62, height: 62, borderRadius: 18, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(icon)} style={{ width: 40, height: 40 }} /></span>{label}
      </div>
    </In>
  </div>
);

/** A real clip playing inside the frame, big (full width by default), entering on `at`. */
export const Clip: React.FC<{ at: number; src: string; x?: number; y?: number; w?: number; h?: number; startFrom?: number }> = ({ at, src, x = 40, y = 420, w = 1000, h = 700, startFrom = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <In at={at} style={{ width: "100%", height: "100%" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 28, overflow: "hidden", background: "#000", boxShadow: "0 40px 80px rgba(0,0,0,.7)" }}>
        <OffthreadVideo src={staticFile(src)} muted startFrom={startFrom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <Sheen at={at + 0.5} dur={0.7} />
      </div>
    </In>
  </div>
);

/** CTA: what the DM gives (3 page cards fanned), headline carries the keyword with the red bar. */
export const DmPack: React.FC<{ at: number; items: [string, string, string] }> = ({ at, items }) => {
  const card = (x: number, y: number, r: number, title: string, d: number, z: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 410, zIndex: z, transform: `rotate(${r}deg)` }}>
      <In at={at + d} pop style={{ width: "100%", height: "100%" }}>
        <div style={{ width: 300, height: 410, background: "#fff", borderRadius: 14, boxShadow: "0 30px 60px rgba(0,0,0,.6)", padding: "30px 26px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 32, lineHeight: 1.1, color: "#111", marginBottom: 18 }}>{title}</div>
          {[45, 100, 100, 80, 100, 70].map((w, i) => <i key={i} style={{ display: "block", height: 12, width: `${w}%`, background: i === 0 ? RED : "#e3e3e3", borderRadius: 6, margin: "14px 0" }} />)}
        </div>
      </In>
    </div>);
  return <>{card(120, 560, -8, items[0], 0.12, 1)}{card(660, 560, 8, items[2], 0.24, 1)}{card(390, 520, 0, items[1], 0, 2)}</>;
};

/** THE HEADLINE (brand style, kept from v3/v4; user 2026-12-09: the top text must match the previous reels):
 *  line 1 Inter ExtraBold, line 2 Instrument Serif italic with the key word in RED. Words type on one by one from their
 *  times (v5 motion); the red word turns red ON its spoken word (`redAt`). On paper pass `dark`. */
export const Head: React.FC<{ at: number; sans: string; at2: number; serif: string; red?: string; redAt?: number; y?: number; dark?: boolean; size?: number }> =
  ({ at, sans, at2, serif, red, redAt, y = 130, dark, size = 66 }) => {
  const t = useT();
  const line = (text: string, a: number, isSerif: boolean) => text.split(" ").map((w, i) => {
    const p = easeOut(lin(t, a + i * 0.09, a + i * 0.09 + 0.32));
    const isRed = !!red && isSerif && red.split(" ").includes(w);
    const rp = isRed ? (redAt === undefined ? 1 : easeOut(lin(t, redAt, redAt + 0.2))) : 0;
    const base = isSerif ? (dark ? "#3a3a3a" : "#D9D9D6") : (dark ? "#121212" : "#F2F2F0");
    return <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * 30}px)`,
      filter: p < 0.98 ? `blur(${(1 - p) * 12}px)` : undefined, color: rp > 0.5 ? RED : base }}>{w}</span>;
  });
  return (
    <div style={{ position: "absolute", top: y, left: 30, right: 30, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: -1.5, lineHeight: 1.08 }}>{line(sans, at, false)}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: size * 1.33, lineHeight: 1.05, marginTop: 4 }}>{line(serif, at2, true)}</div>
    </div>
  );
};
