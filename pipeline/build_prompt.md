You are running UNATTENDED on GitHub Actions to BUILD today's @rivaanverse.ai presenter reel from the script the user picked on
Telegram (out/today/chosen.json: script, sources, quotes, visual ideas). Do not change the story or rewrite the script beyond
spelling fixes for speech; the user approved these exact words.
Read `references/private/brand-rules.md` first (editing, cover, caption and tone rules; where it disagrees with THIS file, e.g. pink accent, old layout or sounds, THIS file wins: it holds the 2026-12-06 glass v4 + motion rules), then use the `rivaan-reel` skill
(installed at ~/.claude/skills/rivaan-reel) in **AUTO MODE**: follow every stage and rule, but
there is no human to approve, so each "✋ approval" is replaced by the automatic check listed below. If a check fails
twice, STOP, write the reason to out/today/report.md, and exit. Never post anything; posting is a separate, human-approved step.

Inputs and outputs (all paths relative to the repo root):
- Editor project: `editor/` (Remotion). Template: `editor/templates/PresenterReelGlass.template.tsx` + `editor/src/kit/glass.tsx` (the LOCKED glass v4 + motion style, 2026-12-06; `PresenterReelV3` + `premium.tsx` are retired as a look, glass.tsx still re-exports their timing/sound helpers). Copy it
  into `editor/src/compositions/`, adapt it to today's story, and register it in `editor/src/Root.tsx` as `Today` (Composition).
  The cover is NOT made in Remotion any more: use `pipeline/make_cover.py` (step 6). `BrandCover.template.tsx` is retired.
- Today's data goes in `editor/public/today/`: presenter.webm, voice.wav, words.json, lines.json, images/, pages/ (gitignored).
  Brand assets: `editor/public/brand/` (studio.png, rooms/, music/bed_deep_pulse.mp3, sfx/soft/*.wav). vibrant.mp3 and the old sfx are retired.
- Muse-specific images referenced by the templates (muse/img/..., muse/pages/...) do not exist here: replace every one with today's real media.
- Tools: `editor/tools/` (transcribe.py, pace_check.py, cut_pauses.py, presenter_geom.py, edit_check.py, capture_quote.mjs, list_images.mjs), `skill/scripts/check_script.py`,
  HeyGen client `pipeline/heygen.py`.
- History of past reels: `state/history.json` (append today's entry at the end).
- Write the finished files to `out/today/`: `reel.mp4`, `cover.png`, `caption.txt`, `report.md`.

Stages and their automatic checks:
1. **Story and script: already approved.** Use chosen.json. Re-open its sources only to grab real media and page crops.
   Write the script to out/today/spoken.txt (one sentence per line) for the line map.
3. **Avatar.** `python3 pipeline/heygen.py render --script-file out/today/spoken.txt --out out/today/presenter.webm`
   (renders through the HeyGen MCP on the Creator plan; picks today's look from the rotation; script as ONE paragraph,
   speed 1.22 (fallback 1.18; target ~4.2 words/s after pause cutting, from the 2026-12-07 study), transparent webm; settings in references/heygen-presenter.md section 4). Never print HeyGen env values.
   Check: `editor/tools/pace_check.py` → 3.9-4.4 w/s and at most 4 pauses > 0.35 s; every script word matched in the transcript;
   alpha channel present. On a HeyGen plan-limit error: stop and report (do not retry, do not work around).
4. **Edit (LOCKED glass v4 + motion, 2026-12-06; replaces premium v3).**
   a. Cut the pauses: `python3 editor/tools/cut_pauses.py editor/public/today/presenter.webm editor/public/today/words.json editor/public/today/presenter_cut.webm editor/public/today/words_cut.json`
      (words.json from transcribe.py). It prints the jump-cut times: put a visual change (new panel, build step or full-screen cut) on every one.
   b. Head position: `python3 editor/tools/presenter_geom.py editor/public/today/presenter.webm editor/public/today/geom.json`.
   c. Copy `editor/templates/PresenterReelGlass.template.tsx` to `editor/src/compositions/Today.tsx` and register it as `Today`
      with `defaultProps={{ stem: "all" }}`. Build ONLY from `editor/src/kit/glass.tsx` (read its header and the MOTION v2
      block). The template's sections are the worked example (the 2026-12-06 LocalAI reel): keep the structure and motion
      vocabulary, replace the story, times, words and media with today's. `PresenterReelV3`/`PresenterReel` are retired.
   Rules (the user's verdicts on 2026-12-05 and 2026-12-06):
   - LOOK: flat charcoal ground + moving film grain. NO gradients, radial glows, red glows, dot grid or vignettes inside the
     reel (user: "it should not look AI-generated"). GLASS panels (frosted fill, thin light rim, top highlight, dark shadow)
     with a faint real logo/still partly behind them (Ghost) so the frosting reads. Headline = white bold sans line + italic
     serif line with RED only on the key word. Logos real and white-mono. RED only as the spark (rims, dots, markers, rings).
   - REAL FOOTAGE FIRST (user, 2026-12-08: "you need to show the real, like the setup, terminals, actual videos"; the reference
     winners open on the thing working): at least half of the graphics time is the tool ACTUALLY RUNNING, in motion:
     the official demo video, the README GIF/MP4, a Playwright screen recording of the web app doing the task, or the CLI
     installed and run in this runner with its REAL output (record it; type the real stdout with Typed, never invented output).
     FRAME 1 (t = 0) shows the RESULT in motion with the presenter card on screen: never a logo-only, black or title-only opening.
     Screenshots/cards are support only. If chosen.json lists footage sources, use them; if one fails, find another real one.
   - REAL PAGES: show the real source (GitHub repo with its star count, the product site, docs, install command) as a crop
     of the REAL page inside a glass browser window (Win + Shot), with the URL in the bar. Crop to the one line or element that
     matters at a readable size: NEVER a raw paragraph on screen. Screenshot the pages yourself (pages/), crop tight.
   - MOTION (user, 2026-12-06: "when we render a scene there must be some highlighting or micro animations"): on every held
     scene something small moves at least every ~1 s, TIMED TO A SPOKEN WORD (use words_cut.json times): Marker sweeps on the
     spoken words of the real text, slow camera drift/zoom on the page (zoom into the element being named), useCount counters
     that roll 0 -> N exactly on the number (stars, users, price), Pill/PillRow glass pills rising from below for short facts,
     tile micro-loops, progress/speed bars, Ring + Cursor click on the real button, Under underlines on build steps, Typed
     code/terminal text and the CTA keyword typed letter by letter with a bouncing arrow.
   - NEVER (user rejected 2026-12-06: "it spoils our entire branding"): tilted stamps, solid red blocks slammed onto a page,
     window shakes. Additions stay clean and glassy and enter from below or by de-blur.
   - FOOTAGE stories (real product clips, e.g. the 2026-12-05 Pillowfort reel): the locked footage situations are in
     `skill/references/style-lab/` (S12-S20 frames + build_scenes.py): hero clip in a glass window, full-bleed clip with
     a glass caption bar, numbered steps with the clip in a window + glass step pill, zoom + ring on the real UI element,
     fine-print/limits card, price + availability card, prompt-to-result split. Use OffthreadVideo inside Win.
   - The presenter's head rises ABOVE the card edge (the kit does this from geom.json; never put the card edge above the head).
   - Card geometry (measured from the reference creator's frames, 2026-12-08): sides 6.3% of the width, top 73.3% of the height,
     height ~24%; the head rises ~4% of the height above the card top; caption centred at ~63-66% (just above the head).
   - Priority order for the presenter (user, 2026-12-08): 1) the head is NEVER cut, 2) it looks natural, 3) the hand gestures show.
     Use MEDIUM framing (head ~12% of the frame height) so gesturing hands land in the card. Check 6+ stills: if the hands are cut
     on most of them, zoom out (never below head ~10%). If the gestures look stiff or odd in the clip, don't chase them: keep the
     framing that looks natural with the full head.
   - CALM AND READABLE (user, 2026-12-05): every panel stays up at least 2.5-3 s; motion happens INSIDE the panel, not by
     swapping panels. Panel height fits its content (no big empty panels).
   - NO EMPTY GLASS (Dec 7 reel showed an empty glass box for ~2 s before its content): a panel/tile/window appears in the
     SAME frame as its content, never as a placeholder waiting for a later word. If content arrives later, the panel
     arrives later too (or the content builds inside an already-filled panel). Never an empty Glass behind a Pop.
   - EVERY ELEMENT FULLY VISIBLE once in (Dec 7: the "Free plan included" pill sat at ~20 % opacity): after its entrance,
     opacity is 1 for text, pills, chips and logos. Dimming is only for "replaced" content (e.g. struck-out old code)
     and never below 40 %. Pills/text never fade in slower than 0.5 s.
   - Full-screen presenter punch-ins about every 8-12 s, at least 1.5 s each, on emotional/"you" lines and to hide jump
     cuts. Never quick in-and-out cuts. Never add cuts or panels just to raise the gate's numbers.
   - One caption word at a time above the head; key words in white italic serif (MOTION v3, 2026-12-08; was red).
   - **STUDY RULES (2026-12-07, 108 reels of two reference creators; the gate checks the numbers):**
     - **Open hard:** at least 4-5 visual changes in the first 3 s (theirs: 5, ours was 2): the famous logo/wordmark full-screen
       on dark, the real product shot, the face. The first frame already shows the famous name.
     - **15-25 hard cuts a minute** (theirs 19-33, ours was 9) between FULL-SCREEN REAL visuals: big famous logo/wordmark on
       dark, real product UI, real screen recordings or demos, real photos, the face. Each shot still holds 2.5-3 s, so
       calm-and-readable stays true; the change comes from cutting between clean shots, not from busier panels.
     - Their hits used big real brand visuals and real screens; their flops used over-designed kinetic-text graphics with no
       face. Prefer real media over designed cards.
     - **End on the full-screen face** for the comment CTA (both creators do), with the "COMMENT WORD" card.
   - **MOTION v3 (2026-12-08, 100-reel study of the reference creator; the user approved the rebuilt benchmark and asked for
     it in the pipeline).** Kit pieces in glass.tsx (MOTION v3 block): `TypeHead` (headline types on word by word; its key word
     gets a RED BAR wiped in behind it on the spoken word), `Kicker` (small red label above a headline), `In` (the standard
     entry: de-blur + rise, or `pop`, ~0.25 s, starting ON the spoken word), `PushIn` (wrap each graphics shot: slow push-in
     +5% while it holds; on a product/page shot push much further, up to ~2x, into the one line being read so it is big),
     `Sheen` (light sweep across a card when it is named), `FocusList` (numbered list: unread rows blurred and dimmed, the
     spoken row turns sharp with a red edge + sheen), `StrikeList` (pains struck through with a red line on the word),
     `ClipFan` (up to 3 real clips PLAYING in fanned portrait cards). v3 ADDS to the glass v4 style, it does not replace it
     (user, 2026-12-08: "our glassy style could be used in some places"): keep using Glass/Win/Pill/Chip/Ring/Marker/Ghost for
     supporting pages, terminals and short facts on charcoal (the product demo itself goes on paper, below), and apply the v3 motion rules (hard cuts, entries on the word,
     push-in, sheen) to those glass panels too. Mix both in every reel. Rules:
     - HARD CUTS between layouts (card shot / full-face / full-screen graphic). No crossfades, no slide transitions.
     - Every entry lands on its spoken word (words_cut.json), never before it. Counters land exactly on the spoken number.
     - Elements may carry over between beats (a logo or chip stays while the next beat builds around it).
     - Real video plays INSIDE graphics (ClipFan, Win with OffthreadVideo), never a still where a clip exists.
     - Real logos for every product named, including platforms (Instagram, YouTube Shorts, TikTok tags) and Claude
       (orange #D97757 spark, the official mark). When a setup is one command, SHOW the real command typed in a terminal (Typed).
     - Captions: one word above the head; KEY words in white italic serif, bigger (the kit does it; pass them in `keys`).
       Full-face shots get bigger captions (the kit does it).
     - Backgrounds: charcoal for idea/claim beats. The REAL PRODUCT DEMO goes on LIGHT PAPER (user, 2026-12-08: "real pages
       in demo in paper demo"): `Paper` ground + `PaperWin` with the real app screenshot or screen recording; type the real
       input into it on the spoken words (Typed), Ring the button/result, push in (~2x) on the line being read, and show the
       real RESULT on paper too. Dark ink headline (TypeHead color="#121212"), Captions `paper` set for those shots.
       Glass stays for terminals, pills, chips and supporting pages on charcoal.
     - **DEMO NEVER SMALL (user, 2026-12-08, said twice):** a phone viewer must read the demo without zooming. Within ~0.6 s of
       a demo window appearing, the text being read/typed must be at least ~32 px tall on the 1080x1920 frame (40+ is better) (a desktop
       screenshot shown 1000 px wide has ~15 px text: push in 2-2.5x on that area; `PaperWin.push` is required). Crop to the part
       of the app that matters rather than showing the whole desktop window. The window uses the full width (x 40, w 1000).
       Check: a still 1 s after every demo shot starts; measure the typed/read text height; if under ~32 px, push further.
     - The presenter is ONE video layer (PresenterCard): never draw the head and the body as two layers (a seam line shows
       across the forehead where they meet; seen and fixed in the benchmark 2026-12-08).
     - Rooms: the card/full-face backgrounds come from `brand/rooms/`; the black-hoodie room had a cartoon poster that sat right
       beside the head on full-face shots and was painted out (2026-12-08). If a room shows a poster, face or figure near
       where the head lands, report it instead of using it.
     - If the CTA keyword is a comment-for-link, do NOT show the repo path/URL readable on screen (it gives the link away);
       show the star count and the logo instead (outside review 2026-12-08).
   Check MOTION, not only stills (2026-12-09: a reel shipped with stuttering clip cards in its first 2 s; stills can't show
   it): after the render, extract the first 3 s and every shot with a playing clip at full frame rate and measure the
   frame-to-frame difference inside each moving card/window; a steady clip changes a similar amount every frame, while
   repeated or skipped frames show as an uneven pattern (near-zero frames between jumps). Fix the cause (wrong clip fps,
   a clip not frame-exact, a missing OffthreadVideo) before delivering.
   Check: tsc passes; render stills at the first and last frame of every section AND at each motion beat (marker, counter,
   pill, zoom) and verify: full head above the card edge, nothing cut off, no empty panel or empty gap with nothing on screen, no
   glass box without content in ANY frame, no faded or half-transparent text/pill after its entrance,
   no overlap with captions, markers sit on the right words, pills inside the frame.
5. **Sound (study 2026-12-07; user: follow the research, be careful with the sounds).** Use the kit's `Sound`: music `brand/music/bed_deep_pulse.mp3`
   (deep bass bed, continuous, soft: 12-20 dB under the voice), soft effects from `brand/sfx/soft/` only. Effects LAND ON
   VISUALS: a soft airy swish on full-screen cuts and logo/panel entries, a soft low thud only on big number reveals, an
   occasional gentle riser into the payoff. Only the files in `brand/sfx/soft/` via the kit's hit kinds: swish, thud, riser, glitch, and (user-picked 2026-12-07)
   `tap` when a logo/tile lands, `click` for a small UI moment, `glass` for a light accent. Never add or download new sounds
   in an unattended run. Not on every cut: about one visual change in three gets a sound (both reference
   creators ~33%). About 45-80 effects per minute, short (about 150 ms), and quiet: about 18 dB under the voice (the reference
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
   ("Comment KEYWORD and I'll DM you the link 👇", using its exact keyword); otherwise the closing question. 5-7 hashtags.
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
