// TEMPLATE: copy into src/compositions/ before use (imports are relative to src/compositions/). Data comes from public/today/.
// Nov25 Muse reel: 4 branded cover options in the presenter-reel look: near-black + dot grid, Inter 800 + Instrument Serif
// italic with a pink underline, real Muse/Instagram visuals, the user's cut-out from the HeyGen render. Key content kept inside
// the 3:4 grid crop (y 240-1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { gd } from "../gtadoc/kit";

const { fontFamily: SERIF } = loadSerif("italic");
const SANS = gd.fonts.inter;
const PINK = "#FF2E63";
const GREEN = "#3DFF8B";
const PURPLE = "#B46CFF";

const Ground: React.FC<{ glow?: string; gy?: number }> = ({ glow = PURPLE, gy = 55 }) => (
  <AbsoluteFill style={{ background: "#0A0A0B" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1.6px, transparent 1.8px)", backgroundSize: "26px 26px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% ${gy}%, ${glow}40 0%, transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 45%, transparent 45%, rgba(0,0,0,0.65) 100%)" }} />
  </AbsoluteFill>
);
const Handle: React.FC<{ y?: number }> = ({ y = 270 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: "rgba(255,255,255,0.6)" }}>@RIVAANVERSE.AI</div>
);
const Title: React.FC<{ top: string; serif: string; y: number; size?: number; topSize?: number }> = ({ top, serif, y, size = 150, topSize }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: topSize ?? size * 0.52, color: "#fff", letterSpacing: -2, lineHeight: 1.05 }}>{top}</div>
    <div style={{ display: "inline-block", position: "relative", fontFamily: SERIF, fontStyle: "italic", fontSize: size, color: "#fff", lineHeight: 1.0, marginTop: 4 }}>
      {serif}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 2, height: 6, background: PINK, boxShadow: `0 0 18px ${PINK}` }} />
    </div>
  </div>
);
/** The user's transparent cut-out with a soft rim glow. */
const Me: React.FC<{ src: string; x: number; y: number; w: number; glow?: string }> = ({ src, x, y, w, glow = PURPLE }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, filter: `drop-shadow(0 0 40px ${glow}55) drop-shadow(0 30px 60px rgba(0,0,0,0.8))`,
    WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)", maskImage: "linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)" }} />
);
const Fade: React.FC<{ from?: number }> = ({ from = 1500 }) => <div style={{ position: "absolute", left: 0, right: 0, top: from, bottom: 0, background: "linear-gradient(180deg, rgba(10,10,11,0), #0A0A0B 80%)" }} />;
const Phone: React.FC<{ src: string; x: number; y: number; w: number; rot?: number }> = ({ src, x, y, w, rot = 0 }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.85))" }} />
);
const Tag: React.FC<{ x: number; y: number; w: number; h: number; color: string; text?: string; rot?: number }> = ({ x, y, w, h, color, text, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `5px solid ${color}`, borderRadius: 12, background: `${color}22`, boxShadow: `0 0 30px ${color}, inset 0 0 20px ${color}55`, transform: `rotate(${rot}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 44, color, textShadow: `0 0 14px ${color}` }}>{text}</div>
);
const MuseOrb: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `6px solid ${PINK}`, boxShadow: `0 0 60px ${PINK}, inset 0 0 40px ${PINK}66`, overflow: "hidden", background: "#f6f2ee" }}>
    <Img src={staticFile("muse/img/muse_charm.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.55)" }} />
  </div>
);

/** 1: Meta put an AI inside your DMs: real Muse chat phone + you pointing. */
export const MuseCover1: React.FC = () => (
  <AbsoluteFill>
    <Ground glow={PURPLE} gy={60} />
    <Handle />
    <Title top="Meta put an AI" serif="inside your DMs" y={330} size={150} />
    <Phone src="muse/img/phone1.png" x={560} y={700} w={430} rot={8} />
    <Tag x={590} y={930} w={420} h={110} color={GREEN} rot={8} />
    <Me src="muse/cover/me_15.5.png" x={-60} y={780} w={720} />
    <Fade from={1560} />
  </AbsoluteFill>
);
/** 2: Would you let an AI into your DMs? Your sceptical look + Muse orb. */
export const MuseCover2: React.FC = () => (
  <AbsoluteFill>
    <Ground glow={PINK} gy={62} />
    <Handle />
    <Title top="Would you let an AI" serif="into your DMs?" y={330} size={150} />
    <MuseOrb x={840} y={820} r={150} />
    <div style={{ position: "absolute", left: 700, top: 990, width: 280, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff" }}>Meta's Muse</div>
    <Me src="muse/cover/me_31.9.png" x={70} y={720} w={760} glow={PINK} />
    <Fade from={1560} />
  </AbsoluteFill>
);
/** 3: The one line I can't stop thinking about: the document mock with the real highlighted sentence. */
export const MuseCover3: React.FC = () => (
  <AbsoluteFill>
    <Ground glow="#FFE45C" gy={45} />
    <Handle />
    <Title top="The one line I can't" serif="stop thinking about" y={330} size={130} />
    <div style={{ position: "absolute", left: 110, top: 600, width: 860, height: 470, borderRadius: 16, border: "3px solid rgba(255,255,255,0.85)", background: "linear-gradient(180deg, #141416, #0c0c0d)", boxShadow: "0 0 50px rgba(255,255,255,0.18)", transform: "rotate(-3deg)" }}>
      <div style={{ textAlign: "center", marginTop: 30, fontFamily: SANS, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#fff" }}>META'S MUSE, IN YOUR DMS</div>
      {[0.8, 0.55].map((w, i) => <div key={i} style={{ height: 13, width: `${w * 80}%`, marginLeft: "10%", marginTop: 26, background: "rgba(255,255,255,0.22)", borderRadius: 7 }} />)}
      <div style={{ marginLeft: "8%", marginRight: "8%", marginTop: 30 }}>
        {["catch up on conversations", "you missed in your", "other DMs"].map((l, i) => (
          <div key={i} style={{ display: "inline-block", background: "#FFE45C", color: "#111", fontFamily: SANS, fontWeight: 800, fontSize: 46, lineHeight: 1.2, padding: "0 10px", margin: "4px 0", borderRadius: 4, boxShadow: "0 0 30px rgba(255,228,92,0.5)" }}>{l}</div>
        ))}
      </div>
    </div>
    <Me src="muse/cover/me_9.png" x={190} y={880} w={700} glow="#FFE45C" />
    <Fade from={1580} />
  </AbsoluteFill>
);
/** 4: Muse is in your Instagram DMs: three real Muse screens fanned behind you. */
export const MuseCover4: React.FC = () => (
  <AbsoluteFill>
    <Ground glow={PURPLE} gy={50} />
    <Handle />
    <Title top="Meta's new AI is" serif="in your DMs" y={330} size={160} />
    <Phone src="muse/img/phone1.png" x={30} y={600} w={330} rot={-12} />
    <Phone src="muse/img/phone3.png" x={720} y={600} w={330} rot={12} />
    <Phone src="muse/img/phone2.png" x={370} y={570} w={340} />
    <Tag x={385} y={596} w={310} h={104} color={PURPLE} />
    <Me src="muse/cover/me_45.png" x={200} y={860} w={680} />
    <Fade from={1580} />
  </AbsoluteFill>
);

/** 2 (clean, chosen): no presenter; title + a big glowing Muse orb, centred. */
export const MuseCover2Clean: React.FC = () => (
  <AbsoluteFill>
    <Ground glow={PINK} gy={58} />
    <Handle />
    <Title top="Would you let an AI" serif="into your DMs?" y={330} size={150} />
    <MuseOrb x={540} y={1010} r={270} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1320, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, color: "#fff", letterSpacing: -1 }}>Meta's Muse</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1392, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,0.6)" }}>now inside Instagram DMs</div>
  </AbsoluteFill>
);

/** 2 (clean + presenter card): as the reel, card top at 73% (y 1405), 6% margins, rounded top, studio inside, user in front with hair over the edge. */
export const MuseCover2Card: React.FC = () => {
  const CT = 1405, SIDE = 66, R = 46;
  const vw = 720 * 0.36 * 1.5, vh = 1280 * 0.36 * 1.5;
  return (
    <AbsoluteFill>
      <Ground glow={PINK} gy={48} />
      <Handle />
      <Title top="Would you let an AI" serif="into your DMs?" y={330} size={150} />
      <MuseOrb x={540} y={870} r={220} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1115, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff", letterSpacing: -1 }}>Meta's Muse</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1183, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "rgba(255,255,255,0.6)" }}>now inside Instagram DMs</div>
      <div style={{ position: "absolute", left: SIDE, right: SIDE, top: CT, bottom: -60, borderRadius: R, overflow: "hidden", background: "#111", boxShadow: "0 -10px 50px rgba(0,0,0,0.8)" }}>
        <Img src={staticFile("brand/studio.png")} style={{ position: "absolute", left: "50%", top: -70, height: 640, transform: "translateX(-50%)", filter: "blur(1.5px) brightness(0.85)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 90% at 50% 30%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: SIDE, right: SIDE, top: CT - 200, bottom: 0, overflow: "hidden", borderRadius: `0 0 ${R}px ${R}px` }}>
        <Img src={staticFile("muse/cover/me_41.9.png")} style={{ position: "absolute", left: (1080 - 2 * SIDE - vw) / 2, top: 200 - vh * 0.2 - 30, width: vw, height: vh,
          WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)", maskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)" }} />
      </div>
    </AbsoluteFill>
  );
};
