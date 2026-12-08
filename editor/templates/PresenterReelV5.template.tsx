// TEMPLATE v5 (2026-12-09, REPLACES the glass template): copy into src/compositions/Today.tsx and register it as "Today" with
// defaultProps={{ stem: "all" }} (the quality gate also renders stems "voice", "bed" and "sfx").
// Build ONLY from src/kit/v5.tsx (read its header). This file is the worked example: the AutoClip reel re-cut in the
// reference-creator style the user approved on 2026-12-08 (benchmark). Keep the STRUCTURE and the motion vocabulary,
// replace the story, words, times and media with today's (media under public/today/v5/).
//
// Shot grammar (hard cuts; each shot holds 1.5-4 s; a full-face punch-in at least every ~8 s):
//   1. HOOK (0 s): the RESULT moving at frame 1. If the first spoken words name a famous brand (Google, OpenAI, Apple...),
//      the first shot is that brand's LogoHit (REAL colours) landing ON the word, then the result.
//   2. Full-face punch-in on the "free / you" line.
//   3. Proof number: BigNum counting to the spoken number (stars, users, price).
//   4. THE REAL DEMO ON PAPER: Paper + PaperWin with the real app/page, the real input typed on the spoken words, pushed in
//      ~2x on the line being read (readable on a phone), Ring on the button.
//   5. What it does: FocusList (row sharpens on its word) / StrikeList (pains struck on their words).
//   6. Real output: Clip / ClipFan playing, Tag pills with REAL platform logos landing on their names.
//   7. Integration / setup: LogoPair (real logos) + Term (the REAL command, full width, readable).
//   8. The real RESULT on paper (PaperWin pushed into the result).
//   9. CTA: headline with the keyword on the red bar + DmPack (what the DM gives: the setup guide).
// NEVER: glass panels, small boxes floating in empty space, white/mono logos, text under ~44 px (terminal 32 px), crossfades.
import React from "react";
import { AbsoluteFill } from "remotion";
import wordsRaw from "../../public/today/words_cut.json";
import geomJson from "../../public/today/geom.json";
import { Sound, Hit } from "../kit/premium";
import {
  Ink, Shot, Paper, PaperWin, TypeHead, Kicker, FocusList, StrikeList, ClipFan, BigNum, LogoPair, Term, Tag, DmPack,
  PresenterCard, FullPresenter, Captions, Grain, Ring, Typed, In, useT, SANS, Geom,
} from "../kit/v5";

export const TODAY_DURATION_SECONDS = 34.7;
const DURATION = TODAY_DURATION_SECONDS;
const V = "today/v5/";
const PRES = "today/presenter_cut.webm";
const ROOM = "today/room.png";
const geom = geomJson as Geom;

// caption words: join split tokens ("auto" + "-clip", "20" + ",000") and fix spellings the transcriber gets wrong
const FIX: Record<string, string> = { "Cloud": "Claude" };
const words = (() => {
  const out: { w: string; s: number; e: number }[] = [];
  for (const x of wordsRaw as { w: string; s: number; e: number }[]) {
    const prev = out[out.length - 1];
    if (prev && (x.w.startsWith(",") || x.w.startsWith("-"))) { prev.w += x.w.replace(/^-/, ""); prev.e = x.e; continue; }
    out.push({ ...x, w: FIX[x.w] ?? x.w });
  }
  return out.map((x) => ({ ...x, w: x.w.replace(/^autoclip/i, "AutoClip") }));
})();
// key words: white italic serif, bigger (lower-case, letters/digits only)
const KEYS = new Set(["clipping", "free", "autoclip", "20000", "link", "moments", "speaker", "captions", "covers", "reels", "shorts",
  "tiktok", "part", "computer", "fee", "claude", "code", "command", "hand", "generate", "friend", "clips"]);

// full-face punch-ins (each >= 0.8 s; on the "you / free / best part" lines; about every 8 s)
const PUNCH: [number, number][] = [[2.36, 4.0], [17.14, 17.92], [24.92, 27.26], [28.32, 31.08]];
const full = (t: number) => PUNCH.some(([a, b]) => t >= a && t < b);
// paper shots (captions turn dark)
const PAPER: [number, number][] = [[7.36, 9.4], [27.26, 28.32]];
const paper = (t: number) => PAPER.some(([a, b]) => t >= a && t < b);

// sound: a soft swish on about every hard cut, thud on the number, riser into the CTA (kit Sound handles levels)
const HITS: Hit[] = [
  ...[2.36, 4.0, 7.36, 9.4, 13.08, 17.14, 17.92, 21.66, 24.92, 27.26, 28.32, 31.08].map((t) => [t, "swish"] as Hit),
  [5.54, "thud"], [15.1, "tap"], [15.7, "tap"], [16.32, "tap"], [19.42, "click"], [20.5, "click"], [30.6, "riser"],
];

const Graphics: React.FC = () => (
  <>
    {/* 1 HOOK 0-2.36: the result first, real clips playing; headline types on, red bar on "clipping" */}
    <Shot a={0} b={2.36} oy={800}>
      <Ink />
      <TypeHead at={0} y={130} text="Stop paying for" />
      <TypeHead at={0.9} y={222} text="clipping apps" bar="clipping" barAt={1.14} />
      <ClipFan at={0} clips={[V + "clip4_loop.mp4", V + "clip1_loop.mp4", V + "clip5_loop.mp4"]} y={460} />
    </Shot>

    {/* 3 PROOF NUMBER 4.0-7.36: counts and LANDS on "20,000" */}
    <Shot a={4.0} b={7.36}>
      <Ink />
      <Kicker at={4.0} y={150}>GitHub · open source</Kicker>
      <TypeHead at={4.0} y={240} text="It's called AutoClip" serif size={96} />
      <BigNum at={4.0} land={5.6} to={23096} label="★ Stars on GitHub" sub="free · MIT license" logo={V + "128x128.png"} />
    </Shot>

    {/* 4 THE REAL DEMO ON PAPER 7.36-9.4: the link types in as it is said, pushed 2x so it is readable */}
    <Shot a={7.36} b={9.4}>
      <Paper />
      <TypeHead at={7.36} y={150} text="Paste a link" color="#121212" />
      <TypeHead at={8.02} y={240} text="or drop a video" bar="video" barAt={8.76} color="#121212" />
      <PaperWin a={7.36} b={9.4} src={V + "home_win.jpg"} push={{ at: 7.45, dur: 0.6, scale: 2.05, x: 405, y: 277 }}>
        <div style={{ position: "absolute", left: 181, top: 262, width: 560, height: 30, background: "rgb(33,31,34)", color: "#ececec", font: `500 15.5px ${SANS}`, paddingTop: 4, whiteSpace: "nowrap", overflow: "hidden" }}>
          <Typed a={7.6} b={8.6} text="youtube.com/watch?v=my-podcast-ep42" />
        </div>
        <Ring at={8.9} x={609} y={425} w={211} h={58} r={9} />
      </PaperWin>
    </Shot>

    {/* 5 WHAT IT DOES 9.4-13.08: each row turns sharp on its word */}
    <Shot a={9.4} b={13.08}>
      <Ink />
      <Kicker at={9.4} y={60}>What it does for you</Kicker>
      <TypeHead at={9.4} y={150} text="One long video" />
      <TypeHead at={10.1} y={242} text="does the editing" bar="editing" barAt={10.4} />
      <FocusList at={9.45} items={["Finds the best moments", "Tracks the speaker", "Burns in captions"]} on={[9.9, 10.74, 11.8]} />
    </Shot>

    {/* 6 REAL OUTPUT 13.08-17.14: real clips playing, platform tags with REAL logos land on their names */}
    <Shot a={13.08} b={17.14} oy={700}>
      <Ink />
      <TypeHead at={13.36} y={110} text="Covers + clips" />
      <TypeHead at={14.28} y={200} text="ready to post" bar="post" barAt={14.5} />
      <ClipFan at={13.15} clips={[V + "clip1_loop.mp4", V + "clip5_loop.mp4", V + "clip4_loop.mp4"]} y={380} w={360} />
      <Tag at={15.1} x={60} y={1060} icon={V + "ig.svg"} label="Reels" iconBg="linear-gradient(45deg,#fdf497,#fd5949 45%,#d6249f 60%,#285AEB 90%)" />
      <Tag at={15.7} x={390} y={1060} icon={V + "shorts.svg"} label="Shorts" />
      <Tag at={16.32} x={720} y={1060} icon={V + "tiktok.svg"} label="TikTok" iconBg="#000" />
    </Shot>

    {/* 5b PAINS STRUCK 17.92-21.66 */}
    <Shot a={17.92} b={21.66}>
      <Ink />
      <Kicker at={17.92} y={60}>Runs on your computer</Kicker>
      <TypeHead at={18.3} y={150} text="Your own computer" />
      <TypeHead at={19.0} y={242} text="no strings" bar="strings" barAt={20.9} />
      <StrikeList at={17.95} items={["Upload queues", "Monthly fee"]} hit={[19.66, 20.7]} y={560} gap={170} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center" }}>
        <In at={21.0}><div style={{ padding: "22px 40px", borderRadius: 50, background: "rgba(255,255,255,.08)", border: "2px solid rgba(255,255,255,.3)", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#fff" }}>
          <i style={{ display: "inline-block", width: 22, height: 22, borderRadius: 11, background: "#2fd06d", marginRight: 16, verticalAlign: 4 }} />Runs locally, free</div></In>
      </div>
    </Shot>

    {/* 7 INTEGRATION + THE REAL COMMAND 21.66-24.92 */}
    <Shot a={21.66} b={24.92} oy={770}>
      <Ink />
      <Kicker at={21.68} y={60}>Plus</Kicker>
      <TypeHead at={22.2} y={150} text="Works with" />
      <TypeHead at={22.56} y={242} text="Claude Code" serif size={96} color="#D97757" />
      <LogoPair at={21.7} lineAt={22.2} bAt={22.56} a={{ src: V + "128x128.png", name: "AutoClip" }} b={{ src: V + "claude.svg", name: "Claude Code" }} y={640} />
      <Term at={22.9} cmd="claude mcp add autoclip -- uvx autoclip-mcp" dur={1.1} y={1000} size={33} />
    </Shot>

    {/* 8 THE REAL RESULT ON PAPER 27.26-28.32 */}
    <Shot a={27.26} b={28.32}>
      <Paper />
      <TypeHead at={27.26} y={150} text="Not by hand" color="#121212" />
      <TypeHead at={27.4} y={240} text="just click generate" bar="generate" barAt={27.62} color="#121212" />
      <PaperWin a={27.26} b={28.32} src={V + "result_win.jpg"} y={440} h={695} push={{ at: 27.3, dur: 0.9, scale: 1.6, x: 260, y: 300 }} />
    </Shot>

    {/* 9 CTA 31.08-end: keyword on the red bar + what the DM gives */}
    <Shot a={31.08} b={DURATION + 1} oy={800}>
      <Ink />
      <TypeHead at={31.08} y={150} text="Comment" />
      <TypeHead at={32.2} y={242} text={'"CLIPS" for the setup'} bar={'"CLIPS"'} barAt={32.44} />
      <DmPack at={31.5} items={["Setup guide", "AutoClip links", "Claude Code command"]} />
    </Shot>
  </>
);

export const Today: React.FC<{ stem?: "all" | "voice" | "bed" | "sfx" }> = ({ stem = "all" }) => {
  const t = useT();
  const punch = PUNCH.find(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{ background: "#111112" }}>
      <Graphics />
      {punch ? <FullPresenter src={PRES} room={ROOM} at={punch[0]} zoom={1.9} geom={geom} /> : <PresenterCard src={PRES} room={ROOM} geom={geom} />}
      <Captions words={words} keys={KEYS} full={full} paper={paper} />
      <Grain />
      <Sound voice="today/voice.wav" music="brand/music/bed_deep_pulse.mp3" hits={HITS} dur={DURATION} stem={stem} />
    </AbsoluteFill>
  );
};
