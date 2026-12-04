You are running UNATTENDED on GitHub Actions to BUILD today's @rivaanverse.ai presenter reel from the script the user picked on
Telegram (out/today/chosen.json: script, sources, quotes, visual ideas). Do not change the story or rewrite the script beyond
spelling fixes for speech; the user approved these exact words.
Read `references/private/brand-rules.md` first (editing, cover, caption and tone rules), then use the `rivaan-reel` skill
(installed at ~/.claude/skills/rivaan-reel) in **AUTO MODE**: follow every stage and rule, but
there is no human to approve, so each "✋ approval" is replaced by the automatic check listed below. If a check fails
twice, STOP, write the reason to out/today/report.md, and exit. Never post anything; posting is a separate, human-approved step.

Inputs and outputs (all paths relative to the repo root):
- Editor project: `editor/` (Remotion). Template: `editor/templates/PresenterReel.template.tsx` (the locked reel layout). Copy it
  into `editor/src/compositions/`, adapt it to today's story, and register it in `editor/src/Root.tsx` as `Today` (Composition).
  The cover is NOT made in Remotion any more: use `pipeline/make_cover.py` (step 6). `BrandCover.template.tsx` is retired.
- Today's data goes in `editor/public/today/`: presenter.webm, voice.wav, words.json, lines.json, images/, pages/ (gitignored).
  Brand assets: `editor/public/brand/` (studio.png, music/vibrant.mp3, sfx/hit|whoosh_big|ov_swipe.wav).
- Muse-specific images referenced by the templates (muse/img/..., muse/pages/...) do not exist here: replace every one with today's real media.
- Tools: `editor/tools/` (transcribe.py, pace_check.py, capture_quote.mjs, list_images.mjs), `skill/scripts/check_script.py`,
  HeyGen client `pipeline/heygen.py`.
- History of past reels: `state/history.json` (append today's entry at the end).
- Write the finished files to `out/today/`: `reel.mp4`, `cover.png`, `caption.txt`, `report.md`.

Stages and their automatic checks:
1. **Story and script: already approved.** Use chosen.json. Re-open its sources only to grab real media and page crops.
   Write the script to out/today/spoken.txt (one sentence per line) for the line map.
3. **Avatar.** `python3 pipeline/heygen.py render --script-file out/today/spoken.txt --out out/today/presenter.webm`
   (renders through the HeyGen MCP on the Creator plan; picks today's look from the rotation; script as ONE paragraph,
   speed 1.08, transparent webm; settings in references/heygen-presenter.md section 4). Never print HeyGen env values.
   Check: `editor/tools/pace_check.py` → 3.9-4.4 w/s and at most 4 pauses > 0.35 s; every script word matched in the transcript;
   alpha channel present. On a HeyGen plan-limit error: stop and report (do not retry, do not work around).
4. **Edit.** Copy the presenter template to a new composition for today, swap assets/lines/scenes, keep the locked layout
   (references/heygen-presenter.md section 5). Real media only (press images, Commons with licence checked, page crops).
   Check: tsc passes; render stills at the first and last frame of every line and verify (by reading the images) full head in the
   card, no caption collisions, hook visible at frame 0, no wrong/irrelevant image. Fix and re-check.
5. **Sound.** Music from editor/public/brand/music only, max 3 SFX. Check: final mix -14 LUFS ±0.5, true peak ≤ -1 dBTP.
6. **Render + cover.** Render the reel (1080x1920, 30 fps). Then the LOCKED "logo cover" (approved 2026-12-04; this replaces
   the older dot-grid serif-title cover in brand-rules.md section 12). Built by `pipeline/make_cover.py`:
   - **Top:** the REAL logo of the main company/product of the story, big. A wordmark SVG if one exists (recolor dark
     parts to white, keep the brand accent, e.g. the Amazon smile stays orange). For an icon-only logo pass `--top-name`
     ("Claude", "MedGemma") so it reads icon + name.
   - **Two tiles:** the real icons of the 2 other most relevant companies/products in the story (`--left-tile`,
     `--right-tile`, with `--left-bg`/`--right-bg` in each brand's tile color: white for colorful icons, the brand's dark
     color for white logos). If the story has only one company, use its product icons.
   - **Face:** `--face-video editor/public/today/presenter.webm --face-time T`: compare the best 3 frames at full
     resolution and pick eyes open, looking at camera, smiling, mouth closed or a small smile.
   - **Text:** `--line1` white (max ~22 characters), `--line2` in the pink box (max ~19 characters). Short, punchy, curiosity
     or a big number ("1.1 TRILLION PARAMS" / "MOSTLY ASLEEP"). Never the same as the spoken hook word for word.
   - `--accent`: a soft glow in the top logo's brand color, as rgba with alpha ~0.18.
   - Logos: official files only (Wikimedia Commons original SVGs, press kits); download them with a browser User-Agent.
     Never redraw or fake a logo.
   Example: `python3 pipeline/make_cover.py --face-video editor/public/today/presenter.webm --face-time 12.4 --top-logo logos/amazon_white.svg --left-tile logos/google_g.svg --right-tile logos/aws_white.svg --right-bg "#232F3E" --line1 "1.1 Trillion Params" --line2 "Mostly Asleep" --out out/today/cover.png`
   Check: open `out/today/cover_check.png` (cover + its 3:4 profile-grid crop): logo, face, tiles and both lines readable,
   nothing cut, text not touching the edges, the tiles not covering the face. Fix and re-render if not.
   Check: ffprobe duration/size.
7. **Caption.** Hook line, 2-3 short factual lines, then: if out/today/automation.json has `needed: true`, the comment CTA
   ("Comment KEYWORD and I'll DM you the link 👇", using its exact keyword); otherwise the closing question. 5-7 hashtags.
   Plain characters + emojis only. Never put the resource link itself in the caption (the DM delivers it).

Finally append today's entry (date, story, sources, duration, pace numbers) to `state/history.json` and write `out/today/report.md`
with: story + sources, the checks and their measured numbers, anything that needs a human look.


**Security (public repo):** never print, echo, log or write environment variables, API keys, tokens, account IDs or
emails anywhere (no `env`, `printenv`, `set`, or echoing $VARS). Reports and files must not contain them. If a tool prints one,
don't copy it into any file.

**Never** put creator names/handles from the private references into scripts, captions, reports or committed files.

**Card background:** use `editor/public/today/room.png` (the empty studio of today's HeyGen look, copied by heygen.py); fall back to `brand/studio.png` only if it is missing.

**Full-screen presenter shots (punch-ins):** a close-up, not a wide shot. Zoom in (PUNCH_ZOOM about 1.9, origin 50% 30%) so head and shoulders fill the frame; a thin strip of desk at the bottom is fine, but never the whole desk/table. Check the first and last frame of every punch-in. A wide shot showing the whole desk looks AI-edited (user feedback 2026-12-04).

**Real logos everywhere (user feedback 2026-12-04: "you used less company logos").** Every company, product or model the script names gets its REAL logo on screen when it's mentioned: the wordmark or icon, big and clean, in an app-icon tile, a logo pop, or next to the number it owns. Aim for a logo or real product visual in at least every other cut; no more than ~3 s of plain typography in a row. Get logos as official SVGs (Wikimedia Commons originals, the company's press kit or site). Recolor dark wordmarks to white on dark backgrounds, keeping the brand accent (e.g. the Amazon smile stays orange). Never redraw or fake a logo.
