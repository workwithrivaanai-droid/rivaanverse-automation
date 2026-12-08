// RETIRED 2026-12-09: the glass look is replaced by PresenterReelV5.template.tsx + src/kit/v5.tsx. Never copy this file.
// RETIRED 2026-12-05: replaced by PresenterReelV3.template.tsx + src/kit/premium.tsx. Kept for reference only.
// TEMPLATE: copy into src/compositions/ before use (imports are relative to src/compositions/). Data comes from public/today/.
// Nov25 Muse reel, "ditto" of the user's layout reference (references/layout_ref/storytelling.mp4, studied 1 fps 2026-11-25):
// near-black + dot grid; opaque rounded card at the bottom (top at 73%, ~6% side margins, rounded top corners, runs off the
// bottom) holding a dark studio (HeyGen-generated look-alike, not his room); the presenter is CUT OUT (RobustVideoMatting) and
// stands IN FRONT of the card, head allowed above its top edge; big graphics pass BEHIND the card; one-word captions;
// sans + italic-serif titles; graphics that EVOLVE with the words (items added, lines drawn) rather than hard cuts; real media
// inside phone frames with neon label boxes + dashed connectors; a document mock with the one real highlighted line;
// full-screen close-up punch-ins and one full-bleed b-roll.
// Voice + lip-sync: HeyGen avatar "Rivaan -- 1" + HeyGen voice clone (full-HeyGen test). Sources as in Nov25MuseHeygen.tsx.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { gd, useT } from "../gtadoc/kit";
import lines from "../../public/today/lines.json";
import words from "../../public/today/words.json";

const { fontFamily: SERIF } = loadSerif("italic");
const SANS = gd.fonts.inter;
const LN = lines as { start: number; end: number }[];
const L = (i: number) => LN[i].start;
const LE = (i: number) => LN[i].end;
const VO_END = 58.1;
export const NOV25D_DURATION_SECONDS = VO_END;
type W = { w: string; s: number; e: number };
const WS = words as W[];
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
const wAt = (needle: string, after = 0) => (WS.find((w) => w.s >= after - 0.01 && norm(w.w).startsWith(needle)) ?? { s: after }).s;

const PINK = "#FF2E63";
const GREEN = "#3DFF8B";
const PURPLE = "#B46CFF";
const GOLD = "#F5C451";
const CARD = { top: 1405, side: 66, r: 46 };
const CUT = "today/presenter.webm";

// ---------- helpers ----------
const useSpring = (at: number, cfg = { damping: 16, stiffness: 150, mass: 0.7 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - Math.round(at * fps), fps, config: cfg });
};
const useLin = (from: number, to: number) => { const { t } = useT(); return interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); };

// ---------- base ----------
const Ground: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A0A0B" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1.6px, transparent 1.8px)", backgroundSize: "26px 26px" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 38%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);

/** The opaque studio card (behind the presenter, in front of the graphics). */
const CardBack: React.FC = () => (
  <div style={{ position: "absolute", left: CARD.side, right: CARD.side, top: CARD.top, bottom: -60, borderRadius: CARD.r, overflow: "hidden", background: "#111", boxShadow: "0 -10px 50px rgba(0,0,0,0.8)" }}>
    <Img src={staticFile("today/room.png")} style={{ position: "absolute", left: "50%", top: -70, height: 640, transform: "translateX(-50%)", filter: "blur(1.5px) brightness(0.85)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 90% at 50% 30%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
  </div>
);
/** The cut-out presenter standing in the card; head may rise above the card's top edge; clipped to the card's sides/bottom. */
const Presenter: React.FC = () => {
  const s = 0.36, vw = 720 * s * 1.5, vh = 1280 * s * 1.5; // 1.5 = 1080/720
  return (
    <div style={{ position: "absolute", left: CARD.side, right: CARD.side, top: CARD.top - 200, bottom: 0, overflow: "hidden", borderRadius: `0 0 ${CARD.r}px ${CARD.r}px` }}>
      <OffthreadVideo src={staticFile(CUT)} transparent muted style={{ position: "absolute", left: (1080 - 2 * CARD.side - vw) / 2, top: 200 - vh * 0.2 - 30, width: vw, height: vh,
        WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)", maskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)" }} />
    </div>
  );
};
/** Full-screen close-up punch-in: studio fills the frame, presenter large. */
const PUNCH_ZOOM = 1.9; // close-up: only a thin strip of desk at the bottom (user OK with a little desk)
const Punch: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  // Tight close-up (user, 2026-12-04): zoom in far enough that the desk/table at the bottom is out of frame,
  // head and shoulders fill the screen. Room and presenter scale together so they stay aligned.
  const z = PUNCH_ZOOM + 0.02 * Math.max(0, t - at);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0A0A0B" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "50% 30%" }}>
      <Img src={staticFile("today/room.png")} style={{ position: "absolute", left: "50%", top: 0, height: 1920, transform: "translateX(-52%)", filter: "blur(7px) brightness(0.8)" }} />
        <OffthreadVideo src={staticFile(CUT)} transparent muted style={{ position: "absolute", left: -12, top: -40, width: 1104, height: 1963, WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)", maskImage: "linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)" }} />
      </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, transparent 20%, transparent 70%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- typography ----------
const Header: React.FC<{ children: React.ReactNode; at: number; y?: number }> = ({ children, at, y = 120 }) => {
  const p = useSpring(at);
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#fff", letterSpacing: -1.5, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>{children}</div>;
};
/** Sans line + italic serif line with a thin red underline (the reference's hero title). */
const Hero: React.FC<{ top: string; serif: string; at: number; y?: number; size?: number }> = ({ top, serif, at, y = 110, size = 120 }) => {
  const p1 = useSpring(at), p2 = useSpring(at + 0.25), u = useLin(at + 0.45, at + 0.9);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size * 0.5, color: "#fff", letterSpacing: -1.5, opacity: p1 }}>{top}</div>
      <div style={{ display: "inline-block", position: "relative", fontFamily: SERIF, fontStyle: "italic", fontSize: size, color: "#fff", lineHeight: 1.05, opacity: p2, transform: `translateY(${interpolate(p2, [0, 1], [20, 0])}px)` }}>
        {serif}
        <div style={{ position: "absolute", left: 0, bottom: 4, height: 4, width: `${u * 100}%`, background: PINK, boxShadow: `0 0 12px ${PINK}` }} />
      </div>
    </div>
  );
};
const Caption: React.FC<{ top: number; size?: number }> = ({ top, size = 54 }) => {
  const { t } = useT();
  const i = WS.findIndex((w, k) => t >= w.s - 0.02 && (k === WS.length - 1 || t < WS[k + 1].s - 0.02));
  if (i < 0 || t > WS[i].e + 0.35) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: size, color: "#fff", letterSpacing: -0.5, textShadow: "0 2px 0 rgba(0,0,0,0.9), 0 4px 20px rgba(0,0,0,0.95)" }}>{WS[i].w.replace(/[.,!]$/, "")}</div>;
};

// ---------- graphic vocabulary ----------
const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number }> = ({ x, y, r, color, o = 0.35 }) => <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: color, filter: `blur(${r * 0.6}px)`, opacity: o }} />;
/** A real phone image (transparent PNG) floating in with a soft glow. */
const Phone: React.FC<{ src: string; x: number; y: number; w: number; at: number; rot?: number; o?: number }> = ({ src, x, y, w, at, rot = 0, o = 1 }) => {
  const p = useSpring(at); const { t } = useT();
  const fl = Math.sin((t - at) * 1.2) * 6;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y + fl + interpolate(p, [0, 1], [80, 0]), width: w, opacity: p * o, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.8))" }} />;
};
/** A photo in a glowing rounded frame (real media framed on black). */
const Frame: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; pos?: string; border?: string }> = ({ src, x, y, w, h, at, pos = "50% 50%", border = "rgba(255,255,255,0.5)" }) => {
  const p = useSpring(at); const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, overflow: "hidden", border: `2px solid ${border}`, boxShadow: `0 0 40px rgba(255,255,255,0.08), 0 30px 70px rgba(0,0,0,0.7)`, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + 0.02 * Math.max(0, t - at)})` }} />
    </div>
  );
};
/** Neon label box drawn over real media + dashed connector to a small label (reference: "10K followers" -> "Big Question"). */
const Tag: React.FC<{ box: [number, number, number, number]; color: string; text?: string; label?: string; lx?: number; ly?: number; at: number }> = ({ box: [x, y, w, h], color, text, label, lx, ly, at }) => {
  const p = useLin(at, at + 0.35), c = useLin(at + 0.3, at + 0.7), lp = useLin(at + 0.6, at + 0.9);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `4px solid ${color}`, borderRadius: 10, background: `${color}22`, boxShadow: `0 0 24px ${color}, inset 0 0 18px ${color}55`, opacity: p, transform: `scale(${interpolate(p, [0, 1], [1.15, 1])})` }}>
        {text ? <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: Math.min(44, h * 0.55), color, textShadow: `0 0 12px ${color}` }}>{text}</div> : null}
      </div>
      {label && lx !== undefined && ly !== undefined ? (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible" }}>
            <path d={`M ${x} ${y + h / 2} L ${lx + 10} ${y + h / 2} L ${lx + 10} ${ly - 8}`} stroke="rgba(255,255,255,0.8)" strokeWidth={3} strokeDasharray="10 9" fill="none" pathLength={1} style={{ strokeDashoffset: 0, opacity: c }} />
          </svg>
          <div style={{ position: "absolute", left: lx - 80, top: ly, width: 200, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", opacity: lp }}>{label}</div>
        </>
      ) : null}
    </>
  );
};
/** Numbered gold coin row (reference "Stakes" chips): appears at `at`. */
const Item: React.FC<{ n: number; text: string; x: number; y: number; at: number; color?: string; ghost?: number }> = ({ n, text, x, y, at, color = GOLD, ghost }) => {
  const sp = useSpring(at, { damping: 12, stiffness: 170, mass: 0.6 }), tl = useLin(at + 0.15, at + 0.45);
  const g = ghost === undefined ? 0 : useLin(ghost, ghost + 0.4) * 0.22;
  const p = Math.max(sp, g), tp = Math.max(tl, g);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ width: 92, height: 92, borderRadius: "50%", border: `7px dashed ${color}`, boxShadow: `0 0 30px ${color}88, inset 0 0 20px ${color}66`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color, transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-90, 0])}deg)` }}>{n}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: "#fff", opacity: tp, transform: `translateX(${interpolate(tp, [0, 1], [-20, 0])}px)`, maxWidth: 700, lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};
/** Document mock (reference "SCRIPT" page): grey placeholder lines + the one real sentence, highlighted as it's spoken. */
const Doc: React.FC<{ at: number; title: string; lines: { text: string; from: number; to: number }[]; slot: number }> = ({ at, title, lines: real, slot }) => {
  const p = useSpring(at); const { t } = useT();
  const z = 1 + 0.05 * Math.max(0, t - at) / 4;
  const rows = Array.from({ length: 14 });
  const widths = [0.82, 0.55, 0.9, 0.7, 0.86, 0.6, 0.0, 0.0, 0.78, 0.92, 0.5, 0.84, 0.66, 0.74];
  return (
    <div style={{ position: "absolute", left: 120, top: 210, width: 840, height: 1300, borderRadius: 14, border: "3px solid rgba(255,255,255,0.85)", background: "linear-gradient(180deg, #141416, #0c0c0d)", boxShadow: "0 0 50px rgba(255,255,255,0.18), inset 0 0 30px rgba(255,255,255,0.05)", opacity: p, transform: `translateY(${interpolate(p, [0, 1], [80, 0])}px) scale(${z})`, transformOrigin: "50% 40%" }}>
      <div style={{ textAlign: "center", marginTop: 44, fontFamily: SANS, fontWeight: 900, fontSize: 38, letterSpacing: 3, color: "#fff" }}>{title}</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 140 }}>
        {rows.map((_, i) => i === slot ? (
          <div key={i} style={{ margin: "18px 0 26px" }}>
            {real.map((r, k) => {
              const h = interpolate(t, [r.from, Math.max(r.from + 0.2, r.to)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return <div key={k} style={{ position: "relative", display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: 1.25, margin: "4px 0", zIndex: 1 }}>
                <div style={{ position: "absolute", left: -8, top: 2, bottom: 2, width: h > 0 ? `calc(${h * 100}% + 16px)` : 0, background: "#FFE45C", zIndex: -1, borderRadius: 4, boxShadow: h > 0 ? "0 0 24px rgba(255,228,92,0.6)" : undefined }} />
                <span style={{ backgroundImage: `linear-gradient(90deg, #111 ${h * 100}%, #fff ${h * 100}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>{r.text}</span>
              </div>;
            })}
          </div>
        ) : widths[i] ? <div key={i} style={{ height: 14, width: `${widths[i] * 100}%`, background: "rgba(255,255,255,0.22)", borderRadius: 7, margin: "30px 0" }} /> : null)}
      </div>
      <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.5)" }}>TechCrunch, Nov 24 2026</div>
    </div>
  );
};
/** Glowing node (reference brain / psychology nodes) with a label. */
const Node: React.FC<{ x: number; y: number; r: number; color: string; label: string; at: number; src?: string; icon?: boolean }> = ({ x, y, r, color, label, at, src, icon }) => {
  const p = useSpring(at);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})` }}>
      <div style={{ width: 2 * r, height: 2 * r, borderRadius: "50%", border: `4px solid ${color}`, boxShadow: `0 0 40px ${color}, inset 0 0 30px ${color}66`, overflow: "hidden", background: "#111" }}>
        {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.5)" }} /> : icon ? <div style={{ padding: r * 0.28, width: "100%", height: "100%", boxSizing: "border-box" }}><PersonIcon /></div> : null}
      </div>
      <div style={{ marginTop: 18, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff", whiteSpace: "nowrap", marginLeft: -100, marginRight: -100 }}>{label}</div>
    </div>
  );
};
/** Neon line drawn between two points, revealed from `at` over `dur`. */
const Line: React.FC<{ d: string; color: string; at: number; dur?: number; w?: number; dash?: boolean }> = ({ d, color, at, dur = 0.6, w = 6, dash }) => {
  const k = useLin(at, at + dur);
  return <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible" }}><path d={d} pathLength={1} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" style={{ strokeDasharray: dash ? "0.02 0.015" : "1 1", strokeDashoffset: dash ? 0 : 1 - k, opacity: dash ? k : 1, filter: `drop-shadow(0 0 10px ${color})` }} /></svg>;
};
const Pill: React.FC<{ text: string; x: number; y: number; at: number; color: string; dim?: boolean; ghost?: number }> = ({ text, x, y, at, color, dim, ghost }) => {
  const sp = useSpring(at, { damping: 12, stiffness: 180, mass: 0.6 });
  const g = ghost === undefined ? 0 : useLin(ghost, ghost + 0.4) * 0.2;
  const p = Math.max(sp, g);
  return <div style={{ position: "absolute", left: x, top: y, padding: "14px 30px", border: `4px solid ${color}`, borderRadius: 999, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: dim ? color : "#fff", background: dim ? "transparent" : `${color}22`, boxShadow: `0 0 26px ${color}99`, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.5, 1])})`, whiteSpace: "nowrap" }}>{text}</div>;
};

// ---------- scenes (top panel; the card + presenter are drawn over them) ----------
const DmHeader: React.FC<{ at: number; right: number }> = ({ at, right }) => { const { t } = useT(); return t < right - 0.05 ? <Header at={at}>A DM thread with it</Header> : <Header at={right - 0.05}>Right next to your friends</Header>; };
const PersonIcon: React.FC = () => <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}><circle cx="50" cy="38" r="17" fill="rgba(255,255,255,0.85)" /><path d="M 18 92 C 20 66, 80 66, 82 92 Z" fill="rgba(255,255,255,0.85)" /></svg>;
type Sc = { at: number; C: React.FC<{ at: number }>; mode?: "punch" | "full" };
const scenes = (): Sc[] => {
  const S: Sc[] = [];
  const add = (at: number, C: React.FC<{ at: number }>, mode?: Sc["mode"]) => S.push({ at, C, mode });
  const one = wAt("one", 2);
  // HOOK: title + real Muse chat phone; "one feature" gets a neon tag
  add(0, ({ at }) => <>
    <Glow x={540} y={900} r={420} color={PURPLE} o={0.22} />
    <Hero top="Meta just put an AI" serif="inside your DMs" at={at - 0.6} y={90} size={118} />
    <Phone src="muse/img/phone1.png" x={300} y={470} w={480} at={at - 0.5} />
    <Tag box={[320, 700, 440, 108]} color={GREEN} at={one} label="1 feature" lx={850} ly={860} />
  </>);
  add(L(1) - 0.05, ({ at }) => <Punch at={at} />, "punch");
  // WHAT IS MUSE
  add(L(2) - 0.05, ({ at }) => { const muse = wAt("muse", L(2)); return <>
    <Glow x={540} y={700} r={380} color={PINK} o={0.25} />
    <Header at={at}>Meta's AI agent</Header>
    <Node x={540} y={620} r={230} color="#ffffff" label="" at={at + 0.1} src="muse/img/muse_charm.png" />
    <Hero top="" serif="Muse" at={muse - 0.1} y={890} size={190} />
  </>; });
  // DM next to friends: the three real screens fan in
  add(L(3) - 0.05, ({ at }) => { const right = wAt("right", L(3)); return <>
    <DmHeader at={at} right={right} />
    <Glow x={540} y={900} r={460} color={PURPLE} o={0.2} />
    <Phone src="muse/img/phone1.png" x={40} y={340} w={360} at={at + 0.1} rot={-7} />
    <Phone src="muse/img/phone3.png" x={680} y={340} w={360} at={at + 0.4} rot={7} />
    <Phone src="muse/img/phone2.png" x={340} y={270} w={400} at={at + 0.25} />
    <Tag box={[362, 300, 356, 120]} color={PURPLE} at={right} />
  </>; });
  // WHAT IT CAN DO: list grows item by item, image frame swaps
  add(L(4) - 0.05, ({ at }) => { const { t } = useT(); const a2 = wAt("ask", L(5)), a3 = wAt("recipe", L(6)), gl = wAt("grocery", L(6));
    return <>
      <Header at={at}>What it can do</Header>
      {t < a2 ? <Frame src="muse/img/muse_walmart_tc.png" x={140} y={230} w={800} h={450} at={at + 0.1} border="rgba(255,255,255,0.6)" /> :
       t < a3 ? <Frame src="muse/img/cafe.jpg" x={140} y={230} w={800} h={450} at={a2} border={GOLD} /> :
       <Frame src="muse/img/pasta.jpg" x={140} y={230} w={800} h={450} at={a3} border={t < gl ? GOLD : GREEN} />}
      <Item n={1} text="Explain any post you share" x={110} y={760} at={wAt("share", L(4))} />
      <Item n={2} text="Add that cafe to your trip" x={110} y={900} at={a2} />
      <Item n={3} text="Recipe video to grocery list" x={110} y={1040} at={a3} />
      {t >= gl ? <Tag box={[150, 1030, 830, 115]} color={GREEN} at={gl} /> : null}
    </>; });
  // WALMART: full-bleed b-roll beat, then the checkout phone with a tag
  add(wAt("walmart", L(7)) - 0.1, ({ at }) => <AbsoluteFill><Img src={staticFile("muse/img/wm_lead.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "32% 50%", transform: `scale(${1.05})` }} /><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5), transparent 30%, transparent 70%, rgba(0,0,0,0.6))" }} /><Hero top="Same day" serif="Walmart" at={at + 0.1} y={150} size={150} /></AbsoluteFill>, "full");
  add(wAt("black", L(7)) - 0.1, ({ at }) => { const comp = wAt("complete", L(7)); return <>
    <Header at={at}>Black Friday, inside the chat</Header>
    <Glow x={540} y={800} r={420} color="#0071DC" o={0.3} />
    <Phone src="muse/img/phone2.png" x={110} y={300} w={400} at={at + 0.05} rot={-4} />
    <Phone src="muse/img/phone3.png" x={560} y={300} w={400} at={at + 0.2} rot={4} />
    <Tag box={[560, 660, 400, 110]} color={GREEN} text="Buys it for you" at={comp} />
  </>; });
  // THE TURN
  add(L(8) - 0.05, ({ at }) => <Punch at={at} />, "punch");
  add(wAt("one", L(8)) - 0.05, ({ at }) => <Doc at={at} title="THE ONE LINE" slot={6} lines={[
    { text: "catch up on conversations", from: wAt("catch", L(9)), to: wAt("conversations", L(9)) + 0.45 },
    { text: "they may have missed in", from: wAt("you", wAt("conversations", L(9))), to: wAt("missed", L(9)) + 0.3 },
    { text: "their other DMs.", from: wAt("in", wAt("missed", L(9))), to: LE(9) },
  ]} />);
  add(L(10) - 0.05, ({ at }) => <Punch at={at} />, "punch");
  // YOU <-> FRIEND, Muse drops in between
  add(wAt("where", L(11)) - 0.05, ({ at }) => { const c = wAt("catch", wAt("where", L(11))); return <>
    <Header at={at}>Your private chats</Header>
    <Node x={230} y={520} r={110} color="#fff" label="You" at={at + 0.05} icon />
    <Node x={850} y={520} r={110} color="#fff" label="Friends" at={at + 0.2} icon />
    <Line d="M 345 520 L 735 520" color="rgba(255,255,255,0.8)" at={at + 0.35} w={4} dash />
    <Line d="M 540 530 L 540 860" color={PINK} at={c} dur={0.4} />
    <Node x={540} y={980} r={120} color={PINK} label="Muse catches you up" at={c + 0.2} src="muse/img/muse_charm.png" />
  </>; });
  add(L(12) - 0.05, ({ at }) => <Punch at={at} />, "punch");
  // CONTRAST: chatbot you visit vs lives in your DMs
  add(wAt("it", wAt("anymore", L(12))) - 0.05, ({ at }) => { const live = wAt("live", wAt("private", L(12))); return <>
    <Hero top="Art of" serif="Contrast" at={at} y={90} size={110} />
    <div style={{ position: "absolute", left: 90, top: 420, width: 400, height: 480, borderRadius: 26, border: "3px solid rgba(255,255,255,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: 0.75 }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "rgba(255,255,255,0.7)" }}>A</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "rgba(255,255,255,0.8)", textAlign: "center" }}>A chatbot<br />you visit</div>
    </div>
    <ContrastB at={at + 0.3} live={live} />
  </>; });
  // META'S PROMISE
  add(L(13) - 0.05, ({ at }) => <>
    <Header at={at}>Meta's promise</Header>
    <Glow x={540} y={700} r={400} color={GREEN} o={0.12} />
    <Item n={1} text="Nothing sent without your approval" x={90} y={420} at={wAt("nothing", L(13))} color={GREEN} ghost={at} />
    <Item n={2} text="Ask it to forget anything" x={90} y={620} at={wAt("forget", L(14)) - 0.2} color={GREEN} ghost={at} />
    <Item n={3} text="Undo what it did, anytime" x={90} y={820} at={wAt("undo", L(14)) - 0.1} color={GREEN} ghost={at} />
  </>);
  // ROLLOUT: country pills pop in sync; India dim
  add(L(15) - 0.05, ({ at }) => { const { t } = useT(); const yet = wAt("yet", L(15)); const ni = wAt("not", L(15)); return <>
    <Header at={at}>Rolling out in</Header>
    <Pill text="US" x={140} y={330} at={wAt("us", L(15))} color={GREEN} ghost={at} />
    <Pill text="Canada" x={400} y={330} at={wAt("canada", L(15))} color={GREEN} ghost={at} />
    <Pill text="Mexico" x={140} y={480} at={wAt("mexico", L(15))} color={GREEN} ghost={at} />
    <Pill text="Japan" x={480} y={480} at={wAt("japan", L(15))} color={GREEN} ghost={at} />
    <Pill text="Singapore" x={260} y={630} at={wAt("singapore", L(15))} color={GREEN} ghost={at} />
    <Pill text="India" x={400} y={840} at={ni} color={PINK} dim ghost={at} />
    {t >= ni ? <Line d="M 380 880 L 700 880" color={PINK} at={ni + 0.15} dur={0.3} w={7} /> : null}
    <Hero top="" serif="Not yet." at={yet - 0.05} y={980} size={130} />
  </>; });
  // QUESTION: full-screen to the end
  add(L(16) - 0.05, ({ at }) => <Punch at={at} />, "punch");
  return S;
};
const ContrastB: React.FC<{ at: number; live: number }> = ({ at, live }) => {
  const p = useSpring(at), g = useLin(live - 0.2, live + 0.3);
  return (
    <div style={{ position: "absolute", left: 590, top: 420, width: 400, height: 480, borderRadius: 26, border: `4px solid ${PINK}`, boxShadow: `0 0 ${20 + 40 * g}px ${PINK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`, background: `${PINK}${g > 0.5 ? "22" : "11"}` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: PINK }}>B</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff", textAlign: "center" }}>Lives in<br />your DMs</div>
    </div>
  );
};

const PEAK = { ov_swipe: 0.025, hit: 0.2, whoosh_big: 0.53 } as const;
type SX = keyof typeof PEAK;
const Sfx: React.FC<{ at: number; s: SX; v?: number }> = ({ at, s, v = 0.8 }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.max(0, Math.round((at - PEAK[s]) * fps))} durationInFrames={Math.round(2 * fps)}><Audio src={staticFile(`brand/sfx/${s}.wav`)} volume={v} /></Sequence>;
};

export const Nov25MuseDitto: React.FC = () => {
  const { t, fps } = useT();
  const S = scenes();
  const i = Math.max(0, S.filter((x) => t >= x.at).length - 1);
  const sc = S[i];
  return (
    <AbsoluteFill style={{ background: "#0A0A0B" }}>
      {sc.mode ? <sc.C at={sc.at} /> : (<>
        <Ground />
        <sc.C at={sc.at} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, height: 300, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.92) 55%, #0A0A0B 100%)" }} />
        <CardBack />
        <Presenter />
      </>)}
      <Caption top={sc.mode ? 1180 : 1290} size={sc.mode ? 62 : 54} />
      <Audio src={staticFile("today/voice.wav")} volume={0.9} />
      <Audio src={staticFile("brand/music/vibrant.mp3")} volume={(f) => interpolate(f / fps, [0, 0.4, VO_END - 1, VO_END], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
      <Sfx at={0.12} s="hit" v={0.7} />
      <Sfx at={L(10) - 0.05} s="whoosh_big" v={0.55} />
      <Sfx at={L(16) - 0.05} s="ov_swipe" v={0.7} />
    </AbsoluteFill>
  );
};
