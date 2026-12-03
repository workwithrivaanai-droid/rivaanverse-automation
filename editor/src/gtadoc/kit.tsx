// "Game Doc" kit — documentary style (2026-11-23):
// real game footage/key art with a dark VHS grade for openers, a stylized low-poly 3D world for the explainer body,
// real screenshots in rounded inset cards with a chunky year chip, and small centred bold/regular captions at ~75% height.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBlock } from "@remotion/google-fonts/Bungee";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: block } = loadBlock("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["500", "800"], subsets: ["latin"] });

export const gd = {
  white: "#F7F4EE",
  ink: "#121318",
  dim: "rgba(247,244,238,0.62)",
  hot: "#FFB547", // single accent, used sparingly for one keyword
  fonts: { block, inter },
  out: Easing.bezier(0.16, 1, 0.3, 1),
} as const;

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};
export const useIn = (at: number, cfg = { damping: 15, stiffness: 160, mass: 0.6 }) => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config: cfg });
};
export const useProg = (from: number, to: number, ease = gd.out) => {
  const { t } = useT();
  return interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
};

/** Chunky block title with a dark outline + offset shadow (GTA-logo feel, OFL font). */
export const Title: React.FC<{ children: React.ReactNode; y: number; at: number; size?: number; color?: string; x?: number; w?: number; align?: "center" | "left" }> = ({ children, y, at, size = 200, color = gd.white, x = 40, w = 1000, align = "center" }) => {
  const q = useIn(at, { damping: 13, stiffness: 190, mass: 0.55 });
  const p = at <= 0 ? 1 : q;
  const s = Math.max(4, size * 0.05);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: gd.fonts.block, fontSize: size, lineHeight: 0.92, color, textTransform: "uppercase",
      WebkitTextStroke: `${s}px ${gd.ink}`, paintOrder: "stroke fill", textShadow: `${s * 0.9}px ${s * 1.1}px 0 ${gd.ink}, 0 18px 40px rgba(0,0,0,0.55)`,
      opacity: p, transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px) scale(${interpolate(p, [0, 1], [1.12, 1])})` }}>
      {children}
    </div>
  );
};

/** Year chip: big block year + game name in Inter beside it. */
export const YearChip: React.FC<{ year: string; name: string; x: number; y: number; at: number; size?: number }> = ({ year, name, x, y, at, size = 120 }) => {
  const q = useIn(at);
  const p = at <= 0 ? 1 : q;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "flex-end", gap: 18, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)` }}>
      <div style={{ fontFamily: gd.fonts.block, fontSize: size, lineHeight: 0.85, color: gd.white, WebkitTextStroke: `5px ${gd.ink}`, paintOrder: "stroke fill", textShadow: `5px 6px 0 ${gd.ink}` }}>{year}</div>
      <div style={{ fontFamily: gd.fonts.inter, fontWeight: 500, fontSize: size * 0.3, color: gd.white, paddingBottom: size * 0.06, textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>{name}</div>
    </div>
  );
};

/** Rounded inset card with a real screenshot or video clip. */
export const Inset: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; video?: boolean; startFrom?: number; pixel?: boolean; pos?: string; label?: string; rot?: number; zoom?: number }> = ({ src, x, y, w, h, at, video, startFrom = 0, pixel, pos = "50% 50%", label, rot = 0, zoom = 1 }) => {
  const p = useIn(at, { damping: 15, stiffness: 150, mass: 0.6 });
  const { t, fps } = useT();
  const z = 1 + 0.03 * Math.max(0, t - at);
  const q = at <= 0 ? 1 : p;
  const media: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z * zoom})`, transformOrigin: pos, imageRendering: pixel ? "pixelated" : undefined };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: q, transform: `translateY(${interpolate(q, [0, 1], [50, 0])}px) scale(${interpolate(q, [0, 1], [0.92, 1])}) rotate(${rot}deg)` }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: "hidden", border: "3px solid rgba(247,244,238,0.9)", boxShadow: "0 26px 60px rgba(0,0,0,0.55)" }}>
        {video ? <Sequence from={Math.max(0, Math.round((at - 0.2) * fps))} layout="none"><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(startFrom * fps)} style={media} /></Sequence> : <Img src={staticFile(src)} style={media} />}
      </div>
      {label ? <div style={{ marginTop: 10, fontFamily: gd.fonts.inter, fontWeight: 500, fontSize: 22, letterSpacing: 1, color: gd.dim, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{label}</div> : null}
    </div>
  );
};

/** Full-bleed real footage with slow push, used for openers/closers. */
export const Footage: React.FC<{ src: string; startFrom: number; at?: number; push?: number; pos?: string; base?: number }> = ({ src, startFrom, at = 0, push = 0.05, pos = "50% 50%", base = 1.42 }) => {
  const { t, fps } = useT();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sequence from={Math.max(0, Math.round((at - 0.2) * fps))} layout="none">
        <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(startFrom * fps)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${base + push * Math.max(0, t - at)})` }} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Dark documentary grade + VHS scanlines + vignette. strength 0..1 */
export const Grade: React.FC<{ strength?: number; vhs?: boolean }> = ({ strength = 1, vhs = true }) => {
  const { frame } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,14,${0.35 * strength}) 0%, rgba(10,10,14,${0.1 * strength}) 35%, rgba(10,10,14,${0.55 * strength}) 70%, rgba(10,10,14,${0.85 * strength}) 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.6) 100%)" }} />
      {vhs ? <AbsoluteFill style={{ opacity: 0.16 * strength, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 2px, transparent 2px, transparent 5px)", backgroundPosition: `0 ${frame % 5}px` }} /> : null}
    </AbsoluteFill>
  );
};

/** Bottom fade so captions read over bright 3D scenes. */
export const CaptionBed: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, transparent 58%, rgba(14,15,20,0.55) 72%, rgba(14,15,20,0.75) 100%)" }} />;

export type W = { w: string; s: number; e: number };
/** Reference-style captions: ~3-5 words, centred at y≈1400, key words bold white, others medium + slightly dim. */
export const Captions: React.FC<{ words: W[]; top?: number; keys?: string[]; size?: number }> = ({ words, top = 1390, keys = [], size = 54 }) => {
  const { t } = useT();
  const pages: W[][] = [];
  words.forEach((w, i) => {
    const page = pages[pages.length - 1];
    const prev = words[i - 1];
    const brk = !page || page.length >= 5 || page.map((x) => x.w).join(" ").length + w.w.length > 26 || /[.?!]$/.test(prev.w) || w.s - prev.e > 0.35;
    if (brk) pages.push([w]);
    else page.push(w);
  });
  const page = pages.find((p, i) => t >= p[0].s - 0.05 && (i === pages.length - 1 || t < pages[i + 1][0].s - 0.05));
  if (!page || t > page[page.length - 1].e + 0.5) return null;
  const strip = (x: string) => x.replace(/[.,?!'’"“”]/g, "").toLowerCase();
  const isKey = (w: string) => keys.some((k) => strip(w) === strip(k));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: gd.fonts.inter, fontSize: size, lineHeight: 1.2, letterSpacing: -0.5, textShadow: "0 3px 16px rgba(0,0,0,0.85)" }}>
      {page.map((w, i) => {
        const on = t >= w.s - 0.03;
        const key = isKey(w.w);
        return (
          <span key={i} style={{ fontWeight: key ? 800 : 500, color: key ? gd.white : on ? "rgba(247,244,238,0.86)" : "rgba(247,244,238,0.45)" }}>
            {w.w}{i < page.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};
