// PREMIUM KIT v3 (2026-12-05). The locked reel look, rebuilt after studying the 3 premium reference reels frame by frame
// and measuring their sound. Every daily reel is built from these pieces (see templates/PresenterReelV3.template.tsx).
//
// LOOK
// - Near-black ground, faint dot grid, a soft colored glow behind the current panel.
// - Section headline at the top: line 1 bold white sans, line 2 RED italic serif. No underline.
// - ONE clean UI panel at a time, centered: dark surface, thin light border, soft glow. Content is rebuilt as clean UI
//   (stat rows, article card with a highlighted quote, numbered list, bars, real photo, real logos), never a raw web
//   screenshot with breadcrumbs, links or page clutter.
// - Presenter card at the bottom (top at 1405 px); the cut-out presenter's head rises ABOVE the card edge (edge at eye level).
// - One word of caption at a time, just above the head. Key words in red.
// - Full-screen presenter punch-ins (head + chest + hands), at least 1.5 s each, about every 8-12 s. Never quick in-and-out.
// - CALM + READABLE (user, 2026-12-05): every panel stays up long enough to read (at least 2.5-3 s); change comes from
//   build steps INSIDE a panel (rows, highlights, counters), not from swapping panels. Never add cuts just to hit numbers.
// SOUND (measured from the references)
// - Music: a deep, bass-heavy bed (about 85-95% of its energy under 120 Hz), about 14-15 dB under the voice, all the way through.
// - Effects: soft, warm swishes (about 0.8-1.2 kHz, soft 0.1-0.2 s attack), about 60-80 per minute, about 6-10 dB under the
//   voice. NO clicks, pops, ticks or taps; no booms or bass drops.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { gd } from "../gtadoc/kit";

const { fontFamily: SERIF_F } = loadSerif("italic");
export const SERIF = SERIF_F;
export const SANS = gd.fonts.inter;
export const FPS = 30;

/** Accent: the reference red. RED for text/highlights, RED_DEEP for filled badges. */
export const RED = "#FF4048";
export const RED_DEEP = "#C8101C";
export const GREEN = "#3DDC84";
export const INK = "#0E0E11";

// ---------- time ----------
export const useT = () => useCurrentFrame() / FPS;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lin = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const spr = (t: number, at: number, cfg = { damping: 15, stiffness: 170, mass: 0.6 }) =>
  spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: cfg });

// ---------- layout ----------
export const CARD = { top: 1405, side: 66, r: 46 };
export const STAGE = { top: 330, bottom: 1150 }; // the panel area between the headline and the caption
/** Presenter source is HeyGen 16:9 (1920x1080) with alpha; head top ~y55, eyes ~y230, face center x ~945. */
export type Geom = { w: number; h: number; eyeY: number; faceX: number; headTop?: number };
export const SRC: Geom = { w: 1920, h: 1080, eyeY: 240, faceX: 945 }; // default; pass today/geom.json (tools/presenter_geom.py)
const K = 0.6; // presenter scale inside the card (head to hands visible, body ~60% of the card width)

export const Ground: React.FC<{ glow?: string }> = ({ glow = "rgba(255,64,72,0.16)" }) => (
  <AbsoluteFill style={{ background: "#060607" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.7px)", backgroundSize: "26px 26px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 36% at 50% 36%, ${glow} 0%, transparent 72%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 40%, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

/** Presenter card: the look's empty studio inside a rounded card; the cut-out presenter in front, head above the edge. */
export const PresenterCard: React.FC<{ src: string; room: string; geom?: Geom }> = ({ src, room, geom = SRC }) => {
  const k = K * (1920 / geom.w);                 // same on-screen size whatever the source resolution
  const vw = geom.w * k, vh = geom.h * k;
  const top = CARD.top - geom.eyeY * k;          // card edge at eye level: the head rises above the card
  const left = 540 - geom.faceX * k;             // face centered
  const box = { left: CARD.side, right: CARD.side };
  return (
    <>
      <div style={{ position: "absolute", ...box, top: CARD.top, bottom: -60, borderRadius: CARD.r, overflow: "hidden", background: "#111",
        boxShadow: "0 0 0 1.5px rgba(255,255,255,0.08), 0 -14px 50px rgba(0,0,0,0.85)" }}>
        <Img src={staticFile(room)} style={{ position: "absolute", left: left - CARD.side, top: top - CARD.top, width: vw, height: vh, objectFit: "cover", filter: "blur(2px) brightness(0.8)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 90% at 50% 20%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
      </div>
      <div style={{ position: "absolute", ...box, top: CARD.top - 260, bottom: 0, overflow: "hidden", borderRadius: `0 0 ${CARD.r}px ${CARD.r}px` }}>
        <OffthreadVideo src={staticFile(src)} transparent muted style={{ position: "absolute", left: left - CARD.side, top: top - (CARD.top - 260), width: vw, height: vh }} />
      </div>
    </>
  );
};

/** Full-screen punch-in: head, chest and hands fill the frame (a thin strip of desk is fine). */
export const FullPresenter: React.FC<{ src: string; room: string; at: number; zoom?: number; geom?: Geom }> = ({ src, room, at, zoom = 1.85, geom = SRC }) => {
  const t = useT();
  const z = (zoom + 0.025 * Math.max(0, t - at)) * (1920 / geom.w);
  const vw = geom.w * z, vh = geom.h * z;
  const left = 540 - geom.faceX * z, top = Math.min(0, 1920 - vh) * 0.5 - 20 * z;
  const st = { position: "absolute" as const, left, top, width: vw, height: vh };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(room)} style={{ ...st, objectFit: "cover", filter: "blur(6px) brightness(0.75)" }} />
      <OffthreadVideo src={staticFile(src)} transparent muted style={st} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 18%, transparent 68%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- typography ----------
/** Section headline: bold white line + red italic serif line. Holds for the whole section. */
export const Headline: React.FC<{ at: number; top: string; serif?: string; y?: number }> = ({ at, top, serif, y = 118 }) => {
  const t = useT();
  const p1 = spr(t, at), p2 = spr(t, at + 0.15);
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", letterSpacing: -1.6, lineHeight: 1.05, opacity: p1, transform: `translateY(${(1 - p1) * -16}px)` }}>{top}</div>
      {serif ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: RED, lineHeight: 1.05, marginTop: 2, opacity: p2, transform: `translateY(${(1 - p2) * 16}px)`,
        textShadow: "0 0 30px rgba(255,64,72,0.35)" }}>{serif}</div> : null}
    </div>
  );
};

/** One word at a time, just above the presenter's head. Key words in red. */
export const Captions: React.FC<{ words: { w: string; s: number; e: number }[]; keys: Set<string>; full: (t: number) => boolean }> = ({ words, keys, full }) => {
  const t = useT();
  const i = words.findIndex((w, k) => t >= w.s - 0.04 && t < (words[k + 1]?.s ?? w.e + 0.3) - 0.04);
  if (i < 0) return null;
  const w = words[i];
  const txt = w.w.replace(/[.,!?;:]+$/, "");
  const key = keys.has(txt.toLowerCase().replace(/[^a-z0-9.$%]/g, ""));
  const p = spr(t, w.s - 0.04, { damping: 14, stiffness: 300, mass: 0.35 });
  const f = full(t);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: f ? 1430 : 1206, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: f ? 78 : 58,
      letterSpacing: -1.2, color: key ? RED : "#fff", textShadow: "0 4px 22px rgba(0,0,0,0.95)", transform: `scale(${0.88 + 0.12 * p})` }}>{txt}</div>
  );
};

// ---------- panels ----------
/** The clean UI panel: dark surface, thin light border, soft glow; rises in, floats, slides out. */
export const Panel: React.FC<{ a: number; b: number; w?: number; h: number; y?: number; x?: number; glow?: string; pad?: number; children: React.ReactNode }> =
  ({ a, b, w = 960, h, y, x, glow = "rgba(255,64,72,0.40)", pad = 0, children }) => {
  const t = useT();
  if (t < a - 0.05 || t >= b) return null;
  const pin = spr(t, a), pout = easeOut(lin(t, b - 0.22, b));
  const top = y ?? STAGE.top + (STAGE.bottom - STAGE.top - h) / 2;
  const left = x ?? (1080 - w) / 2;
  const drift = Math.sin((t - a) * 1.2) * 5; // gentle, calm float
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, borderRadius: 30, background: "linear-gradient(180deg, #24242b, #17171c)", overflow: "hidden",
      border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: `0 0 70px ${glow}, 0 30px 90px rgba(0,0,0,0.8)`,
      opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 90 + drift - pout * 40}px) scale(${(0.9 + 0.1 * pin) * (1 - 0.06 * pout)})`, filter: `blur(${(1 - pin) * 6}px)` }}>
      <div style={{ position: "absolute", inset: 0, padding: pad, transform: `scale(${1 + 0.012 * Math.max(0, t - a)})`, transformOrigin: "50% 40%" }}>{children}</div>
      {/* light sweep across the panel every ~2.4 s: keeps the panel alive */}
      <div style={{ position: "absolute", top: -200, bottom: -200, width: 160, left: -300 + (((t - a) % 3.5) / 3.5) * (w + 600), transform: "rotate(18deg)",
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)", pointerEvents: "none" }} />
    </div>
  );
};

/** Appears at `at` with a spring rise (use inside panels for build steps). */
export const Rise: React.FC<{ at: number; dy?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dy = 30, children, style }) => {
  const t = useT(); const p = spr(t, at);
  return <div style={{ opacity: clamp01(p * 1.4), transform: `translateY(${(1 - p) * dy}px)`, ...style }}>{children}</div>;
};

/** Small source row: real logo + source name (proof that the numbers are real). */
export const SourceRow: React.FC<{ logo: string; name: string; at: number; logoBg?: string }> = ({ logo, name, at, logoBg = "#fff" }) => (
  <Rise at={at} style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 64, height: 64, borderRadius: 16, background: logoBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile(logo)} style={{ width: "66%", height: "66%", objectFit: "contain" }} />
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.75)" }}>{name}</div>
  </Rise>
);

/** Stat rows (label left, value right). Rows rise in one by one; `hot` rows get the red box at `hotAt`. */
export const StatRows: React.FC<{ rows: { at: number; label: string; value: string; hotAt?: number }[] }> = ({ rows }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {rows.map((r, i) => {
        const hot = r.hotAt !== undefined && t >= r.hotAt; const hp = r.hotAt !== undefined ? easeOut(lin(t, r.hotAt, r.hotAt + 0.3)) : 0;
        return (
          <Rise key={i} at={r.at}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 30px", borderRadius: 18,
              background: hot ? "rgba(255,64,72,0.12)" : "rgba(255,255,255,0.04)", border: `2px solid ${hot ? RED : "rgba(255,255,255,0.08)"}`,
              boxShadow: hot ? `0 0 ${30 * hp}px rgba(255,64,72,0.55)` : "none" }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,0.8)" }}>{r.label}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -2, color: hot ? RED : "#fff" }}>{r.value}</div>
            </div>
          </Rise>
        );
      })}
    </div>
  );
};

/** Clean article card: source row, bold title, a quote whose key phrase gets a red highlighter sweep at `markAt`. */
export const ArticleCard: React.FC<{ at: number; logo: string; source: string; logoBg?: string; title: string; before: string; mark: string; after?: string; markAt: number }> =
  ({ at, logo, source, logoBg, title, before, mark, after = "", markAt }) => {
  const t = useT(); const m = easeOut(lin(t, markAt, markAt + 0.5));
  return (
    <div style={{ padding: "44px 48px", display: "flex", flexDirection: "column", gap: 28 }}>
      <SourceRow logo={logo} name={source} at={at} logoBg={logoBg} />
      <Rise at={at + 0.15}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.1, letterSpacing: -1.4, color: "#fff" }}>{title}</div></Rise>
      <Rise at={at + 0.3}>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 42, lineHeight: 1.4, color: "rgba(255,255,255,0.72)" }}>
          {before}
          <span style={{ color: m > 0.5 ? "#fff" : undefined, backgroundImage: `linear-gradient(90deg, rgba(255,64,72,0.55), rgba(255,64,72,0.55))`, backgroundRepeat: "no-repeat",
            backgroundSize: `${m * 100}% 100%`, borderRadius: 6, padding: "0 4px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{mark}</span>
          {after}
        </div>
      </Rise>
    </div>
  );
};

/** Big number that counts up, with a label. */
export const BigStat: React.FC<{ at: number; to: number; fmt: (v: number) => string; label: string; color?: string; size?: number; dur?: number }> =
  ({ at, to, fmt, label, color = "#fff", size = 210, dur = 0.6 }) => {
  const t = useT(); const p = spr(t, at); const v = to * easeOut(lin(t, at, at + dur));
  return (
    <div style={{ textAlign: "center", opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.04, color, lineHeight: 1, textShadow: color === "#fff" ? "0 0 50px rgba(255,255,255,0.15)" : `0 0 50px ${color}66` }}>{fmt(v)}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "rgba(255,255,255,0.7)", marginTop: 10 }}>{label}</div>
    </div>
  );
};

/** Numbered list with red "01" badges (items rise one by one; the current one is bright). */
export const NumberedList: React.FC<{ items: { at: number; text: string }[] }> = ({ items }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((it, i) => {
        const cur = t >= it.at && (items[i + 1] ? t < items[i + 1].at : true);
        return (
          <Rise key={i} at={it.at}>
            <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 26px", borderRadius: 18, background: "rgba(255,255,255,0.05)",
              border: `2px solid ${cur ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.1)"}`, opacity: cur ? 1 : 0.6 }}>
              <div style={{ minWidth: 86, height: 70, borderRadius: 12, background: RED_DEEP, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: "#fff", letterSpacing: -0.8 }}>{it.text}</div>
            </div>
          </Rise>
        );
      })}
    </div>
  );
};

/** Horizontal bars that grow (value 0..1), with labels; `hot` bar in red. */
export const Bars: React.FC<{ at: number; bars: { label: string; v: number; text: string; hot?: boolean }[] }> = ({ at, bars }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      {bars.map((b, i) => {
        const g = easeOut(lin(t, at + i * 0.25, at + i * 0.25 + 0.7));
        return (
          <Rise key={i} at={at + i * 0.25}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "rgba(255,255,255,0.75)", marginBottom: 10 }}>{b.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ height: 54, width: `${b.v * 72 * g}%`, borderRadius: 12, background: b.hot ? `linear-gradient(90deg, ${RED_DEEP}, ${RED})` : "rgba(255,255,255,0.22)",
                boxShadow: b.hot ? "0 0 30px rgba(255,64,72,0.5)" : "none" }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: b.hot ? RED : "#fff", opacity: g }}>{b.text}</div>
            </div>
          </Rise>
        );
      })}
    </div>
  );
};

/** A real photo filling the panel, slow push-in, optional label chip at the bottom. */
export const Photo: React.FC<{ src: string; a: number; label?: string; labelAt?: number; pos?: string; zoom?: number }> = ({ src, a, label, labelAt = a + 0.4, pos = "50% 50%", zoom = 1 }) => {
  const t = useT(); const lp = spr(t, labelAt);
  return (
    <>
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom + 0.03 * Math.max(0, t - a)})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.75))" }} />
      {label ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", opacity: lp, transform: `translateY(${(1 - lp) * 20}px)` }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, background: "rgba(10,10,12,0.85)", border: "1.5px solid rgba(255,255,255,0.25)", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#fff" }}>{label}</div>
      </div> : null}
    </>
  );
};

/** App-icon tile with a real logo. */
export const LogoTile: React.FC<{ at: number; src: string; bg: string; size?: number; rot?: number }> = ({ at, src, bg, size = 220, rot = 0 }) => {
  const t = useT(); const p = spr(t, at, { damping: 11, stiffness: 190, mass: 0.6 });
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.23, background: bg, display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 24px 60px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.1)", transform: `scale(${p}) rotate(${rot * p}deg)` }}>
      <Img src={staticFile(src)} style={{ width: "62%", height: "62%", objectFit: "contain" }} />
    </div>
  );
};

/** Pill chip (outline or solid red). */
export const Pill: React.FC<{ at: number; children: React.ReactNode; solid?: boolean; size?: number }> = ({ at, children, solid, size = 40 }) => {
  const t = useT(); const p = spr(t, at, { damping: 12, stiffness: 220, mass: 0.5 });
  return (
    <div style={{ display: "inline-block", padding: `${size * 0.35}px ${size * 0.8}px`, borderRadius: 999, background: solid ? RED_DEEP : "rgba(255,255,255,0.05)",
      border: `2px solid ${solid ? RED : "rgba(255,255,255,0.3)"}`, boxShadow: solid ? "0 0 30px rgba(255,64,72,0.45)" : "none",
      fontFamily: SANS, fontWeight: 800, fontSize: size, color: "#fff", whiteSpace: "nowrap", opacity: clamp01(p * 1.5), transform: `scale(${0.6 + 0.4 * p})` }}>{children}</div>
  );
};

/** CTA panel content: Comment "KEYWORD" + a link button (what they get). */
export const CommentCTA: React.FC<{ at: number; keyword: string; what: string }> = ({ at, keyword, what }) => {
  const t = useT(); const pulse = 1 + 0.03 * Math.sin((t - at) * 6);
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <Rise at={at}><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff" }}>Comment</div></Rise>
      <Rise at={at + 0.15}><div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 110, color: RED, lineHeight: 1, textShadow: "0 0 40px rgba(255,64,72,0.45)" }}>"{keyword}"</div></Rise>
      <Rise at={at + 0.35}><div style={{ transform: `scale(${pulse})`, padding: "22px 44px", borderRadius: 20, background: RED_DEEP, border: `2px solid ${RED}`, boxShadow: "0 0 40px rgba(255,64,72,0.5)",
        fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff" }}>🔗 {what}</div></Rise>
    </div>
  );
};

// ---------- sound ----------
/** Soft effects library (CC0, see public/brand/sfx/soft/CREDITS.md). Never loud/sharp clicks, pops or ticks.
 *  2026-12-07 (user picked by ear): "tap" = damped tap when a logo/tile lands, "click" = soft UI moment, "glass" = light accent. */
const SWISH = ["swish_1", "swish_4", "swish_1_0.89", "swish_2", "swish_1_1.12"];
export type Hit = [number, "swish" | "glitch" | "thud" | "riser" | "tap" | "click" | "glass"];
const ONE: Record<string, string> = { glitch: "glitch_soft", thud: "thud_soft", riser: "riser_soft", tap: "tap_soft", click: "click_soft", glass: "glass_soft" };
/** volumes are relative; the mix check (editor/tools/edit_check.py) verifies the result against the reference numbers */
export const Sound: React.FC<{ voice: string; music: string; hits: Hit[]; dur: number; stem?: "all" | "voice" | "bed" | "sfx"; musicVol?: number; sfxVol?: number }> =
  ({ voice, music, hits, dur, stem = "all", musicVol = 0.17, sfxVol = 0.12 }) => {
  let n = 0;
  return (
    <>
      {stem === "all" || stem === "voice" ? <Audio src={staticFile(voice)} /> : null}
      {stem !== "voice" ? <>{/* stem "sfx" = effects only (no music), so edit_check measures the effects, not the bed's beat */}
        {stem !== "sfx" ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 8, dur * FPS - 30, dur * FPS], [0, musicVol, musicVol, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /> : null}
        {hits.map(([at, kind], i) => {
          const file = kind === "swish" ? SWISH[n++ % SWISH.length] : ONE[kind];
          const from = Math.max(0, Math.round((kind === "riser" ? at - 1.6 : kind === "tap" || kind === "click" || kind === "glass" ? at - 0.01 : at - 0.08) * FPS));
          const v = kind === "glitch" ? sfxVol * 0.6 : kind === "riser" ? sfxVol * 0.8 : kind === "click" || kind === "glass" ? sfxVol * 0.8 : sfxVol;
          return <Sequence key={i} from={from} layout="none"><Audio src={staticFile(`brand/sfx/soft/${file}.wav`)} volume={v} /></Sequence>;
        })}
      </> : null}
    </>
  );
};
