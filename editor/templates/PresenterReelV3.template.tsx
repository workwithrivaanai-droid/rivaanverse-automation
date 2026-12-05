// TEMPLATE v3 (LOCKED 2026-12-05): copy into src/compositions/Today.tsx, register as "Today" with
// defaultProps={{ stem: "all" }} (the quality gate renders stem "voice" and stem "bed" too).
// Everything visual/sound comes from src/kit/premium.tsx; read its header for the rules. The SECTIONS below are the worked
// example from the 2026-12-04 reel (total vs active parameters): keep the structure, replace the story, words, media and
// times with today's. Media paths "tvap/..." are the example's: use today's real logos/photos under public/today/.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import words from "../../public/today/words_cut.json";
import geomJson from "../../public/today/geom.json";
const GEOM = geomJson as { w: number; h: number; eyeY: number; faceX: number };
import {
  ArticleCard, BigStat, CARD, Captions, CommentCTA, FullPresenter, Ground, Headline, Hit, LogoTile, NumberedList, Panel, Photo, Pill,
  PresenterCard, RED, RED_DEEP, Rise, SANS, SERIF, Sound, SourceRow, StatRows, clamp01, easeOut, lin, spr, useT,
} from "../kit/premium";

export const TODAY_DURATION_SECONDS = 49.4;
export const TodayStem: { stem: "all" | "voice" | "bed" } = { stem: "all" };
const DUR = TODAY_DURATION_SECONDS;
const VID = "today/presenter_cut.webm", ROOM = "today/room.png";
const FULL: [number, number][] = [[5.96, 6.44], [13.86, 15.70], [22.30, 22.78], [24.72, 25.86], [28.76, 29.76], [39.88, 41.50], [45.60, 46.30]]; // short + long punch-ins
const isFull = (t: number) => FULL.some(([a, b]) => t >= a && t < b);
const KEYS = new Set(["idle", "1", ".1", "trillion", "55", "billion", "active", "26", "4", "only", "mixture", "experts", "total", "store", "token",
  "specialists", "few", "memory", "80", "gigabyte", "400", "two", "first", "comments"]);

// ---------- story-specific visuals (built from kit pieces) ----------
const Dots: React.FC<{ at: number; dimAt: number; keep: number[]; cols: number; rows: number; size: number; gap: number }> = ({ at, dimAt, keep, cols, rows, size, gap }) => {
  const t = useT();
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap, justifyContent: "center" }}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const on = lin(t, at + (i % cols) * 0.025 + Math.floor(i / cols) * 0.04, at + 0.25 + (i % cols) * 0.025 + Math.floor(i / cols) * 0.04);
        const k = keep.includes(i); const d = k ? 0 : lin(t, dimAt + ((i * 37) % 19) * 0.02, dimAt + 0.25 + ((i * 37) % 19) * 0.02);
        const red = k && t >= dimAt;
        return <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: red ? RED : "#fff", opacity: 0.12 + 0.88 * on * (1 - 0.85 * d),
          boxShadow: red ? `0 0 22px ${RED}` : "none", transform: `scale(${red ? 1.15 : 1})` }} />;
      })}
    </div>
  );
};
const Matrix: React.FC<{ at: number }> = ({ at }) => {
  const t = useT();
  const vals = Array.from({ length: 24 }, (_, i) => { const v = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; return (i % 3 === 0 ? "-" : "") + v.toFixed(2).slice(1); });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
      {vals.map((v, i) => {
        const p = lin(t, at + i * 0.035, at + i * 0.035 + 0.2);
        const flick = t > at + 1 && (Math.floor(t * 6) + i * 7) % 11 === 0;
        return <div key={i} style={{ fontFamily: "ui-monospace, monospace", fontSize: 40, fontWeight: 700, color: flick ? RED : "#d6d8de", textAlign: "center", padding: "12px 0",
          borderRadius: 12, background: "rgba(255,255,255,0.04)", border: "1.5px solid rgba(255,255,255,0.1)", opacity: p }}>{v}</div>;
      })}
    </div>
  );
};
const Specialists: React.FC<{ at: number; litAt: number }> = ({ at, litAt }) => {
  const t = useT(); const ems = ["🫀", "🧠", "🦴", "👁️", "🦷", "🩺", "🧬", "💊"]; const lit = [1, 5];
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
      {ems.map((e, i) => {
        const p = spr(t, at + i * 0.07, { damping: 12, stiffness: 200, mass: 0.5 });
        const on = lit.includes(i) && t >= litAt, dim = !lit.includes(i) && t >= litAt;
        return <div key={i} style={{ width: 88, height: 88, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44,
          background: on ? "rgba(255,64,72,0.2)" : "rgba(255,255,255,0.05)", border: `2.5px solid ${on ? RED : "rgba(255,255,255,0.25)"}`,
          boxShadow: on ? `0 0 26px ${RED}` : "none", opacity: dim ? 0.3 : 1, transform: `scale(${p * (on ? 1.12 : 1)})` }}>{e}</div>;
      })}
    </div>
  );
};
const Toggle: React.FC<{ at: number }> = ({ at }) => {
  const t = useT(); const flip = Math.floor(Math.max(0, t - at - 0.7) / 0.8) % 2;
  const btn = (label: string, on: boolean, d: number) => {
    const p = spr(t, at + d);
    return <div style={{ width: 330, height: 170, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 60,
      color: "#fff", background: on ? RED_DEEP : "rgba(255,255,255,0.04)", border: `2.5px solid ${on ? RED : "rgba(255,255,255,0.3)"}`, boxShadow: on ? "0 0 50px rgba(255,64,72,0.55)" : "none",
      transform: `scale(${p * (on ? 1.04 : 0.97)})`, opacity: clamp01(p * 1.5) }}>{label}</div>;
  };
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, height: "100%" }}>
      {btn("TOTAL", flip === 0, 0)}<div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 60, color: "#fff" }}>or</div>{btn("ACTIVE", flip === 1, 0.2)}
    </div>
  );
};
const Tokens: React.FC<{ at: number }> = ({ at }) => {
  const t = useT(); const sp = easeOut(lin(t, at + 0.3, at + 0.6));
  return (
    <Rise at={at} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 + 16 * sp }}>
      <div style={{ fontFamily: "ui-monospace, monospace", fontWeight: 700, fontSize: 52, color: "#fff", padding: "8px 22px", borderRadius: 12, background: RED_DEEP }}>learn</div>
      <div style={{ fontFamily: "ui-monospace, monospace", fontWeight: 700, fontSize: 52, color: "#fff", padding: "8px 22px", borderRadius: 12, background: "rgba(255,255,255,0.18)" }}>ing</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: "#fff", marginLeft: 16, opacity: lin(t, at + 0.6, at + 0.9) }}>= 2 tokens</div>
    </Rise>
  );
};
const Section: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const t = useT(); return t >= a && t < b ? <>{children}</> : null;
};

// ---------- sound cues: swish on every panel/section/cut, glitch on build steps, thud on big reveals ----------
const HITS: Hit[] = [
  [0.0, "swish"], [0.3, "glitch"], [2.62, "glitch"],
  [3.44, "swish"], [3.6, "glitch"], [4.52, "thud"], [5.96, "swish"], [6.44, "swish"], [7.58, "riser"], [7.58, "thud"], [8.38, "glitch"],
  [9.22, "swish"], [10.32, "thud"], [11.54, "swish"], [12.08, "glitch"], [12.66, "glitch"],
  [13.86, "swish"], [15.70, "swish"], [16.48, "glitch"], [18.42, "swish"], [19.4, "glitch"], [20.78, "swish"], [21.9, "glitch"], [22.30, "swish"], [22.78, "swish"], [22.96, "glitch"],
  [24.72, "swish"], [25.86, "swish"], [26.24, "glitch"], [27.42, "thud"],
  [28.76, "swish"], [29.76, "swish"], [31.24, "glitch"], [33.52, "thud"],
  [34.60, "swish"], [36.0, "glitch"], [37.54, "riser"], [37.72, "thud"], [39.32, "glitch"],
  [39.88, "swish"], [41.50, "swish"], [42.0, "glitch"], [43.22, "glitch"],
  [44.38, "swish"], [45.14, "glitch"], [45.60, "swish"], [46.30, "swish"], [46.74, "glitch"], [47.54, "swish"],
];

export const Today: React.FC<{ stem?: "all" | "voice" | "bed" }> = ({ stem = "all" }) => {
  const t = useT();
  const full = isFull(t);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Ground />

      {/* 1. hook */}
      <Section a={0} b={3.44}>
        <Headline at={0} top="Huge AI models" serif="are mostly idle" />
        <Panel a={0} b={3.44} h={700}>
          <div style={{ padding: 60, display: "flex", flexDirection: "column", gap: 56, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 50 }}>
              <LogoTile at={0.05} src="tvap/logo/aws.svg" bg="#232F3E" size={190} rot={-6} />
              <LogoTile at={0.36} src="tvap/logo/google_g.svg" bg="#fff" size={190} rot={6} />
            </div>
            <Dots at={0.6} dimAt={2.62} keep={[9, 26, 40]} cols={10} rows={5} size={38} gap={22} />
          </div>
        </Panel>
      </Section>

      {/* 2. Amazon Ergo: clean spec rows */}
      <Section a={3.44} b={9.22}>
        <Headline at={3.44} top="Amazon Ergo" serif="1.1 trillion parameters" />
        <Panel a={3.44} b={9.22} h={540}>
          <div style={{ padding: "48px 46px", display: "flex", flexDirection: "column", gap: 30 }}>
            <SourceRow at={3.6} logo="tvap/logo/aws.svg" logoBg="#232F3E" name="Amazon Ergo · model specs" />
            <StatRows rows={[
              { at: 4.3, label: "Total parameters", value: "1.1T", hotAt: 4.6 },
              { at: 6.44, label: "Active per token", value: "55B", hotAt: 7.6 },
            ]} />
            <Section a={8.3} b={9.22}><div style={{ display: "flex", justifyContent: "center" }}><Pill at={8.38} solid size={44}>only 5% at work</Pill></div></Section>
          </div>
        </Panel>
      </Section>

      {/* 3. MedGemma 2 */}
      <Section a={9.22} b={13.86}>
        <Headline at={9.22} top="Google MedGemma 2" serif="26 billion parameters" />
        <Panel a={9.22} b={11.54} h={560}>
          <div style={{ padding: "48px 46px", display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
            <div style={{ alignSelf: "flex-start" }}><SourceRow at={9.3} logo="tvap/logo/google_g.svg" name="Google · MedGemma 2" /></div>
            <BigStat at={10.32} to={26} fmt={(v) => `${Math.round(v)}B`} label="total parameters" />
          </div>
        </Panel>
        <Panel a={11.54} b={13.86} h={500}>
          <ArticleCard at={11.6} logo="tvap/logo/google_g.svg" source="Google · MedGemma 2 model card" title="MedGemma 2 26B (MoE)"
            before="" mark="Activates only 4B parameters during inference" after=", making it fast and cost-effective." markAt={12.08} />
        </Panel>
        <Section a={12.6} b={13.86}><div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center" }}><Pill at={12.66} solid size={44}>only 4B active</Pill></div></Section>
      </Section>

      {/* 4. how to read it */}
      <Section a={15.70} b={24.72}>
        <Headline at={15.70} top="How to read it" serif="total vs active" />
        <Panel a={15.70} b={18.42} h={720}>
          <div style={{ padding: 46, display: "flex", flexDirection: "column", gap: 34 }}>
            <Matrix at={15.8} />
            <div style={{ display: "flex", justifyContent: "center" }}><Pill at={16.48} size={40}>parameters = learned numbers</Pill></div>
          </div>
        </Panel>
        <Panel a={18.42} b={24.72} w={455} x={60} h={560} y={380} glow="rgba(255,255,255,0.12)">
          <Photo src="tvap/img/rack.jpg" a={18.42} label="size to store" labelAt={19.4} />
          <div style={{ position: "absolute", top: 28, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textShadow: "0 4px 20px #000" }}>TOTAL</div>
        </Panel>
        <Panel a={20.78} b={24.72} w={455} x={565} h={560} y={380}>
          <div style={{ paddingTop: 120 }}><Dots at={20.9} dimAt={21.9} keep={[7, 18]} cols={5} rows={5} size={48} gap={24} /></div>
          <div style={{ position: "absolute", top: 28, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 54, color: RED }}>ACTIVE</div>
          <div style={{ position: "absolute", bottom: 34, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: "#fff" }}>used per token</div>
        </Panel>
        <Section a={22.9} b={24.72}><div style={{ position: "absolute", left: 0, right: 0, top: 1010 }}><Tokens at={22.96} /></div></Section>
      </Section>

      {/* 5. hospital */}
      <Section a={25.86} b={28.76}>
        <Headline at={25.86} top="Think of a hospital" serif="many specialists" />
        <Panel a={25.86} b={28.76} h={700}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 470, overflow: "hidden" }}><Photo src="tvap/img/doctor.jpg" a={25.86} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 500 }}><Specialists at={26.24} litAt={27.42} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center" }}><Pill at={27.7} solid size={36}>each patient sees a few</Pill></div>
        </Panel>
      </Section>

      {/* 6. total size = memory */}
      <Section a={29.76} b={34.58}>
        <Headline at={29.76} top="Total size" serif="= memory" />
        <Panel a={29.76} b={34.58} h={700}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, overflow: "hidden" }}><Photo src="tvap/img/h_017.png" a={29.76} pos="45% 45%" zoom={1} /></div>
          <div style={{ position: "absolute", left: 46, right: 46, top: 360, display: "flex", flexDirection: "column", gap: 20 }}>
            <SourceRow at={31.24} logo="tvap/logo/google_g.svg" name="Google · MedGemma 2 (26B)" />
            <Section a={33.4} b={34.58}><BigStat at={33.52} to={80} fmt={(v) => `${Math.round(v)} GB`} label="runs on one GPU" size={150} /></Section>
          </div>
        </Panel>
      </Section>

      {/* 7. active size = work per token */}
      <Section a={34.58} b={39.88}>
        <Headline at={34.58} top="Active size" serif="= work per token" />
        <Panel a={34.58} b={37.6} h={500}>
          <ArticleCard at={34.65} logo="tvap/logo/aws.svg" logoBg="#232F3E" source="AWS · Amazon Ergo" title="Fast task completion"
            before="" mark="Amazon Ergo generates 400 output tokens per second" after=" on Amazon Bedrock." markAt={36.9} />
        </Panel>
        <Panel a={37.6} b={39.88} h={520}>
          <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 }}>
            <BigStat at={37.72} to={400} fmt={(v) => `${Math.round(v)}+`} label="output tokens per second" color={RED} />
            <Section a={39.2} b={39.88}><div style={{ display: "flex", alignItems: "center", gap: 18 }}><LogoTile at={39.32} src="tvap/logo/aws.svg" bg="#232F3E" size={90} />
              <Rise at={39.4}><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#fff" }}>on Bedrock</div></Rise></div></Section>
          </div>
        </Panel>
      </Section>

      {/* 8. two questions */}
      <Section a={41.50} b={44.38}>
        <Headline at={41.50} top="Next launch," serif="ask two questions" />
        <Panel a={41.50} b={44.38} h={460}>
          <div style={{ padding: 50 }}><NumberedList items={[{ at: 42.0, text: "How big is it in total?" }, { at: 43.22, text: "How many are active?" }]} /></div>
        </Panel>
      </Section>

      {/* 9. CTA question */}
      <Section a={44.38} b={99}>
        <Headline at={44.38} top="Which do you" serif="check first?" />
        <Panel a={44.38} b={99} h={520}>
          <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 46 }}>
            <div style={{ height: 180 }}><Toggle at={44.6} /></div>
            <div style={{ display: "flex", justifyContent: "center" }}><Pill at={47.54} size={42}>💬 tell me in the comments</Pill></div>
          </div>
        </Panel>
      </Section>

      {!full && <PresenterCard src={VID} room={ROOM} geom={GEOM} />}
      {FULL.map(([a, b], i) => (t >= a && t < b ? <FullPresenter key={i} src={VID} room={ROOM} at={a} geom={GEOM} /> : null))}
      <Captions words={words} keys={KEYS} full={isFull} />
      <Sound voice={VID} music="brand/music/bed_deep_pulse.mp3" hits={HITS} dur={DUR} stem={stem} />
    </AbsoluteFill>
  );
};
void CARD; void Img; void staticFile; void CommentCTA;
