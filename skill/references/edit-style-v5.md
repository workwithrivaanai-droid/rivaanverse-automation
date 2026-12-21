# Edit style v5 (LOCKED 2026-12-09): the researched reference-creator style

Replaces glass v4 completely. The user, 2026-12-09, after a build came out as small glass boxes: "forget about the glassy
ones, just everything go with the research and techniques we have". Source: a frame-by-frame study of 100 reels of the
reference creator (top creator in our niche), rebuilt as the AutoClip benchmark the user approved on 2026-12-08.

Kit: `editor/src/kit/v5.tsx`. Template (the worked example): `editor/templates/PresenterReelV5.template.tsx`.
Do NOT use the glass kit's look (Glass, Win, Pill, PillRow, Chip, Ghost, glassStyle, Hd) or the old templates.

## 1. The look
- **Two grounds.** Charcoal (`Ink`, #111 with a faint soft light in the middle) for idea beats. LIGHT PAPER (`Paper`) for the
  real product demo and the real result. The contrast between them is part of the rhythm.
- **Big and full width.** Every graphic spans at least 85% of the frame width (x 40..1040). Minimum sizes on the
  1080x1920 frame: headline 76-96 px, body/list text 44+ px, terminal/code 32+ px, demo text after the push-in 32+ px.
  Never a small box floating in an empty frame. Never frosted/blurred glass panels.
- **Real logos in their real colours.** Chrome is its 4-colour logo, Google its colours, Claude the #D97757 spark,
  Instagram its gradient. Never a white/mono logo, never a text tile where a logo belongs. Official SVG/PNG only.
- **Headline (the brand headline, same as every earlier reel; user 2026-12-09):** `Head`: line 1 Inter ExtraBold
  (~66 px), line 2 Instrument Serif italic (~88 px) with the key word in RED, turning red ON its spoken word. Words type on
  one by one with the voice. Dark ink on paper (`dark`). Never the red-bar (`TypeHead`) style for the top text.
- **Red only as the spark:** the headline's key word, kicker label, ring, strike line, list edge. No red glows, no gradients beyond
  the soft light behind objects.
- **Presenter:** the bottom card (sides 6.3% of width, top 73.3% of height, head rising ~4% above the card), ONE video
  layer (never head and body as two layers: a seam shows). Medium framing so gestures land in the card. Full-face
  punch-ins with a blurred, darker room behind.
- **Captions:** one word at a time just above the head; key words in white italic serif, bigger; bigger on full-face
  shots; dark on paper shots.

## 2. The motion (measured)
- **Hard cuts** between shots (card shot / full-face / full-screen graphic). No crossfades, slides or wipes between shots.
- **15-30 cuts a minute**, each shot holding 1.5-4 s; a full-face punch-in at least every ~8 s (on the "you", "free",
  "best part" lines).
- **Every entry lands ON its spoken word** (words_cut.json), in ~0.2-0.3 s: de-blur + small rise (`In`), or a pop.
  Never before the word, never a slow fade.
- **Slow push-in** on every graphics shot while it holds (`Shot` does +5%); on a demo, push 2-2.5x INTO the line being
  read so it is readable on a phone.
- **Counters land exactly on the spoken number** (`BigNum land=`).
- **Lists:** unread rows blurred and dimmed, the spoken row turns sharp with a red edge and a sheen (`FocusList`);
  pains get struck through on their words (`StrikeList`).
- **Real video plays inside the graphics** (`ClipFan`, `Clip`, a recording in `PaperWin`). Never a still where a clip
  exists.
- **Elements can carry over** between beats (a logo stays while the next beat builds around it).
- A light **sheen** sweeps across a card when it is named.

## 3. The shot grammar (the template follows it)
1. **Hook (0 s): the result moving at frame 1.** If the first spoken words name a famous brand, the FIRST shot is that
   brand's `LogoHit` (big, real colours, soft light behind) landing on the word, then the result. 4+ visual changes in
   the first 3 s.
2. Full-face punch-in on the "free / you" line.
3. Proof number: `BigNum` (stars, users, price) landing on the spoken number.
4. **The real demo on paper:** `Paper` + `PaperWin` with the real app/page (screenshot or screen recording), the real
   input typed on the spoken words (`Typed`), pushed in ~2x on the line being read, `Ring` on the button.
5. What it does: `FocusList` / `StrikeList`.
6. Real output: `ClipFan` / `Clip` playing; `Tag` pills with REAL logos landing on their names.
7. Integration / setup: `LogoPair` (real logos joined by a red line) + `Term` (the REAL command, full width, 32+ px).
8. The real result on paper.
9. CTA: headline with the keyword in red + `DmPack` (what the DM gives: the setup guide). One CTA only.

## 4. Checks before delivering (all of them)
- Stills at the first and last frame of every shot and at each motion beat: full head above the card, nothing cut off,
  text sizes above the minimums, no element smaller than 85% width floating alone, real-colour logos.
- **Motion, not only stills:** extract the first 3 s and every shot with a playing clip at full frame rate and measure the
  frame-to-frame change inside each moving element; uneven values (near-zero frames between jumps) mean repeated or
  skipped frames. Fix before delivering.
- Demo readability: 1 s after each demo shot starts, the text being read/typed is at least 32 px tall.
- Sound: MINIMAL (user, 2026-12-22): max 8 effects a minute, 3 s apart. A soft thud on the number, a swish on 2-3 section
  changes, a gentle riser into the CTA; every other cut and logo is silent;
  bed 12-20 dB and effects ~18 dB under the voice; -14 LUFS.
