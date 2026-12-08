// RETIRED 2026-12-09: the glass look is replaced by PresenterReelV5.template.tsx + src/kit/v5.tsx. Never copy this file.
// TEMPLATE v4 GLASS + MOTION (LOCKED 2026-12-06): copy into src/compositions/Today.tsx and register it as "Today" with
// defaultProps={{ stem: "all" }} (the quality gate also renders stem "voice" and stem "bed").
// Everything comes from src/kit/glass.tsx (read its header: look + MOTION v2 rules). The sections below are the worked
// example: the 2026-12-06 LocalAI reel the user approved ("this looks good we will go with this"). Keep the structure and the
// motion vocabulary, replace the story, words, times and media with today's. Media under "today/v4/..." is the example's:
// put today's real page crops / logos / clips under public/today/ and point at them.
// Motion vocabulary (every held scene moves at least every ~1 s, on a spoken word):
//   real page in a glass Win + slow camera drift/zoom  |  Marker sweeps on the spoken words of real text
//   Pill / PillRow rising from below (clean glass, red rim only for the key one)  |  useCount counters (0 -> N on the number)
//   tile micro-loops (typing dots, waveform, progress)  |  progress/speed bars  |  Ring + Cursor click on the real button
//   Under (red underline) on build steps  |  Typed text (code, terminal, CTA keyword) + bouncing arrow on the CTA
// NEVER: tilted stamps, solid red blocks on a page, shakes, raw paragraphs, gradients/glows inside the reel.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import wordsRaw from "../../public/today/words_cut.json";
import geomJson from "../../public/today/geom.json";
import { Sound, Hit } from "../kit/premium";
import {
  Ground, Grain, Hd, Glass, Win, Shot, Ring, Ghost, Pop, Lbl, Logo, Typed, Marker, Pill, PillRow, useCount, Cursor, clamp01, lin, easeOut, PresenterCard, FullPresenter, Captions,
  glassStyle, useT, SANS, SERIF, MONO, RED, Geom,
} from "../kit/glass";

export const TODAY_DURATION_SECONDS = 45.4;
const DURATION = TODAY_DURATION_SECONDS;
const V = "today/v4/";
const PRES = "today/presenter_cut.webm";
const ROOM = "today/room.png";
const geom = geomJson as Geom;

// caption words: join split tokens and fix display spelling
const words = (() => {
  const src = wordsRaw as { w: string; s: number; e: number }[];
  const out: { w: string; s: number; e: number }[] = [];
  for (const x of src) {
    const prev = out[out.length - 1];
    if (prev && (x.w.startsWith(",") || x.w.startsWith("-"))) { prev.w += x.w; prev.e = x.e; continue; }
    out.push({ ...x, w: x.w.replace(/^localai/i, "LocalAI") });
  }
  return out;
})();
const KEYS = new Set(["free", "localai", "gpu", "mit", "50000", "stars", "cpu", "alone", "openai", "anthropic", "localhost", "install",
  "windows", "chatting", "subscription"]);

// full-screen punch-ins (>= 1.5 s each, about every 10-12 s)
const PUNCH: [number, number][] = [[11.3, 12.9], [23.2, 24.9], [41.1, 43.3]];
const full = (t: number) => PUNCH.some(([a, b]) => t >= a && t < b);

const HITS: Hit[] = [
  ...[4.08, 7.18, 11.3, 12.9, 17.24, 20.54, 23.2, 24.9, 29.54, 35.62, 38.36, 41.1, 43.3].map((t) => [t, "swish"] as Hit),
  ...[7.42, 8.66, 10.02, 13.72, 14.14, 14.72, 14.88, 16.34, 18.02, 18.58, 19.12, 19.56, 21.84, 22.4, 25.82, 28.08, 31.22, 32.34,
    34.0, 34.84, 36.4, 38.52, 39.7].map((t) => [t, "glitch"] as Hit),
  [10.22, "thud"], [23.2, "riser"],
];

const HS = 816 / 1260; // home_hero.png shown 816 px wide
const hb = (x0: number, y0: number, x1: number, y1: number, p = 6) => ({ x: x0 * HS - p, y: y0 * HS - p, w: (x1 - x0) * HS + 2 * p, h: (y1 - y0) * HS + 2 * p });
const SCALE_ICON = <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" /></svg>;

/** tiny loop inside each "what it runs" tile, so the tiles never sit still */
const TileMicro: React.FC<{ k: string; at: number }> = ({ k, at }) => {
  const t = useT(); if (t < at + 0.3) return null;
  const u = t - at;
  if (k === "chat") return <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: "#fff", opacity: 0.3 + 0.7 * Math.max(0, Math.sin(u * 7 - i * 0.9)) }} />)}</div>;
  if (k === "mic") return <div style={{ display: "flex", gap: 6, alignItems: "center", marginLeft: "auto", height: 44 }}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 6, borderRadius: 3, background: i === 2 ? RED : "#fff", height: 10 + 30 * Math.abs(Math.sin(u * 9 + i * 1.3)) }} />)}</div>;
  if (k === "video") return <div style={{ marginLeft: "auto", width: 150, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.18)" }}><div style={{ width: `${clamp01(u / 2.2) * 100}%`, height: "100%", borderRadius: 3, background: RED }} /></div>;
  return <div style={{ marginLeft: "auto", width: 44, height: 44, borderRadius: 10, border: "2px solid rgba(255,255,255,0.5)", opacity: 0.4 + 0.6 * Math.abs(Math.sin(u * 3)) }} />;
};

/** red underline that draws under a block at `at` */
const Under: React.FC<{ at: number }> = ({ at }) => {
  const t = useT(); const p = easeOut(lin(t, at, at + 0.35));
  return <div style={{ position: "absolute", left: 0, bottom: -12, height: 5, borderRadius: 3, width: `${p * 100}%`, background: RED }} />;
};

const tile: React.CSSProperties = { ...glassStyle, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" };

const ICON: Record<string, string> = {
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  video: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
};
const Icon: React.FC<{ k: string; px?: number; col?: string }> = ({ k, px = 58, col = "#F2F2F0" }) => (
  <svg width={px} height={px} viewBox="0 0 24 24" fill="none" stroke={col} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
    dangerouslySetInnerHTML={{ __html: ICON[k] }} />
);

const Graphics: React.FC = () => {
  const t = useT();
  const ZS = clamp01(easeOut(lin(t, 9.42, 10.02)));
  const star = useCount(10.02, 10.82, 50700);
  return (
    <>
      {/* 1. hook: the real homepage */}
      <Hd a={0} b={4.08} sans="Your own ChatGPT-style AI" serif="on a laptop, free" red="free" />
      <Ghost a={0} b={4.08} src={V + "localai.svg"} x={-120} y={330} w={560} opacity={0.2} radius={90} />
      <Win a={0} b={4.08} x={110} y={420} w={860} url="localai.io">
        <div style={{ position: "relative", height: 440, overflow: "hidden", borderRadius: 18 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 816, transformOrigin: "0 0",
            transform: `translate(${-30 - 10 * clamp01(t / 4.08)}px, ${-236 - 26 * clamp01(t / 4.08)}px) scale(${1.3 + 0.07 * clamp01(t / 4.08)})` }}>
            <Img src={staticFile(V + "home_hero.png")} style={{ width: 816, display: "block" }} />
            <Marker at={1.12} dur={0.4} until={2.36} {...hb(80, 372, 800, 482)} />
            <Marker at={2.36} dur={0.3} {...hb(80, 522, 797, 618)} />
            <Marker at={2.6} dur={0.3} {...hb(80, 650, 672, 748)} />
          </div>
        </div>
      </Win>
      <PillRow a={0} b={4.08} y={1010}><Pill at={3.22} red>No GPU needed</Pill></PillRow>

      {/* 2. name reveal */}
      <Hd a={4.08} b={7.18} sans="It's called LocalAI" serif="an open source AI engine" red="open source" />
      <Ghost a={4.08} b={7.18} src={V + "localai.svg"} x={520} y={330} w={520} opacity={0.16} radius={90} />
      <Glass a={4.08} b={7.18} x={240} y={470} w={600} h={600} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 }}>
        <Img src={staticFile(V + "localai.svg")} style={{ width: 250, borderRadius: 44 }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 82, letterSpacing: -2.4, color: "#fff" }}>LocalAI</div>
        <Lbl>mudler / LocalAI</Lbl>
      </Glass>

      {/* 3. proof: the real GitHub page */}
      <Hd a={7.18} b={11.3} sans="MIT licensed, free" serif="over 50 thousand stars" red="50 thousand" />
      <Ghost a={7.18} b={11.3} src={V + "github.svg"} x={560} y={330} w={520} opacity={0.14} mono />
      <Win a={7.18} b={11.3} x={110} y={430} w={860} url="github.com/mudler/LocalAI">
        <div style={{ position: "relative", height: 540, overflow: "hidden", borderRadius: 18 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 816, transformOrigin: "0 0",
            transform: `translate(${-1292 * ZS}px, ${127 * ZS}px) scale(${1 + 1.5 * ZS})` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 6px 22px" }}>
              <Img src={staticFile(V + "gh_name.png")} style={{ height: 64 }} />
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <Img src={staticFile(V + "gh_fork.png")} style={{ height: 62 }} />
                <div style={{ display: "flex", alignItems: "center", height: 62, border: "1px solid #3d444d", borderRadius: 12, background: "#212830", color: "#f0f6fc",
                  fontFamily: SANS, fontWeight: 600, fontSize: 26, overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 18px", height: "100%" }}>
                    <svg width={30} height={30} viewBox="0 0 24 24" style={{ transform: `scale(${1 + 0.5 * Math.sin(Math.PI * clamp01((t - 10.78) / 0.3))})` }}>
                      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill={t >= 10.78 ? RED : "none"} stroke={t >= 10.78 ? RED : "#9198a1"} strokeWidth={1.8} strokeLinejoin="round" />
                    </svg>Star</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: "0 18px", minWidth: 132, borderLeft: "1px solid #3d444d",
                    background: "#2a313c", fontVariantNumeric: "tabular-nums", color: star.done ? "#ff4d55" : "#f0f6fc" }}>{star.n.toLocaleString("en-US")}</div>
                </div>
              </div>
            </div>
            <Shot src={V + "gh_about.png"} />
          </div>
        </div>
      </Win>
      <PillRow a={7.18} b={11.3} y={1110}><Pill at={7.42} icon={SCALE_ICON}>MIT license</Pill><Pill at={8.66} red>Completely free</Pill></PillRow>

      {/* 4. what it runs */}
      <Hd a={12.9} b={17.24} sans="Runs open models" serif="CPU alone is enough" red="CPU alone" />
      <Ghost a={12.9} b={17.24} src={V + "localai.svg"} x={-170} y={640} w={600} opacity={0.18} radius={100} />
      {t >= 12.85 && t < 17.24 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 450, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
          {([["chat", "Chat", 13.0], ["image", "Images", 14.14], ["mic", "Speech", 14.72], ["video", "Video", 14.88]] as [string, string, number][]).map(([k, n, at]) => (
            <Pop key={k} at={at}><div style={{ ...tile, height: 200, flexDirection: "column", alignItems: "flex-start", justifyContent: "center", padding: "0 40px", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", width: "100%" }}><Icon k={k} /><TileMicro k={k} at={at} /></div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#fff" }}>{n}</div></div></Pop>
          ))}
        </div>) : null}
      <Glass a={16.34} b={17.24} x={110} y={906} w={860} h={150} style={{ display: "flex", alignItems: "center", gap: 30, padding: "0 40px" }}>
        <Icon k="cpu" px={64} col={RED} /><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#fff" }}>Works on a <span style={{ color: RED }}>CPU alone</span></div>
      </Glass>

      {/* 5. GPU vendors */}
      <Hd a={17.24} b={20.54} sans="Faster with a GPU" serif="from any of these" red="any" />
      {t >= 17.2 && t < 20.54 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 500, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
          {([["nvidia", 17.4, 1.15], ["amd", 18.58, 2.6], ["intel", 19.12, 1.6], ["apple", 19.56, 1.05]] as [string, number, number][]).map(([n, at, s]) => (
            <Pop key={n} at={at}><div style={{ ...tile, height: 190 }}><Logo src={V + n + ".svg"} h={70} scale={s} /></div></Pop>
          ))}
        </div>) : null}

      {t >= 19.5 && t < 20.54 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 960 }}><Pop at={19.56}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: "rgba(255,255,255,0.55)", marginBottom: 12 }}>
            <span>CPU</span><span style={{ color: RED }}>GPU</span></div>
          <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.14)" }}>
            <div style={{ height: "100%", borderRadius: 5, background: RED, width: `${(0.25 + 0.75 * easeOut(lin(t, 19.7, 20.4))) * 100}%` }} /></div></Pop></div>) : null}

      {/* 6. API formats */}
      <Hd a={20.54} b={23.2} sans="Its API speaks" serif="both formats" red="both" />
      {t >= 20.5 && t < 23.2 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 470, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
          {([["openai", "OpenAI", 21.84, 120], ["anthropic", "Anthropic", 22.4, 92]] as [string, string, number, number][]).map(([n, label, at, h]) => (
            <Pop key={n} at={at}><div style={{ ...tile, height: 420, flexDirection: "column", gap: 40 }}><Logo src={V + n + ".svg"} h={h} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: "#fff" }}>{label}</div></div></Pop>
          ))}
        </div>) : null}

      {/* 7. one line of code */}
      <Hd a={24.9} b={29.54} sans="Change one line" serif="the base URL" red="base URL" />
      <Glass a={24.9} b={29.54} x={90} y={520} w={900} pad="46px 44px" style={{ fontFamily: MONO, fontWeight: 500, fontSize: 33, lineHeight: 1.8, color: "#fff" }}>
        <Lbl style={{ marginBottom: 22 }}>your_app.py</Lbl>
        <div style={{ color: t >= 25.82 ? "rgba(255,255,255,0.4)" : "#fff", textDecoration: t >= 25.82 ? "line-through" : "none", textDecorationColor: "rgba(228,22,32,0.9)" }}>
          base_url = "https://api.openai.com/v1"</div>
        <Pop at={25.82}><div>base_url = "<span style={{ borderBottom: `3px solid ${RED}` }}>http://localhost:8080/v1</span>"</div></Pop>
        <Pop at={26.6}><div style={{ color: "rgba(255,255,255,0.4)", marginTop: 18 }}># everything else stays the same</div></Pop>
      </Glass>
      <PillRow a={24.9} b={29.54} y={980}><Pill at={28.08} red>Runs on your own computer</Pill></PillRow>

      {/* 8. install: the real one-line command */}
      <Hd a={29.54} b={35.62} sans="Super simple install" serif="Linux or Mac" red="Mac" />
      {t >= 29.5 && t < 35.62 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 450, display: "flex", justifyContent: "center", gap: 50 }}>
          <Pop at={29.7}><Logo src={V + "linux.svg"} h={80} /></Pop><Pop at={29.9}><Logo src={V + "apple.svg"} h={80} /></Pop>
        </div>) : null}
      <Glass a={30.1} b={35.62} x={90} y={600} w={900} pad="34px 40px">
        <Lbl style={{ marginBottom: 24 }}>terminal</Lbl>
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 29, lineHeight: 1.9, color: "#fff", whiteSpace: "nowrap" }}>
          <span style={{ color: RED }}>$</span> <Typed a={32.9} b={34.2} text="curl -sSL https://localai.io/install.sh | sh" /><br />
          {t >= 34.84 ? <><span style={{ color: RED }}>$</span> <Typed a={34.84} b={35.2} text="local-ai run" /></> : null}
        </div>
      </Glass>
      {t >= 33.9 && t < 35.62 ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 930 }}><Pop at={34.0}>
          <Lbl style={{ marginBottom: 14 }}>the same line on localai.io</Lbl>
          <Img src={staticFile(V + "home_curl.png")} style={{ width: "100%", borderRadius: 16, border: "1px solid rgba(255,255,255,0.1)" }} /></Pop></div>) : null}

      {/* 9. Windows: the real download option */}
      <Hd a={35.62} b={38.36} sans="On Windows" serif="same page" red="page" />
      <Win a={35.62} b={38.36} x={110} y={470} w={860} url="localai.io/basics/getting_started">
        <Lbl style={{ padding: "10px 8px 18px" }}>other systems</Lbl>
        <Shot src={V + "qs_mac.png"} style={{ width: "66%", opacity: 0.45, marginBottom: 18 }} />
        <div style={{ position: "relative" }}><Shot src={V + "qs_windows.png"} /><Ring at={36.4} x={-10} y={-10} w={836} h={209} r={18} />
          <Cursor from={[720, 260]} to={[330, 110]} a={35.8} at={36.4} /></div>
      </Win>

      {/* 10. open localhost: the real quickstart steps */}
      <Hd a={38.36} b={41.1} sans="Open localhost 8080" serif="pick a model, chat" red="chat" />
      <Win a={38.36} b={41.1} x={90} y={440} w={900} url="localai.io · quickstart">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, paddingBottom: 14 }}>
          <Pop at={38.52} style={{ position: "relative" }}><Shot src={V + "qs_step2.png"} /><Under at={38.8} /></Pop>
          <Pop at={39.7} style={{ position: "relative" }}><Shot src={V + "qs_step3.png"} /><Under at={39.98} /></Pop>
        </div>
      </Win>

      {/* 11. CTA */}
      <Hd a={43.3} b={DURATION + 1} sans="Want the link?" serif="comment below" red="below" />
      <Glass a={43.3} b={DURATION + 1} x={150} y={500} w={780} h={520} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <Lbl>comment</Lbl>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 150, lineHeight: 1, color: RED, minHeight: 150 }}><Typed a={43.45} b={44.0} text="LOCALAI" /></div>
        <div style={{ fontFamily: SANS, fontSize: 34, color: "rgba(255,255,255,0.65)" }}>and I'll send you the link</div>
      </Glass>
      {t >= 44.0 ? (
        <svg width={70} height={70} viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          style={{ position: "absolute", left: 505, top: 1060 + 14 * Math.abs(Math.sin((t - 44.0) * 4)), opacity: clamp01((t - 44.0) / 0.3) }}>
          <path d="M12 4v16M5 13l7 7 7-7" /></svg>) : null}
    </>
  );
};

export const Today: React.FC<{ stem?: "all" | "voice" | "bed" }> = ({ stem = "all" }) => {
  const t = useT();
  const f = full(t);
  const punch = PUNCH.find(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill style={{ background: "#0C0C0E" }}>
      <Ground />
      <Graphics />
      {f && punch ? <FullPresenter src={PRES} room={ROOM} at={punch[0]} zoom={1.9} geom={geom} /> : <PresenterCard src={PRES} room={ROOM} geom={geom} />}
      <Captions words={words} keys={KEYS} full={full} />
      <Grain />
      <Sound voice="today/voice.wav" music="brand/music/bed_deep_pulse.mp3" hits={HITS} dur={DURATION} stem={stem} />
    </AbsoluteFill>
  );
};
