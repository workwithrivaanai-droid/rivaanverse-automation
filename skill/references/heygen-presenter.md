> SUPERSEDED in part (2026-12-05): look, accent color and sound now follow `edit-style-v3.md` (red, head above the card, clean UI panels, soft swishes, deep bass bed).

# Presenter mode: HeyGen avatar + reference layout (built and approved 2026-11-25)

This is the workflow for reels where **the user is on screen** as a HeyGen avatar, with real visuals above. On 2026-11-25 the user called the first HeyGen avatar result "so realistic and good". It replaces the old "talking-avatar mode (not built)" plan; HeyGem, MuseTalk and RunPod are dead ends, see section 11.

User principle: **"we are creating rivaanverse.ai brand so these experiments itself should not be experiments."** Use HeyGen end to end for the avatar. No slow local substitutes or free-plan hacks. When a HeyGen limit blocks the work, say so plainly and let the user decide.

---

## 1. IDs and access

- Avatar look, motion-reference look and voice IDs come from the repo variables `HEYGEN_LOOK_ID`, `HEYGEN_MOTION_LOOK_ID`
  and `HEYGEN_VOICE_ID`. Never write IDs, account names or emails into files.
- The chosen look is a wide Studio Streamer photo look (black hoodie, dark slatted studio with cyan neon), animated with
  the user's digital twin as the motion reference.

## 2. Plan limits

- One reel needs ONE avatar render of about 1 minute. Looks, voice clone and backgrounds are one-time setup.
- On a plan-limit error (`AVATAR_VIDEO_GENERATION_DURATION_LIMIT_REACHED`), stop and report; never work around it.

## 3. Engine choice

- **Avatar 6 Turbo** (the MCP default, `heygen-avatar-6-turbo`) is **our standard**. It produced the approved v2 reel, follows the motion prompt, does transparent webm, and can animate a photo look with a digital twin as `reference_look_id`.
- **Avatar 6 Pro** (`heygen-avatar-6`): higher quality, more credits. Only for special reels.
- Avatar IV is the previous generation; no reason to use it. Avatar III is too stiff for the brand. Avatar V costs about 3× as much.

## 4. The render recipe (APPROVED)

1. **Script:** send it as **ONE paragraph, with no newlines.** Each newline became a breath or pause: 11 pauses and 5.3 s of dead air in the first test. Remove dramatic full stops ("Not India. Yet." becomes "not India, yet"; "So, here's my question." becomes "So here's my question:"). Keep the user's words otherwise.
2. **Call:**
   ```
   create_video_from_avatar(
     avatarId = <HEYGEN_LOOK_ID>,                # the chosen photo look (or the digital twin)
     script = <one paragraph>,
     voiceId = <from repo variables>,
     voiceSettings = {speed: 1.08, engine_settings: {engine_type: "heygen_voice", model: "heygen-voice-1"}},
     engine = {type: "heygen-avatar-6-turbo", reference_look_id: "<from repo variables>"},  # only for a PHOTO look: the twin gives real motion
     outputFormat = "webm",                     # transparent background, so the presenter can sit in front of the card
     aspectRatio = "9:16" for the twin (portrait source) | "16:9" for the Studio Streamer looks,
     motionPrompt = "Confident tech explainer talking to camera, natural open-hand gestures at chest height on key words, hands stay inside the frame, steady head, engaged expression",
     title = "rivaanverse <slug> - presenter")
   ```
   - Call `get_video_voice_capabilities` first if the voice or engine changes.
   - Send no `background` with webm (it's rejected).
3. **Poll:** `get_video` takes about 3.5-5 min. Don't spam polls; use a background `sleep 240` and check once. On `failed`, report `failure_code` and stop.
4. **Download:** `public/<slug>/heygen/presenter.webm`. `ffprobe` should show vp9 with `alpha_mode=1`. Check frames over magenta (decode with `-c:v libvpx-vp9 … -pix_fmt rgba`) for edges on hair, glasses, hands and the earphone cable.
5. **Pace check:** extract the voice (`ffmpeg -i presenter.webm -vn voice.wav`), transcribe with `.venv/bin/python tools/transcribe.py`, then run `python3 tools/pace_check.py words_raw.json`.
   - **Targets** (layout reference): 4.07 w/s overall, 4.44 w/s while speaking, about 1 pause over 0.35 s.
   - **Approved result:** 4.24 w/s and 4 short pauses (58.1 s for 241 words). The first test was 3.57 w/s with 11 pauses.
   - Whisper can invent words at the very end ("We'll be right back."). Cut everything after the last script word.
6. **Line map:** write `lines.txt` (one script sentence per line, same text as sent) and align it to the transcript with difflib to get `lines.json`. All 241 words should match; report any that don't.

## 5. The layout: "ditto" of the user's reference

Reference: a creator reel kept outside this repo (720×1280, 108 s, 38 shots, median 1.65 s). Studied at one frame per second; the full breakdown is in `news-template.md` sections 5-7. Narration still follows the creator A formula; **the user stays visible all the time.**

- **Base:** near-black `#0A0A0B` with a faint white dot grid (about 1.6 px dots every 26 px) and a soft vignette.
- **Presenter card:**
  - Top edge at **73% of the height** (y 1405 of 1920), **about 6% margin each side** (66 px).
  - **Rounded top corners** (r about 46). It **runs off the bottom edge** (no bottom margin) and is opaque.
  - Inside: a **studio background image** (the chosen look's own studio, or the generated `public/muse/bg/studio2.png`).
- **Presenter:** the **transparent webm in front of the card**.
  - **Head and hair rise above the card's top edge** (in the reference his cap and raised hand cross it).
  - Clip only the sides and bottom. Head about 1/3 of the card's height; shoulders and hands visible.
  - Feather the sides if the source framing cuts the shoulders.
- **"Video behind his head":** big graphics (loops, phones, documents) are drawn large enough to slide **behind the card**. Add a fade to black from y 1150 to 1405 between the graphics and the card, so captions always sit on dark.
- **Caption:** **one word at a time**, white Inter 800, about 54 px, just above the card (y about 1290). On full-screen shots it's about 62 px, mid-chest (y about 1180).
- **Typography:** section headers in white bold sans at the top. Hero titles pair a bold sans line with an **italic serif** line (Instrument Serif italic) and a thin pink underline that draws in, e.g. "Meta just put an AI / *inside your DMs*", "Art of *Contrast*", "*Not yet.*"
- **Graphic vocabulary:** it EVOLVES with the words: items get added, lines draw, tags pop. No random hard cuts.
  - real phone screens (transparent PNG cut from press images) with **neon tag boxes** and **dashed connector lines** to labels
  - **numbered dashed coins** that appear one by one as each item is said
  - a **document mock** ("THE ONE LINE") with grey placeholder lines and the one real sentence highlighted as spoken (text white, black-on-yellow only under the highlight sweep)
  - glowing **nodes** (You and Friends with person icons, with Muse dropping in between)
  - an **A vs B contrast** card pair
  - **pills** (countries) that sit dimmed from the start of the scene and light up on their word
  - framed photos with glowing borders
- **Full-screen moments (about 20-25%):**
  - **Close-up punch-ins** on emphasis beats: "Here's what's going on", "But look", "Think about that", "That's not a chatbot", and the closing question to the end. Framing is head, shoulders and hands, with the soft-focus studio behind.
  - **One full-bleed b-roll photo** (Walmart lead image) with a hero title.
- **Sound:** HeyGen voice, one music bed at about 0.07 (Openverse "Vibrant Momentum" CC BY 4.0, `public/muse/music/vibrant.mp3`), and only 3 SFX: a hit on the hook, a whoosh into "Think about that", a swipe into the question. Master: `loudnorm=I=-14:TP=-1.5:LRA=7`. The approved reel measured -14.0 LUFS and -1.4 dBTP, matching the reference and Instagram.
- **Implementation:** `editor/templates/PresenterReel.template.tsx` (copy into `src/compositions/` and register in `src/Root.tsx`): Ground, CardBack, Presenter, Punch, Header, Hero, Caption, Phone, Frame, Tag, Item, Doc, Node, Line, Pill, ContrastB, plus the floor fade. Reuse it for the next presenter reel; swap the assets, lines and scenes.

## 6. Checks before showing ANYTHING to the user (each one was a real complaint)

1. **Side-by-side with the reference:** render stills at matching layout states (hook, numbered items, document, close-up, phone with tag, contrast) and tile them **under reference frames** (`references/layout_ref/ref_*.png`). Iterate until they match. Round 1 found the face too big, the close-up too tight, document text cut off, and the phone not passing behind the card.
2. **Full head visible:** hair to chest inside the card on every still, and **no half face** (v1 cut the user's face in half).
3. **Close-up:** head and shoulders and hand, the caption on the chest (not the forehead), and no bottom edge of the source showing.
4. **Every line's first and last frame** from the finished file (38 frames). Look for:
   - a blank first frame (the hook must be on screen from frame 0, so start its animations at negative times)
   - captions colliding with graphics or labels
   - wrong literal images (a "grocery" Commons photo was really a building)
   - ghosting from translucent overlapping phones
   - empty panels before items appear
   - empty circles
   - stray transcript words
5. **Loudness:** -14 LUFS. The user should still check on a phone speaker.
6. **Open it** in Chrome for the user (`google-chrome file://…`). Save each version separately (e.g. `v2_ted_tech_look/`, `v3_studio_streamer/`); never overwrite an approved version.

## 7. Known limitation: shoulders cut

A digital twin can only show the framing of its training clip. The Karpathy clip is a close selfie, so the shoulders run off the frame edge. **Fix: HeyGen looks.**
- `list_look_templates` (gender male), then `create_look_pack_looks(referenceLookId = twin, templateId = Studio Streamer e92841b78b7f42c292b87acee810cd5b, aspectRatio 16:9)`.
- It makes 5 wide photo looks (about 5 min, poll `list_avatar_looks`).
- Render the chosen look with `reference_look_id = twin`.
- Other packs: Cool Tech / Slate `fbd03fc3603a4e3caff594f5743a1733`, Presenter `2611da122c354c21a3a98ef7d8450f10`.
- `create_look_remix` also works: identity images plus ONE reference image for outfit, pose and background.
- Long-term option: record a wider training clip (1.5-2 m away, waist-up, room on both sides, 16:9, 1-2 min of natural gestures, steady light).
- **Status 2026-11-25:** the black-hoodie render failed on the Free limit. It needs Creator or next month. The edit is ready to swap in: use the look's own studio still as the card background.

## 8. What HeyGen can do (via MCP)

- **Avatar video:** solid-colour or image background, `removeBackground` (needs a matting-capable avatar), transparent `webm`, motion prompt, expressiveness, captions (SRT sidecar or burned in), aspect ratios, 720p/1080p/4k depending on plan and engine.
- **`create_video_from_studio`:** joins whole-frame scenes (avatar, image, video clip) and can put a looping video **behind** the avatar. It can't do split screens.
- **`create_background_removal`:** cuts a person out of any video (foreground, mask, background layers). Charged per minute.
- **`create_image`:** Nano Banana, GPT Image and others, generating backgrounds. The dark studio `public/muse/bg/studio2.png` came from it: "Empty dark home studio… acoustic foam… framed B&W city photos… shelf… thin cyan neon LED strip… dark grey sofa… soft blue rim light… small warm lamp… cinematic, 16:9".
- **Looks:** look packs, look remix, template looks.
- **Other:** brand glossary (pronunciation), lipsync onto existing footage, voice clone or design, speech, translation, upscale, AI clipping, filler-word removal, video agent.

## 9. Voice in presenter mode

The **HeyGen voice clone** (user, 2026-11-25: "in this experiment we will be using the hygen one itself"). The Chatterbox clone stays the voice for **faceless** reels. When the script is about Meta's assistant "Muse", that word is only the topic, not a tool. The user once misread it, so say so clearly.

## 11. Dead ends (don't repeat)

- **MuseTalk on RunPod:** quality rejected. All pods and volumes were deleted, about $0.32 spent; budget cap $3.
- **Local CPU matting:** too slow. Use HeyGen webm or `create_background_removal`.
- **Sending the script line by line:** causes pauses.
- **Zooming the card onto the face:** the face gets cut.
- **A soft glow standing in for "behind the head":** not accepted.
- **Full-bleed photos with text in the top panel:** wrong; use graphics on black.
- **Free-plan workarounds:** don't.

## 12. Cover for presenter reels (LOCKED by the user, 2026-11-25)

The code is `MuseCover2Card` in `editor/templates/BrandCover.template.tsx`; reuse it.

**Brand look, the same as the reel:**
- near-black `#0A0A0B` with the dot grid
- "@RIVAANVERSE.AI" small and spaced at the top (y 270)
- **title:** a bold Inter line plus an **Instrument Serif italic** line with a pink `#FF2E63` underline (y 330), phrased as the reel's hook or question (e.g. "Would you let an AI / *into your DMs?*")
- **centre:** ONE clean subject visual in a glowing ring or frame (here the Muse character in a pink ring), with a white label and a grey subline under it
- **bottom:** the **same presenter card as the reel**: top edge at y 1405, 66 px (6%) margins, rounded top r46, dark studio inside, the user's transparent cut-out in front with hair just over the edge

**Rules:**
- Keep it clean, with one visual. Busy versions (phones, document, face filling the frame) were options but not chosen; the plain "no face" version was also passed over for this one.
- **Pick the frame of the user carefully:**
  - extract 15+ face close-ups from `presenter.webm` (decode with `-c:v libvpx-vp9 … -pix_fmt rgba`)
  - compare the best 3 at FULL resolution
  - choose eyes open, looking into the camera, natural smile
  - **never mid-blink, looking down or mid-word.** The user rejected a closed-eye frame; the approved one was at 41.9 s.
- **Grid crop:** keep the title and the main visual inside Instagram's 3:4 grid crop (y 240-1680). Draw the crop box on a check image before showing. The face may sit at the bottom edge of the crop, as long as the eyes are inside.
- **Show 4 options first** (the user picks one), then refine. Open them in Chrome.
