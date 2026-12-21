// TEMPLATE (STORY EDIT v6). Copy to src/compositions/Today.tsx, rename, and REPLACE every shot with today's script.
// Reference build: the Gemini Helium story reel (2026-12-20, 7 AM). Same local edit style as Beal: story opener (the cheap plumber), real Google
// blog + CNBC crops on every claim, only 5-6 soft HeyGen sounds on the key moments (MINIMAL SOUND, 2026-12-22), and the user
// on camera only at key moments (hook, the "Google's own tests" flip, the CTA). Times are on the ORIGINAL voice timeline.
import React from "react";
import { AbsoluteFill, Freeze, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SANS, RED, PresenterCard, FullPresenter } from "../kit/v5";
import { K, Cut, Pop, Ink, PaperBg, Photo, Head, Zoom, Src, Logo, Strike, CommentBox, Cap } from "../kit/story";
import words from "../../public/today/words.json";
import keymap from "../../public/today/keymap.json";
import geom from "../../public/today/geom.json";

export const HELIUM_DURATION_SECONDS = 50.0 / K;
const H = "today/img/";

const Visuals: React.FC = () => (
  <>
    {/* 1. the cheap plumber (hook: full face first, then the card) */}
    <Cut a={0} b={1.8}><Photo src={H + "plumber.jpg"} pos="60% 40%" /></Cut>
    <Cut a={1.8} b={3.1}><Photo src={H + "flood.jpg"} pos="50% 70%" /><Head at={1.85} text="ONE LEAK" red="FLOODED BATHROOM" redAt={2.17} y={200} size={88} /></Cut>
    <Cut a={3.1} b={4.5}><Photo src={H + "money_b.jpg"} gray /><Head at={3.16} text="SO YOU END UP" red="PAYING TWICE" redAt={3.81} y={300} size={96} /></Cut>
    {/* 2. bridge */}
    <Cut a={4.5} b={6.55}><Ink /><Head at={4.57} text="CHEAP AI" y={420} size={130} /><Head at={5.83} text="" red="SAME PROBLEM" y={640} size={110} /></Cut>
    <Cut a={6.55} b={9.05}><PaperBg /><Logo at={6.82} src={H + "gemini_icon.png"} h={300} y={560} name="GOOGLE SAYS IT FIXED IT" /></Cut>
    {/* 3. the news */}
    <Cut a={9.05} b={11.9}><Zoom a={9.05} b={11.9} src={H + "s_blog.png"} iw={1800} box={[90, 330, 1260, 580]} w0={900} w1={1020} hl={{ at: 9.49, r: [[575, 350, 1250, 445], [92, 530, 265, 572]], ats: [9.49, 10.97] }} /><Src at={9.05} text="blog.google, Dec 18" /></Cut>
    <Cut a={11.9} b={15.2}><Zoom a={11.9} b={15.2} src={H + "q_price.png"} iw={1332} box={[0, 0, 1332, 240]} w0={940} w1={1040} hl={{ at: 12.54, r: [[450, 24, 1092, 90]] }} /><Head at={12.54} text="$1.50" red="PER 1M TOKENS" redAt={13.94} dark y={240} size={96} /></Cut>
    <Cut a={15.2} b={17.6}><Zoom a={15.2} b={17.6} src={H + "c_25.png"} iw={1302} box={[0, 0, 1302, 315]} w0={940} w1={1040} hl={{ at: 16.46, r: [[237, 123, 1290, 192], [24, 192, 720, 264]] }} /><Src at={15.2} text="CNBC, Dec 18" /></Cut>
    <Cut a={17.6} b={20.4}><PaperBg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", gap: 60, alignItems: "center" }}>
        <Pop at={17.83}><Img src={staticFile("today/img/openai.png")} style={{ height: 120 }} /></Pop>
        <Pop at={18.48}><Img src={staticFile("today/img/anthropic.png")} style={{ height: 76 }} /></Pop>
      </div>
      <Head at={18.9} text="HELIUM COSTS" red="25% LESS" redAt={18.9} dark y={760} size={104} /></Cut>
    {/* 4. the plumber part */}
    <Cut a={20.4} b={23.4}><Photo src={H + "plumber.jpg"} pos="60% 40%" /><Head at={20.43} text="THE REAL STORY" red="THE PLUMBER PART" redAt={21.58} y={220} size={88} /></Cut>
    <Cut a={23.4} b={26.2}><Zoom a={23.4} b={26.2} src={H + "q_revert.png"} iw={1260} box={[0, 450, 1260, 696]} w0={960} w1={1040} cy={760} hl={{ at: 24.74, r: [[573, 606, 894, 666]] }} /><Head at={24.74} text="UNDONE" red="40% LESS OFTEN" redAt={25.42} dark y={240} size={92} /></Cut>
    <Cut a={26.2} b={29.2}><Zoom a={26.2} b={29.2} src={H + "q_revert.png"} iw={1260} box={[0, 200, 1260, 380]} w0={960} w1={1040} cy={760} hl={{ at: 26.72, r: [[444, 225, 1155, 291], [24, 294, 345, 360]] }} /><Head at={27.02} text="CHANGES NOBODY ASKED FOR" red="CUT IN HALF" redAt={28.17} dark y={240} size={72} /></Cut>
    <Cut a={29.2} b={31.0}><Zoom a={29.2} b={31.0} src={H + "c_head.png"} iw={1302} box={[0, 0, 1302, 324]} w0={960} w1={1040} hl={{ at: 30.04, r: [[735, 156, 1134, 246], [24, 264, 330, 354]] }} /><Src at={29.2} text="CNBC" /></Cut>
    <Cut a={31.0} b={34.0}><Zoom a={31.0} b={34.0} src={H + "q_cost.png"} iw={1332} box={[0, 300, 1332, 552]} w0={960} w1={1040} cy={760} hl={{ at: 31.1, r: [[24, 390, 285, 450], [219, 411, 600, 471]], ats: [31.1, 32.82] }} /><Head at={31.1} text="20-30% CHEAPER" red="UP TO 2X FASTER" redAt={32.93} dark y={240} size={88} /></Cut>
    {/* 5. the flip (on camera) */}
    <Cut a={34.0} b={37.5}><Zoom a={34.0} b={37.5} src={H + "c_caveat.png"} iw={1302} box={[0, 300, 1302, 675]} w0={960} w1={1040} cy={700} hl={{ at: 35.59, r: [[978, 393, 1290, 462], [24, 480, 1290, 549]] }} /><Head at={35.93} text="" red="GOOGLE'S OWN TESTS" dark y={240} size={92} /></Cut>
    <Cut a={37.5} b={41.3}><Ink /><Logo at={37.6} src={H + "gemini_icon.png"} h={220} y={430} /><Head at={37.95} text="FREE USERS" y={660} size={110} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center" }}><Pop at={40.2}><span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 80, color: "#fff", background: RED, padding: "12px 34px", borderRadius: 20, boxShadow: "0 0 50px rgba(228,22,32,.6)" }}>ONLY IN AUTO MODE</span></Pop></div></Cut>
    {/* 6. the lesson */}
    <Cut a={41.3} b={44.35}><Ink /><Head at={41.42} text="DON'T LOOK AT" y={420} size={96} /><Head at={43.48} text="PRICE PER TOKEN" y={640} size={104} /><Strike at={43.9} x={80} y={700} w={920} /></Cut>
    <Cut a={44.35} b={46.2}><Photo src={H + "plumber.jpg"} pos="60% 40%" /><Head at={44.43} text="LOOK AT" red="THE FINISHED JOB" redAt={44.97} y={300} size={100} /></Cut>
    {/* 7. CTA (on camera) */}
    <Cut a={46.2} b={60}><Ink /><Head at={46.34} text="COMMENT" y={330} size={110} /><CommentBox at={46.64} sendAt={47.56} word="HELIUM" /><Head at={47.9} text="GOOGLE'S FULL NUMBERS" red="+ SIMPLE BREAKDOWN" redAt={48.7} y={1000} size={68} /></Cut>
  </>
);

const LIGHT: [number, number][] = [[6.55, 20.4], [23.4, 37.5]];
const KEYS = new Set(["helium", "gemini", "google", "cheaper", "twice", "plumber", "openai", "anthropic", "half", "free", "finished"]);
type Seg = { voice_start: number; voice_end: number; clip_start: number; clip_end: number };
const SEGS = keymap as Seg[];
const ROOM = "brand/rooms/dad7f0dc379045b6afb0065c773e1c59.png";
const PV = "today/presenter.webm";
const HOOK_FULL_END = 1.8 / K;
const endOf = (i: number) => SEGS[i].voice_end + (i === SEGS.length - 1 ? 1 : 0.05);
const onCard = (t: number) => SEGS.some((s, i) => t >= s.voice_start && t < endOf(i) && !(i === 0 && t < HOOK_FULL_END));

export const Helium: React.FC = () => {
  const ws = (words as { word: string; start: number; end: number }[]).map((w) => ({ w: w.word, s: w.start / K, e: w.end / K }));
  const f = useCurrentFrame(); const t = f / 30; const hookFull = t < HOOK_FULL_END;
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <Visuals />
      {SEGS.map((s, i) => {
        if (t < (i === 0 ? 0 : s.voice_start) || t >= endOf(i)) return null;
        const full = i === 0 && t < HOOK_FULL_END;
        if (i === 0 && t < s.voice_start) return <Freeze key="pre" frame={0}><FullPresenter src={PV} room={ROOM} at={0} geom={geom} /></Freeze>; // no photo flash before the first lip frame
        return <Sequence key={i} from={Math.round((s.voice_start - s.clip_start) * 30)} layout="none">
          {full ? <FullPresenter src={PV} room={ROOM} at={0} geom={geom} /> : <PresenterCard src={PV} room={ROOM} geom={geom} />}
        </Sequence>;
      })}
      {hookFull ? <Head at={0.23} text="THAT CHEAP" red="PLUMBER" redAt={0.88} y={1130} size={100} /> : null}
      <Cap words={ws} light={LIGHT} keys={KEYS} topAt={(tt) => (onCard(tt) ? 1230 : hookFull ? 1500 : 1390)} />
    </AbsoluteFill>
  );
};
