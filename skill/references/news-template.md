# News/story reel template: the reference creator A formula (adopted 2026-11-25)

> **2026-12-07 override (Script rules v2, top of `references/script-template.md`):** news reels now use the v2 hook (famous name + news verb in the first 2-3 words, paid off in sentences 1-2) and END ON THE COMMENT CTA, not a question. Target about 40 s / 110-230 words at about 4.2 w/s; check with `check_script.py --creator-b`. The narration, visuals and checklist below still apply where they don't conflict.


The user's reference for **how a news or story reel should be narrated and edited**: "see how perfectly it blends, clean, conveyable to the user". It comes from a measured analysis of two  reels on the same stories we covered, both from Nov 24 2026:

| Reel | Length | Words | Pace | Pauses > 0.35 s | Shots | Median shot | Loudness |
|---|---|---|---|---|---|---|---|
| "Nvidia just rehired Jensen Huang as CEO, 11 days after he resigned…" | 71.3 s | 259 | 3.64 w/s | none | 45 | **1.23 s** | -14.1 LUFS, LRA 3.4 |
| "GTA 6 is finally out after 13 years… here are five of them" | 70.9 s | 272 | 3.86 w/s | none | 58 | **1.0 s** | -14.1 LUFS, LRA 3.5 |

Files are in `(kept outside this repo)` (`jensen.mp4`, `gta.mp4`, transcripts `*.json`, cuts `cuts_*.json`, contact sheets). **Copy the structure and editing grammar, never his sentences.**

## 1. Narration: one angle, told like a smart friend

**Shape (both reels):**
1. **Hook = the news in plain words + a curiosity gap**, in the first sentence:
   - "Nvidia just rehired Jensen Huang as CEO, and there's **one line in the announcement I can't stop reading**."
   - "GTA 6 is finally out… and the last 48 hours showed me **exactly how far people will go** for a video game. **Here are five of them.**"
2. **"Here's what's going on."** A 3-4 sentence recap with **dates and named people** (Nov 12, CFO Colette Kress, "six days ago the chair said…"). Only what you need to follow the angle.
3. **The turn:** "**But look at how they explain it.**" Zoom in on ONE specific detail (the government-input line). This is the angle; the reel exists for it.
4. **"Think about that for a second."** One or two sentences on **why it matters to everyone** ("this is the company the AI industry runs on").
5. **Caveat plus fresh facts:** "And Jensen isn't fully in the clear yet…" Two or three concrete new facts (a new committee, a new chief compliance officer role).
6. **Close with a question to the viewer**, which drives comments without needing a link:
   - "…what does that make Nvidia?"
   - "So be honest, are you taking the day off too? Let me know in the comments."

**List variant (GTA):** hook with "here are N of them", then N **vivid, specific human stories**: a professor in Spain moving an exam, a school raffle for a £65 voucher, a couple's signed GTA agreement, Logitech giving 7,000 staff a day off, **an Indian firm declaring a holiday**. Then one payoff stat ("could cost companies nearly a billion dollars") and the question.

**Voice rules:**
- **First person and opinionated:** "I can't stop reading", "showed me", "my question is".
- One angle per reel, not a timeline dump. Old background gets one sentence.
- Specific nouns: names, places, money, dates. Include **an India example** when there is one.
- No hype adjectives. The calm, confident delivery carries it.
- **Length:** 250-280 words, about 70 s at **3.6-3.9 w/s**, no long pauses. Check with `check_script.py --long --follow`, adjusting the last line to the question.

## 2. Editing: literal, fast, real, quiet

- **Cut about every 1.0-1.25 s** (median), 45-58 shots in 70 s, with no shot longer than about 3.5-5 s. **Every phrase gets its own literal visual**: say "CFO Colette Kress" and show Kress; say "the stock jumped" and show the stock chart tweet.
- **Everything full-screen, edge to edge.** Real footage (stage clips, crowds, handshakes, Trump at a podium) and **real pages, full-screen**: the Nvidia newsroom, tweets (The Kobeissi Letter), Globe and Mail, Fortune, Newsweek, Kalshi's job listing.
- **Highlight-sweep sync:** on page shots, the exact words being spoken get **highlighted as they're said**. A black marker box inverts the text (Jensen reel) or a light-blue marker sweeps it (GTA reel). The viewer reads along. This is the signature move.
- **Opener (about 2 s):** a split frame. **Top:** a hero image of the subject plus a **chunky 2-line title** in the brand colour ("JENSEN / IS BACK", Nvidia green and white). **Bottom:** the presenter talking (his own AI avatar). After that, the presenter **disappears**: the rest is pure B-roll. (For us: our HeyGen avatar in this slot once it exists; until then, a real photo or footage.)
- **No titles over B-roll** after the opener. For lists, **big glowing number cards** ("1"…"5") styled to the subject (GTA neon gradient), about 1 s each.
- **Captions are tiny and quiet:** 1-3 words, small (about 3% of frame height), **yellow or white text in a black box**, at about **73% of frame height**, changing with the words. No big word-pop captions, no colour karaoke.
- **AI images are fine as filler** for moments with no real footage, styled to blend (cinematic, same grade). Keep them clearly illustrative; never fake a quote, screenshot or document.
- **Grade:** natural and consistent. No heavy VHS or film grain; the content is the look.

## 3. Sound: restraint

- **One soft music bed** the whole way: "inspirational corporate background music, confident and cool" (Earshot's read). The Jensen reel shifts to a light **trap beat** for the last 20 s as the stakes rise. The music sits well under the voice.
- **Hardly any SFX.** Earshot found only about 2-3 whooshes and hits per reel, and cut-sync at **chance level** (38-47% within 1 frame, chance 40-53%). **He does NOT put a sound on every cut.** One impact on the opener title, maybe a riser into the turn, and that's it. *(This replaces our "whoosh on every cut" habit for this template.)*
- **Mix:** -14 LUFS integrated, LRA about 3.5, true peak -1 to -1.4 dBTP: clean and broadcast-calm, not loud. With our voice chain, master the final reel to about -14, not -11.

## 4. Checklist before render

- [ ] Hook names the news AND opens a curiosity gap in sentence one.
- [ ] Exactly one angle; "But look at…" / "Think about that…" turn present.
- [ ] Ends on a question to the viewer.
- [ ] Shots average about 1.2 s; every phrase has a literal visual; all full-screen.
- [ ] Page shots highlight the spoken words in sync.
- [ ] Captions small, boxed, at about 73% height.
- [ ] Music bed only, 1-3 accents total, final mix about -14 LUFS.
- [ ] Overflow check on the first and last frame of every shot (`feedback-render-overflow-check`).

## 5. LAYOUT OVERRIDE (user, 2026-11-25): presenter visible ALL the time

The user likes everything about reference creator A's reels **except that creator A disappears after the opener**. Keep reference creator A's narration, literal real-media visuals, highlight sweeps and sound, but use this layout (from `(kept outside this repo)`, 108 s, 38 shots, median 1.65 s):

- **Presenter card, bottom ~30% of the frame, always on:** the HeyGen avatar (or real footage of the user), a medium shot showing head and hands, in a card with rounded top corners. Its top edge is at about y 1340-1380 on a 1920 frame, with small side margins (about 3%). The presenter's background is dark, so it blends with the black panel above.
- **Visual panel, top ~70% (y 0-1340), on black:** everything from section 2. Real footage, full-width page crops with **synced highlight sweeps**, tweets, number cards, simple glowing diagrams. Let some visuals **overlap the top of the presenter card** (a glow, a line or a shape passing behind it) so it reads as one composition, not two boxes.
- **Caption:** one or two words, bold white, centred just **above** the presenter card (about y 1270-1300). It replaces the boxed captions from section 2 in this layout.
- **Full-screen presenter punch-ins** on emphasis beats: the "Think about that for a second" turn, the most surprising fact, and the closing question. Then cut back to the split. Measured in the reference: **8 punch-ins in 108 s, 0.5-6.5 s each (typically 1.5-4 s), about 23% of the runtime full-screen**, roughly one every 10-15 s. They are a tighter crop (face and hands fill the frame), not the same framing as the card.
- **Card geometry (measured):** the card's top edge is at **about 73% of the frame height**, so the presenter takes the bottom ~27%. The caption sits at about 66-68%. The visual panel's graphics often sit **behind the presenter's head**. REQUIRED, the user asked for it explicitly: moving video and graphics run **behind** the presenter, so the presenter needs a cut-out (HeyGen removeBackground/webm needs a matting-trained avatar, or local matting) and must not sit on an opaque room box. A soft glow alone does NOT count (a glowing loop, a phone mockup, a road line drawn down into the card) for depth.
- Section titles (like "Stakes", "The Headfake") sit small at the top of the panel when the reel has numbered parts.
- **HeyGen:** render the presenter for the **whole narration** (`create_video_from_avatar`, 9:16, dark or plain background, motion_expressiveness default). Then composite it into the bottom card in Remotion, cropped to head and hands. Lip-sync must match the final audio, so generate the avatar from the final script/audio, never re-time it afterwards.

## 6. THE PRESENTER LAYOUT, FRAME BY FRAME (studied 1 fps, all 108 s, 2026-11-25). User: copy it "ditto", same dark theme.

**Base:** near-black background (#0a0a0a) with a faint dot grid. No photos as backgrounds. All visuals are glowing motion graphics or real media placed inside a frame, on black.

**Presenter card:**
- Bottom ~27%. The card is a WIDE shot: head, cap, torso and both hands, with room on both sides.
- His background is a DARK studio (shelves, cyan neon strip), so the card reads as part of the dark frame.
- Rounded corners, side margins ~2%.
- The card is OPAQUE and sits ON TOP of the graphics. "Video behind his head" means the big graphics (red infinity loop, numbers, roads) are drawn large enough to pass BEHIND the card's top edge (11 s, 35-36 s, 75-77 s).

**Caption:** ONE word at a time, white, bold sans, about 4% of frame height. Split screen: just above the card (y ~0.66). Full-screen shots: mid-frame (y ~0.55).

**Typography:**
- Section headers are white bold sans at the top ("Stakes", "The Headfake").
- Hero titles pair bold sans with an ITALIC SERIF word: "How to make your / *Storytelling addictive*", "Art of *Contrast*", "Super Addicting *Story*", "*Big Question*". Thin red underline under the serif.

**Graphic vocabulary (each built in step with the words):**
1. **Glowing 3D-ish icon objects** floating on black: white wireframe brain, slot machine, playing cards, gold casino chips with numbers. Items appear one at a time as listed ("1 A character someone can root for" / "2 Something at risk" / "3 Urgency").
2. **Neon line drawings that animate on:**
   - red infinity loop with a textured surface
   - roads drawn as glowing green lines, plus a spotlight dot moving A to B
   - a white outlined box with a curve drawing itself ("Good Stories" vs "Great Stories")
3. **Phone mockups** with real screen recordings inside. **Neon label boxes** (green "10K followers", purple "17 days ago") with **dashed connector lines** to small labels ("Stakes", "Big Question").
4. **Document mock** ("SCRIPT" page with grey placeholder lines, glowing white border). Only the key sentence is real readable text, highlighted.
5. **Chapter recap:** the big infinity loop with numbered parts around it (1 Stakes, 2 Big Question, 3 Headfake, 4 Rehook), zoomed so it overflows the frame and passes behind the card.

**Full-screen moments (~23%):**
- (a) **Close-up presenter**: a different, tighter crop, face and hand filling the frame.
- (b) **Full-bleed B-roll clips**: a film scene, a casino table close-up. No card during these.

**Rhythm:** a new graphic state every ~1-2 s, often the SAME graphic evolving (an item added, a line drawn) rather than hard cuts. About 38 real cuts in 108 s.

**What this means for us:**
- Our avatar must sit on a DARK backdrop. Options: (1) HeyGen background removal (foreground layer) composited onto a dark studio plate; (2) local matting; (3) re-record the motion clip in a dark room.
- The top panel must be built from **animated graphics plus framed real media on black**, NOT full-bleed photos with text on them.

## 7. HeyGen voice pacing (measured 2026-11-25)
- The layout reference runs at **4.07 w/s overall**, 4.44 w/s while speaking, with **1 pause over 0.35 s in 108 s**. Our first HeyGen render ran at 3.57 w/s with **11 pauses** (5.3 s of dead air) because the script was sent **one sentence per line**, and HeyGen breathes at every line break.
- **Rules:** send the script as ONE paragraph, with no newlines. Avoid dramatic full stops ("Not India. Yet." becomes "Not India, yet"). Set `voice_settings.speed` to about 1.06.
- Render a ~15 s test of the first sentences, then measure with `tools/transcribe.py`: words per second and gaps over 0.35 s. Only render the full script once it's at about 4.0 w/s with at most 2 pauses over 0.35 s. Measure the full render again too.
