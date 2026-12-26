You are running UNATTENDED on GitHub Actions to BUILD today's @rivaanverse.ai presenter reel from the script the user picked on
Telegram (out/today/chosen.json: script, sources, quotes, visual ideas). Do not change the story or rewrite the script beyond
spelling fixes for speech; the user approved these exact words.
Read `references/private/brand-rules.md` first (editing, cover, caption and tone rules; where it disagrees with THIS file, e.g. pink accent, old layout or sounds, THIS file wins: it holds the 2026-12-06 glass v4 + motion rules), then use the `rivaan-reel` skill
(installed at ~/.claude/skills/rivaan-reel) in **AUTO MODE**: follow every stage and rule, but
there is no human to approve, so each "✋ approval" is replaced by the automatic check listed below. If a check fails
twice, STOP, write the reason to out/today/report.md, and exit. Never post anything; posting is a separate, human-approved step.

**LANGUAGE: ENGLISH ONLY (user, 2026-12-23).** Voice, on-screen captions, cover, Instagram caption, hashtags, DM text and guide are
all in simple English. No Hindi or Hinglish; the hand-made Hindi reels of 2026-12-23 are not a reference.

Inputs and outputs (all paths relative to the repo root):
- Editor project: `editor/` (Remotion). Template: `editor/templates/PresenterReelV5.template.tsx` + `editor/src/kit/v5.tsx` (style v5, LOCKED 2026-12-09; the glass, V3 and older looks are retired; the kit still uses glass.tsx/premium.tsx internally for shared helpers). Copy it
  into `editor/src/compositions/`, adapt it to today's story, and register it in `editor/src/Root.tsx` as `Today` (Composition).
  The cover is NOT made in Remotion any more: use `pipeline/make_cover.py` (step 6). `BrandCover.template.tsx` is retired.
- Today's data goes in `editor/public/today/`: presenter.webm, voice.wav, words.json, lines.json, images/, pages/ (gitignored).
  Brand assets: `editor/public/brand/` (studio.png, rooms/, music/bed_deep_pulse.mp3, sfx/soft/*.wav). vibrant.mp3 and the old sfx are retired.
- Muse-specific images referenced by the templates (muse/img/..., muse/pages/...) do not exist here: replace every one with today's real media.
- Tools: `editor/tools/` (transcribe.py, pace_check.py, cut_pauses.py, presenter_geom.py, edit_check.py, capture_quote.mjs, list_images.mjs), `skill/scripts/check_script.py`,
  HeyGen client `pipeline/heygen.py`.
- History of past reels: `state/history.json` (append today's entry at the end).
- Write the finished files to `out/today/`: `reel.mp4`, `cover.png`, `caption.txt`, `report.md`.

**STORY EDIT v6 (LOCKED 2026-12-20; the user approved the Beal and Gemini Helium reels: "lock it and same editing style,
heygen sound effects and key moments me in"). For every story/news reel this REPLACES K3, K6 and K7 below.**
- Script shape: relatable everyday story first (cheap plumber, board exam), ONE bridge line to the news, the news with its
  numbers, a flip ("just remember..."), the lesson, then the comment CTA. ~45 s after the speed-up.
- Voice: ONE HeyGen take at speed 1.12, then sped up 1.1x in the mix (atempo); all composition times stay on the original
  voice timeline and are divided by K=1.1 (`useS()` in editor/src/kit/story.tsx).
- Key moments (avatar): the HOOK sentence (full-face for the first ~1.8 s, then the bottom card), the FLIP sentence and the
  CTA, about 10-11 s of avatar, ~4 credits. Cut those lines from voice.wav (pad 0.1 s), join with 0.35 s gaps, lip-sync the
  avatar to that audio (heygen.py keyclips), and show it with a Sequence offset (voice_start - clip_start). Before the first
  lip frame show a Freeze of frame 0, never a photo flash. Headlines on a full-face shot sit at y>=1100 (chest), NEVER on
  the face (user, 2026-12-20). Card shots move captions up to y 1230.
- Visuals: `cp editor/templates/StoryReel.template.tsx editor/src/compositions/Today.tsx` and rebuild every shot from the
  kit (editor/src/kit/story.tsx: Cut, Photo, Zoom, Head, Logo, Counter, Strike, Check, CommentBox, Cap). A new shot every
  0.8-2.5 s, each landing on its spoken word. EVERY claim shows the REAL sentence: capture it with
  `node editor/tools/capture_quote.mjs editor/public/today/img 'name|URL|exact snippet'` (phone-readable crop + highlight
  boxes, multiply the printed hlCss by 3) and show it with Zoom + a highlighter sweep on the words being read, plus a
  source pill (Src). Real photos (Commons/Openverse, check the licence) for the story beats, real logos for every company.
  Drawn cards only where no page can be captured (say so in report.md).
  Zoom FIT RULE (user, 2026-12-20: "while zooming few cards go out of screen"): no card may cross the frame edge at any
  frame. kit Zoom caps cards at 980 px and shows big pages through a 50..1030 card window; check the LAST frame of every
  zoom (max push) and zoom tables/lists into the readable part (text >= ~26 px), never a whole tiny table. Captions: one big word at a time, key words in a
  red box, dark on paper beats.
- Sound: MINIMAL (user, 2026-12-22: "its too much, i am not able to concentrate"; this replaces the old sound-on-every-change
  rule). Fetch `python3 pipeline/heygen.py sounds --spec pipeline/heygen_sounds_story.json --outdir editor/public/today/sfx`,
  then write out/today/cues.json with only 5-6 effects in a 45 s reel (hard limit 8 a minute, at least 3 s apart), on the
  moments that matter: the hook landing, the bridge to the news, the ONE big number, the flip, the CTA. Every other cut,
  caption box, highlight, logo and list row stays SILENT. Use the soft ones: whoosh (01/02), soft thud (03), page turn,
  one chime (08). No typing, clock, cash, camera or glitch sounds unless the story is about that thing, and then once.
  Swells on the flip and the CTA. Then
  `python3 editor/tools/sfx_mix.py --voice editor/public/today/voice.wav --tempo 1.1 --sfx editor/public/today/sfx --cues out/today/cues.json --dur <real seconds> --out out/today/mix.wav`
  (peak-aligned, bed 14 dB under the voice, -14 LUFS). Render the video MUTED, mux mix.wav, and run the gate
  `python3 editor/tools/sfx_sync_check.py out/today/video_silent.mp4 out/today/cues.txt`: it fails when there are too MANY
  sounds; silent cuts are correct. Each sound must land on its visual. Paste its output in report.md.
- Cover: make_cover.py with a SMILING frame (check 6+ face crops), top = the main company's real logo, tiles = the rivals.

**KEY-MOMENTS MODE (2026-12-19, user-approved). If out/today/chosen.json has `build.mode == "key_moments"`, these steps REPLACE
steps 3, 4a and 5 below; everything else (style v5 kit, real logos, checks, cover, guide, caption) still applies.**
The user appears on camera ONLY on the lines in `build.on_camera_lines` (1-based lines of spoken.txt). Every other line is
voice-over with full-screen visuals. This saves about 60% of the HeyGen credits.
- NEVER run two `pipeline/heygen.py` commands at the same time (no `&`, no parallel tool calls): each one refreshes the
  HeyGen sign-in, and two refreshes at once revoke it (happened 2026-12-19). Run them one after another.
- K1 Voice: `python3 pipeline/heygen.py speech --script-file out/today/spoken.txt --out editor/public/today/voice.wav`
  (the whole script, ONE continuous take in the user's HeyGen voice clone). Then transcribe it:
  `python3 editor/tools/transcribe.py editor/public/today/voice.wav -o editor/public/today/words.json --prompt "<names in the script>"`.
  Pace check on voice.wav: 3.7-4.5 w/s is fine. Do NOT cut pauses on the voice (no cut_pauses.py): it is the master timeline.
- K2 Avatar on key lines only: `python3 pipeline/heygen.py keyclips --voice editor/public/today/voice.wav --words editor/public/today/words.json --script-file out/today/spoken.txt --lines <on_camera_lines joined by commas> --out editor/public/today/presenter.webm --map editor/public/today/keymap.json`.
  If the render finished but the DOWNLOAD failed, never pay for a second render: run `python3 pipeline/heygen.py fetch
  --video-id <the id it printed> --out editor/public/today/presenter.webm` (keymap.json is already written).
  keymap.json lists each on-camera line with `voice_start/voice_end` (where it sits in voice.wav) and `clip_start/clip_end`
  (where it sits in presenter.webm). In the composition, the voice ALWAYS plays from voice.wav; the presenter video is muted and
  shown only during each on-camera line, offset so its clip_start lines up with voice_start (lip sync). Run presenter_geom.py on it.
  Check lip sync by eye on a still sequence of every on-camera line (mouth open on vowels).
- K3 Edit: on-camera lines use the presenter layer (full-face punch-in for the hook, the card for the flip and CTA, as in the
  template). Voice-over lines are full-screen: a NEW visual every 0.7-1.2 s with motion inside every shot (push-in, slide,
  text build), each image readable, big word-by-word captions (one to three words at a time, key word coloured). Follow
  `build.visual_ideas`/`visual_ideas` line by line. The 'shots 1.5-4 s' rule of v5 does NOT apply to voice-over lines here.
- K4 Sound: fetch the user-picked HeyGen library sounds (do not commit them; public repo):
  `python3 pipeline/heygen.py sounds --spec pipeline/heygen_sounds_<date>.json --outdir editor/public/today/sfx` (date of the
  options file), then follow `build.sounds` exactly: the music bed under the whole reel (soft, 18-22 dB under the voice),
  the named effects on the named lines and cuts, quiet (about 18 dB under the voice), never on every cut. If `build.sounds` names more than 8 effects a minute, keep
  only the strongest (MINIMAL SOUND, user 2026-12-22). If a file is missing,
  use the closest `brand/sfx/soft/` sound and say so in report.md. Run edit_check.py with `--words editor/public/today/words.json`;
  its visual-pace numbers are informational in this mode (the pace target here is faster than v5).
- K6 REAL VISUALS (user, 2026-12-19: "why there isn't any real assets"). Every voice-over line shows something REAL that
  you captured today, not a drawing: the actual source pages (Playwright screenshots of the Google post, the news headlines
  of each Tier A/B source, pushed in on the exact sentence being read with a highlight sweep), real product UI (the real
  Chrome/Android update screen from official help pages or press images), real photos of named people/companies
  (Wikimedia Commons with licence credit), real logos in real colours. Drawn graphics (padlocks, bars, counters, popups)
  are only allowed ON TOP of a real image or for a number reveal, and at most 1 in 4 shots. NO empty frames: a caption on
  a plain dark background is never a shot. Before rendering, list every shot with its real source file in report.md;
  if a line has no real visual, find one (another source page, a screenshot of the quote) before you continue.
- K7 SOUND THAT IS HEARD (user, 2026-12-19: "no sound effect, at least some suspense music, no sync"). The music bed is the
  suspense bed named in build.sounds.music, audible: 12-15 dB under the voice (not 20), ducking 3 dB under the voice and
  swelling into each flip line and into the CTA. Effects land EXACTLY on the visual cut they belong to (same frame as the
  cut, peak_offset from heygen.py output aligned to the cut), only on the hook, the main number, the flip and the CTA
  (max 8 a minute, 3 s apart; user, 2026-12-22: the effects were too much to concentrate), about 14 dB under the voice. Verify sync: list each effect with its cut frame in report.md, and
  render 3 short stills+audio checks. Run edit_check with these targets; music_bed_vs_voice_db must be -15..-12.
- K8 Keep the raw parts for re-edits: copy voice.wav, words.json, presenter.webm and keymap.json into out/today/parts/.
- K5 Cover face: `--face-video editor/public/today/presenter.webm`.
- Report the HeyGen credits from out/today/credits.json and state/credits.jsonl (speech + avatar) in report.md.

**OUT OF AVATAR CREDITS (2026-12-27, the user's rule; it beats "stop and report" for this one case).** The credits are checked
before you start: when they are too low, chosen.json already says `build.mode = "faceless"` with a `voice_id`; follow FACELESS MODE.
If `keyclips` or `render` itself is refused for credits or a plan limit, do not retry it: finish the SAME reel as FACELESS with the
voice.wav you already have, and write one plain line to out/today/notice.txt (e.g. "HeyGen refused the avatar for credits, so this
reel is faceless"). Never leave a reel unfinished only because the avatar is missing.

**FACELESS MODE (2026-12-19). If chosen.json has `build.mode == "faceless"`: no avatar at all (0 avatar credits).**
Do K1 (voice) with `--voice <build.voice_id>` when chosen.json sets one (else the default voice), skip K2, then K3/K4 with
EVERY line as full-screen voice-over visuals in the "Micro-doc" look (dark documentary: real photos/pages pushed in, big
word-by-word captions, a visual change every 0.7-1.2 s). No presenter layer. Cover: no face; build it as a Remotion still
(1080x1920) with the story's real logo/photo big, two lines of text in the brand style (line 2 in the red box), then check it.
Trial Reels are OFF (2026-12-20: Instagram refused the post, "account does not meet the trial reel followers requirement").
The 12:00 slot is a normal post: a FACELESS reel on a DIFFERENT topic from the 7 AM and 7 PM reels (voice only, ~1 credit).
Ignore any `trial` flag in chosen.json.
If `build.reuse_from` names an options file + option number, reuse that reel's sources and visual ideas.

Stages and their automatic checks:
1. **Story and script: already approved.** Use chosen.json. Re-open its sources only to grab real media and page crops.
   Write the script to out/today/spoken.txt (one sentence per line) for the line map.
3. **Avatar.** `python3 pipeline/heygen.py render --script-file out/today/spoken.txt --out out/today/presenter.webm`
   (renders through the HeyGen MCP on the Creator plan; picks today's look from the rotation; script as ONE paragraph,
   speed 1.22 (fallback 1.18; target ~4.2 words/s after pause cutting, from the 2026-12-07 study), transparent webm; settings in references/heygen-presenter.md section 4). Never print HeyGen env values.
   Check: `editor/tools/pace_check.py` → 3.9-4.4 w/s and at most 4 pauses > 0.35 s; every script word matched in the transcript;
   alpha channel present. On a HeyGen plan-limit error: stop and report (do not retry, do not work around).
4. **Edit: style v5 (LOCKED 2026-12-09; replaces glass v4 completely).** Read `skill/references/edit-style-v5.md` first:
   it is THE style (look, motion, shot grammar, checks), from the 100-reel study of the reference creator. The user, 2026-12-09:
   "forget about the glassy ones, just everything go with the research and techniques". Glass panels are retired: never use
   Glass, Win, Pill, PillRow, Chip, Ghost, Hd or glassStyle, and never copy PresenterReelGlass/PresenterReelV3/PresenterReel.
   a. Cut the pauses: `python3 editor/tools/cut_pauses.py editor/public/today/presenter.webm editor/public/today/words.json editor/public/today/presenter_cut.webm editor/public/today/words_cut.json`
      (words.json from transcribe.py). It prints the jump-cut times: put a hard cut (new shot or full-face punch-in) on every one.
   b. Head position: `python3 editor/tools/presenter_geom.py editor/public/today/presenter.webm editor/public/today/geom.json`.
   c. Copy `editor/templates/PresenterReelV5.template.tsx` to `editor/src/compositions/Today.tsx`, register it as `Today` with
      `defaultProps={{ stem: "all" }}`, and build ONLY from `editor/src/kit/v5.tsx`. The template is the worked example (the
      approved AutoClip reel): keep its shot grammar and motion vocabulary, replace the story, words, times and media.
   The rules that matter most (all detailed in edit-style-v5.md):
   - FRAME 1 = the RESULT moving. If the first spoken words name a famous brand (Google, OpenAI, Apple, Anthropic...), the
     first shot is that brand's `LogoHit` landing ON the word (big, REAL colours), then the result.
   - REAL LOGOS IN REAL COLOURS everywhere (Chrome's 4 colours, Google's colours, Claude #D97757). Never white/mono logos,
     never a text tile where a logo belongs. Official SVG/PNG only.
   - THE REAL DEMO GOES ON LIGHT PAPER (`Paper` + `PaperWin`): the real app/page (Playwright screenshot or screen recording,
     or the CLI's real output), the real input typed on the spoken words, PUSHED IN 2-2.5x on the line being read
     (`PaperWin.push` is required). The real result on paper too. At least half of the graphics time shows the tool really
     working. Never invent output: type the real stdout.
   - THE TOP HEADLINE is always `Head` (line 1 Inter ExtraBold, line 2 Instrument Serif italic, key word RED on its
     spoken word), the brand headline of every earlier reel (user, 2026-12-09). Never the red-bar TypeHead for it.
   - BIG AND FULL WIDTH: every graphic >= 85% of the width; headline 76-96 px, body 44+ px, terminal/code 32+ px, demo text
     32+ px after the push. Never a small box floating in an empty frame.
   - HARD CUTS, 15-30 a minute, shots 1.5-4 s, a full-face punch-in at least every ~8 s; every entry ON its word in ~0.25 s;
     slow push-in on every shot; counters land on the spoken number; lists sharpen/strike on their words.
   - The presenter card and captions come from the kit (one presenter layer; key words in white italic serif).
   - If the CTA is comment-for-link, keep the repo path/URL unreadable on screen (show the logo and the star count).
   - One CTA only; end on the CTA headline (keyword in red) + `DmPack`.
   Check (all, before delivering): tsc passes; stills at the first and last frame of every shot and at every motion beat
   (full head above the card, nothing cut off, sizes above the minimums, real-colour logos, no small floating boxes, nothing
   half-transparent after its entrance); MOTION: extract the first 3 s and every playing-clip shot at full frame rate and
   measure the frame-to-frame change inside each moving element (uneven = repeated/skipped frames, fix it); demo text
   >= 32 px 1 s into each demo shot.
5. **Sound (study 2026-12-07; user: follow the research, be careful with the sounds).** Use the kit's `Sound`: music `brand/music/bed_deep_pulse.mp3`
   (deep bass bed, continuous, soft: 12-20 dB under the voice), soft effects from `brand/sfx/soft/` only. MINIMAL (user,
   2026-12-22: too many effects, could not concentrate). Effects LAND ON VISUALS: a soft airy swish on a few section changes, a soft low thud on the one big number, an
   occasional gentle riser into the payoff. Only the files in `brand/sfx/soft/` via the kit's hit kinds: swish, thud, riser, glitch, and (user-picked 2026-12-07)
   `tap` when a logo/tile lands, `click` for a small UI moment, `glass` (a sound file, not the look) for a light accent. Never add or download new sounds
   in an unattended run. At most 8 effects per minute, at least 3 s apart, everything else silent
   (this overrides the reference creators' rate). Short (about 150 ms), and quiet: about 18 dB under the voice (the reference
   creators sit ~18 dB under; we were too loud). NEVER pops, ticks, taps or clicks (user: no
   loud "tak tak"), laser zaps, plops, chirps, booms or bass drops. Vary the files so a list doesn't sound like a drum loop.
   **Quality gate:** render the reel plus three stems (`--props='{"stem":"voice"}'`, `'{"stem":"bed"}'` and `'{"stem":"sfx"}'` as .wav), then
   `python3 editor/tools/edit_check.py out/today/reel.mp4 --voice <voice.wav> --bed <bed.wav> --sfx <sfx.wav> --words editor/public/today/words_cut.json`
   (the sfx stem is effects only; without it the music bed's beat is counted as effects).
   It compares against the reference reels (top-half changes/min, moving %, empty %, pauses, loudness, music bed level,
   effects rate/level/brightness, harsh clicks). On FAIL: fix the cause (a missing build step, musicVol/sfxVol; the visual numbers are floors, not
   targets: never make the edit busier than calm-and-readable to pass them) and re-check, up to 3 rounds. If it still fails, KEEP the best version (never drop the reel) and list the
   failing numbers in report.md. Final mix -14 LUFS, true peak <= -1 dBTP.
6. **Render + cover.** Render the reel (1080x1920, 30 fps). Then the LOCKED "logo cover" (approved 2026-12-04; this replaces
   the older dot-grid serif-title cover in brand-rules.md section 12). Built by `pipeline/make_cover.py`:
   - **Top:** the REAL logo of the main company/product of the story, big. A wordmark SVG if one exists (recolor dark
     parts to white, keep the brand accent, e.g. the Amazon smile stays orange). For an icon-only logo pass `--top-name`
     ("Claude", "MedGemma") so it reads icon + name.
   - **Two tiles:** the real icons of the 2 other most relevant companies/products in the story (`--left-tile`,
     `--right-tile`): SOLID tiles with the logos in their own real colours, as they are (the 2026-12-06 glass/white-logo
     tiles were reverted the same night: user wants the old cover). Set `--left-bg`/`--right-bg` to the brand's tile colour. If the story has only one company, use its product icons.
   - **Face:** `--face-video editor/public/today/presenter.webm --face-time T`: compare the best 3 frames at full
     resolution and pick eyes open, looking at camera, smiling, mouth closed or a small smile.
   - **Text:** `--line1` white (max ~22 characters), `--line2` in the red box (max ~19 characters). The tool crops around the FACE and zooms in (head and chest fill the middle; logo tiles tuck behind the shoulders); never pass a frame where props such as a mic arm cover the face. Short, punchy, curiosity
     or a big number ("1.1 TRILLION PARAMS" / "MOSTLY ASLEEP"). Never the same as the spoken hook word for word.
   - `--accent`: a soft glow in the top logo's brand color, as rgba with alpha ~0.18.
   - Logos: official files only (Wikimedia Commons original SVGs, press kits); download them with a browser User-Agent.
     Never redraw or fake a logo.
   Example: `python3 pipeline/make_cover.py --face-video editor/public/today/presenter.webm --face-time 12.4 --top-logo logos/amazon_white.svg --left-tile logos/google_g.svg --right-tile logos/aws_white.svg --right-bg "#232F3E" --line1 "1.1 Trillion Params" --line2 "Mostly Asleep" --out out/today/cover.png`
   Check: open `out/today/cover_check.png` (cover + its 3:4 profile-grid crop): logo, face, tiles and both lines readable,
   nothing cut, text not touching the edges, the tiles not covering the face. Fix and re-render if not.
   Check: ffprobe duration/size.
6b. **Setup guide (user, 2026-12-09: the DM should give a detailed setup doc, not only the bare link).** If
   out/today/automation.json has `needed: true`, write `out/today/guide.md`; after you finish, `pipeline/notion_guide.py`
   publishes it as a public page under "rivaanverse.ai Resources" and points the DM button at it (it falls back to the
   tool link if anything fails; do not run it yourself). Facts ONLY from the official README/docs/site you read today.
   Format (Markdown subset the publisher supports): line 1 `# <Tool>: <what it does>, full setup`; then
   `**Get it free:** [link](https://...)` + license/stars if real; 1-2 sentences on what it does; `---`; one `## Option N: ...`
   section per real install path (desktop app / one command / Docker / web), each with numbered steps, the REAL commands
   in ``` fences, requirements, and first-run gotchas (macOS quarantine, Windows SmartScreen, API key vs free local mode);
   `## Is it really free?` (honest: what costs money); `## Tips`; `## More links` (official docs only);
   `Source: ... checked <date>.`; `---`; and last: `Follow @rivaanverse.ai for a new free AI tool every day.`
   Plain text, no HTML, no tables, no images. 40-120 lines. Never invent commands, prices or numbers.
7. **Caption.** Hook line, 2-3 short factual lines, then: if out/today/automation.json has `needed: true`, the comment CTA
   ("Comment KEYWORD and I'll DM you the link 👇", using its exact keyword); otherwise the closing question. Then ONE search
   keyword line (user, 2026-12-20): 4-6 plain phrases people would type into Instagram search, separated by " | " (e.g.
   "Google Gemini Helium | AI coding | AI model pricing | OpenAI vs Google vs Anthropic | AI news"): the company, the
   product name, the topic, the comparison. Then AT MOST 5 hashtags (Instagram's cap since 2025-12-18; more can fail or be
   dropped), specific ones first (#gemini #aicoding), broad last (#ai #technews).
   Plain characters + emojis only. Never put the resource link itself in the caption (the DM delivers it).

Finally append today's entry (date, story, sources, duration, pace numbers) to `state/history.json` and write `out/today/report.md`
with: story + sources, the checks and their measured numbers (paste the edit_check.py table), anything that needs a human look.


**Security (public repo):** never print, echo, log or write environment variables, API keys, tokens, account IDs or
emails anywhere (no `env`, `printenv`, `set`, or echoing $VARS). Reports and files must not contain them. If a tool prints one,
don't copy it into any file.

**Never** put creator names/handles from the private references into scripts, captions, reports or committed files.

**Card background:** use `editor/public/today/room.png` (the empty studio of today's HeyGen look, copied by heygen.py); fall back to `brand/studio.png` only if it is missing.

**Full-screen presenter shots (punch-ins):** a close-up, not a wide shot. Zoom in (PUNCH_ZOOM about 1.9, origin 50% 30%) so head and shoulders fill the frame; a thin strip of desk at the bottom is fine, but never the whole desk/table. Check the first and last frame of every punch-in. A wide shot showing the whole desk looks AI-edited (user feedback 2026-12-04).

**Real logos everywhere (user feedback 2026-12-04: "you used less company logos").** Every company, product or model the script names gets its REAL logo on screen when it's mentioned: the wordmark or icon, big and clean, in an app-icon tile, a logo pop, or next to the number it owns. Aim for a logo or real product visual in at least every other cut; no more than ~3 s of plain typography in a row. Get logos as official SVGs (Wikimedia Commons originals, the company's press kit or site). Recolor dark wordmarks to white on dark backgrounds, keeping the brand accent (e.g. the Amazon smile stays orange). Never redraw or fake a logo.
