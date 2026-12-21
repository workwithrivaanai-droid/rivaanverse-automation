---
name: rivaan-reel
description: The one end-to-end workflow for @rivaanverse.ai Instagram reels (AI news, AI tools, tech stories): review past reels, pick a verified mass-appeal story, write the script, voice it in the user's own cloned voice (Chatterbox) for faceless reels, or, in presenter mode, render the user's HeyGen avatar with the HeyGen voice clone (transparent, in the reference bottom-card layout); build the video in Remotion with real images and footage, do real sound design (user-picked music, Openverse sounds, Earshot timing checks), render the reel and its cover, then publish with the caption and, for comment-for-link reels, the Flonix comment-to-DM automation. It stops for the user's approval after every stage. Use when the user runs /rivaan-reel, or asks for today's reel, a reel script, to edit, voice, sound-design, render, upload or post a reel for rivaanverse.ai, to attach the comment automation, or to refresh hooks, or for a HeyGen or avatar or presenter reel where the user is on screen. Replaces /rivaan-reel-script, /reel-editor, /rivaanverse-upload and /daily-content-reel.
---

# @rivaanverse.ai reels: script to post

One run takes one reel from idea to posted. It runs in **8 stages**, and **after every stage you stop, show the result, and wait for the user's clear OK** before the next stage. Never chain two stages without an OK in between. A "go ahead" covers only the next stage.

```
0 Review → 1 Story ✋ → 2 Script ✋ → 3 Voice ✋ → 4 Visuals ✋ → 5 Sound ✋ → 6 Render ✋ → 7 Publish ✋ → 8 After posting
```

## Commands

| Command | Starts at |
|---|---|
| `/rivaan-reel` or `/rivaan-reel <topic>` | Stage 0 (with a topic, Stage 1 only confirms it) |
| `/rivaan-reel script <topic>` | Stage 2 |
| `/rivaan-reel voice <reel-folder>` | Stage 3 |
| `/rivaan-reel edit <reel-folder>` | Stage 4 |
| `/rivaan-reel sound <reel-folder>` | Stage 5 |
| `/rivaan-reel render <reel-folder>` | Stage 6 |
| `/rivaan-reel upload [reel-folder]` | Stage 7 |
| `/rivaan-reel automate [reel-folder]` | Stage 8, the automation part |
| `/rivaan-reel hooks` | refresh the hook bank and competitor data (see the last section) |

When starting mid-way, first check that the earlier stages' outputs exist (see "Where everything lives") and say what is missing.

## Fixed rules (apply to every stage)

- **Account:** @rivaanverse.ai only. (not our handle) is someone else's handle; never link it.
- **Topic:** AI news, AI tools and tech stories for a general audience. There is **no** daily "AI-engineer education" series; that idea from 2026-11-22 was dropped on 2026-11-23. Learning reels and documentary/story reels (like the GTA history reel) are fine as part of the mix.
- **Voice:** for **faceless** reels, the **user's own cloned voice with Chatterbox** (`tools/vo_clone.py`). Never Kokoro, Piper or other voices; Piper's ASI/Danny voices are also non-commercial. For **presenter reels** (the user on screen as a HeyGen avatar), use the **HeyGen voice clone** inside the HeyGen render (user, 2026-11-25). See **`references/heygen-presenter.md`**.
- **Presenter mode (HeyGen):** when the user is on screen, follow **`references/heygen-presenter.md` completely**: accounts, the approved render recipe, pace targets, the reference layout, the checks, credits, looks and dead ends. Use HeyGen end to end. No local workarounds; when a plan limit blocks, tell the user.
- **Visuals (faceless reels):** **full-screen**: real media fills the frame edge to edge, zoomed onto the subject (the user rejected small boxed cards on blurred backdrops, 2026-11-24). Use **real images and real footage** wherever they exist (official trailers, product pages, real screenshots, Wikimedia Commons photos). Draw something only when no real visual exists, and label drawn reconstructions. Never invent screenshots, quotes or data.
- **Facts:** every number and claim comes from a source you opened. Keep the source's own hedges ("I think it was a bug").
- **Edit style:** LOCKED v5 (2026-12-09): `references/edit-style-v5.md` is THE style (look, motion, shot grammar, checks), from the 100-reel study of the reference creator. Kit `editor/src/kit/v5.tsx`, template `editor/templates/PresenterReelV5.template.tsx`. The glass v4 look and the older looks (v3, premium) are RETIRED: no glass panels, no white/mono logos, no small floating boxes. Real demo on light paper pushed in, real logos in real colours, a LogoHit on the first famous name, hard cuts on spoken words.
- **Cover:** every reel gets the LOCKED LOGO COVER (since 2026-12-04): a big real logo, the presenter smiling between 2 logo tiles, and 2 lines of big text with a red box (red since 2026-12-05). Built by `pipeline/make_cover.py` (SOLID side tiles with the logos in their real colours, no glow on the red box; dot grid + head glow kept).
- **Text the user posts** (captions, DM copy) uses only characters they can type: no →, …, •, —, smart quotes. Emojis are fine.
- **Rights:** use commercial-safe material. Trailer clips go in short, with commentary and no game or film audio. Sounds must be CC0 or CC BY (with credit). Never put another creator's character, face or voice in a reel; borrow the style only.
- **Laptop limits:** no GPU, and the voice takes about 19 s of CPU per 1 s of audio. Start long jobs detached with `nohup setsid … &` and keep working files in the project, never in the scratchpad (it gets wiped).

## Where everything lives

- Reel folder: `(kept outside this repo)<YYYY-MM-DD>-<slug>/` holds `spoken.txt`, `script.md`, `resource.md`.
- Video project: `(kept outside this repo)` (Remotion). Assets go in `public/<slug>/` (`vo/`, `img/`, `clips/`, `web/`, `sfx/`, `music/`). Finished files go in `exports/`.
- This skill: `scripts/check_script.py` (pacing check), `references/`.
- Presenter-mode reference: `references/heygen-presenter.md` (IDs, recipe, layout, checks, credits). Layout reference video: `(kept outside this repo)`. Composition to reuse: `src/compositions/Nov25MuseDitto.tsx`.

---

## Stage 0: Review the last reels (no approval needed)

1. Read `script/state/history.json`. For each reel from the last 14 days that has no final likes, or was posted under 48 hours ago, open `https://www.instagram.com/reel/<shortcode>/` logged out and read `og:description` ("N likes, M comments"). Store `likes`, `comments`, `checked_at`.
2. Write two lines: what worked, what flopped, and the likely reason (topic breadth, hook, freebie, timing). Leave out comments from the user's friends; they aren't organic.
3. If the last 3 reels all got under 10 likes, today must be a Tier 1 topic.

## Stage 1: Pick the story ✋

Get today's date from the environment. Check, in this order:
- Hacker News: https://news.ycombinator.com
- TechCrunch AI: https://techcrunch.com/category/artificial-intelligence/
- https://llm-stats.com/llm-updates
- The last 24 hours of captions on a peer account, a peer account, a peer account and a peer account, logged out. When 2+ of them cover the same story, it's hot.

Then use WebSearch for the specific names. Generic "AI tools this week" searches return stale roundups.

Keep a story only if it passes all five tests:
1. **Mass appeal:** a non-tech friend would stop scrolling. It touches jobs, money, a famous name, sci-fi AI, everyday use, or drama. Developer-only stories get reframed around the viewer or dropped.
2. **Fresh:** dated within 72 hours. Evergreen and story reels are exempt; say so.
3. **One line:** a non-technical viewer gets it in one sentence.
4. **Surprising:** a concrete number, a famous name, or an unexpected act.
5. **Linkable** (comment-for-link reels only): something real to send in the DM.

**Tiers:**
- **Tier 1 (most days):** AI and jobs, layoffs or salaries; free courses and certificates; famous AI people doing odd things; sci-fi demos; "we asked AI"; prompt packs.
- **Tier 2:** consumer AI tools anyone can try today.
- **Tier 3 (at most 1 in 5 reels):** developer tools. Lead with the result.

Skip funding rounds, stock moves and infra news.

**Content direction v4 (2026-12-19, overrides the mix below):** stories and news with real value first (models: "Which AI snitches on you?", the Karpathy reel, Postgres-style "boring tech quietly wins", Jensen). Not Claude-heavy: at most 1 of 4 options about Claude/Anthropic/Claude Code, none if one of the last 3 reels was Claude. Full rule: `pipeline/scripts_prompt.md` in the autopilot repo.

**Weekly mix:** 2 Tier 1 news reels, 2 tool reveals, 1 evergreen save-worthy reel (free resources, prompts, roadmaps), 2 learning reels (one AI skill or concept the viewer can use; see `references/hook-bank.md`). **Every reel ends on the comment-for-link CTA** (2026-12-07, 108-script study: Script rules v2 at the top of `references/script-template.md`). Lead with a famous name + news verb, "free", or a big list; favour free tools from famous names. Don't repeat a topic from the last 14 days, or the same hook pattern two days running.

**✋ Approval:** show 2-3 candidates. For each: one line, tier, format (news, tool, evergreen, learning or story), freebie or follow ending, main source. Wait for the user to pick.

## Stage 2: Script ✋

1. **Verify:** open each primary source. Record URL and date. Load any link you'll promise. Drop anything unconfirmed.
2. **Hooks:** FIRST read "Script rules v2" at the top of `references/script-template.md` (2026-12-07; it overrides the older hook, ending and length rules below, including the news-template question ending). Then read `references/hook-bank.md` and `references/competitors.md`, then write 3 hooks using different patterns. Pick one.
3. **Pick the template by reel type, then write `spoken.txt`:**
   - **News or story reel (default for news, drama, launches, culture moments):** follow **`references/news-template.md`** (the reference creator A formula adopted on 2026-11-25). That means news hook plus curiosity gap, "Here's what's going on", "But look at…", "Think about that…", caveat plus new facts, and a **closing question to the viewer**. About 250-280 words, ~70 s, 3.6-3.9 w/s. Check with `--long --follow` (the question replaces the CTA; a comment link is optional). **Its editing and sound rules (cut every ~1.2 s, literal full-screen visuals, synced highlight sweeps on real pages, tiny boxed captions, music bed with only 1-3 SFX, -14 LUFS) override the older style notes for these reels.**
   - **Tool reveal (a product people can try):** use `references/script-template.md` (creator B), below.
   Read the chosen template first, every time. That's the reference creator B formula the user adopted on 2026-11-23: explain in detail, but fast, with steady energy. Write one sentence per line; line 1 is the hook.
   - **The 8 beats, in order:**
     1. Hook ("This [thing] [does X] [to your Y]")
     2. "It's called [Name]…"
     3. Credibility / free
     4. "Here's how it works."
     5. Mechanism step by step (First / Then / Next, 3-4 concrete items each)
     6. "Here's the best part."
     7. "Super simple" micro-steps
     8. Result promise, then the friction remover, then "If you want the link, comment WORD and I'll send it to you."
   - **Length and pace:** 110-230 words, spoken at about 4 words per second (30-55 s).
   - **Wording:** second person, signposts, concrete lists. Hype from pace, not adjectives.
   - **Banned:** game-changer, revolutionary, mind-blowing, unlock, leverage, delve, "in the world of", "let's dive in", insane, crazy.
   - **Numbers:** spoken round, shown exact on screen. **Never copy another creator's lines.**
   - **For news with no how-to:** beat 7 becomes "Here's what this means for you" with 2 consequences.
   - **Documentary or story reels** (like GTA), only when the user asks: 180-300 words, check with `--long`.
4. **Pacing check:**
   ```bash
   python3 (kept outside this repo) <reel>/spoken.txt --creator-b   # or --long / --follow
   ```
   Use **`--creator-b`** (the default for template scripts), `--long` for 60-90 s story scripts, and `--follow` for follow-ending reels. Rewrite until it prints PASS.
5. **Comment reels only:** the resource link must be a real, public https page you opened and verified, delivering what the script promises. Never invent a link.
   - **Keyword:** one short capital word that won't appear inside normal comments. Flowly matches substrings, so TUBE fires on "YouTube".
6. **Write `script.md`:** the format, tier, length and word count; post time; the last-reels lines; hook plus alternates; on-screen hook (4-8 words); cover text (3-6 words); a table of time, say, on screen; caption (plain characters, one " | " search-keyword line, at most 5 hashtags: Instagram cap since 2025-12-18); for comment reels the automation copy (keyword, public reply, opening DM, button, delivery message, link); sources.
7. Append to `script/state/history.json`: date, slug, format, tier, hook pattern, keyword or null, cta (`follow` or `comment`), source, resource URL, `post_at`, `automation` (`pending` or `none`).

**✋ Approval:** show the script in chat and open it in VS Code (`code <reel>/script.md`). **Never start the voice before the user OKs the script**, because a script change after that wastes a 20-30 minute CPU run. Apply edits and re-run the pacing check until they approve.

## Stage 3: Voice ✋

**Presenter reel?** Skip Chatterbox. The voice comes from the HeyGen avatar render (`references/heygen-presenter.md` section 4):
- send the script as ONE paragraph
- speed 1.08
- transparent webm
- then measure with `tools/pace_check.py` (target about 4.0-4.2 w/s, at most 2-4 short pauses)

The approval is the avatar video plus its pace numbers.

Faceless reel: the user's own clone, Chatterbox, in `(kept outside this repo)`:

1. Write `work/<slug>/tts.txt` from `spoken.txt`. Spell things for speech: "G T A six", "nineteen ninety-five", "A I", "D M A", "three D".
2. **Choose how to generate:**
   - **Up to about 35 s:** run `.cb-venv/bin/python tools/vo_clone.py work/<slug>/tts.txt public/<slug>/vo/narration_raw.wav`. That's line by line, with defaults EXAG 0.7, CFG 0.25, TEMPO 1.3 (about 4 w/s, matching the template; was 1.15 until 2026-11-23), GAP 0.12.
   - **1-2 minute scripts:** first try **one-go generation** of the whole text, with `max_new_tokens` raised to about seconds×1.15×25 plus margin (keep it under 4096; the installed default is 1000, about 40 s). Line-by-line resets cause a repeating intonation pattern the user dislikes. Re-transcribe to check for skipped or repeated words, speeding up, drift, or an early end. If it degrades, use **paragraph chunks** (3-5 chunks of about 20 s, split at story breaks).
   - The reference voice is `models/voice_ref/roop_ref.wav`. If the user records a cleaner, more energetic reference, use that instead.
   - Run it detached; it takes about 19 s of CPU per 1 s of audio. Tell the user the estimate.
3. **Voice chain** (mic-style EQ, de-ess, compression, about -11.5 LUFS, peaks -1 dB):
   ```bash
   tools/voice_chain.sh public/<slug>/vo/narration_raw.wav public/<slug>/vo/narration.wav
   ```
4. **Word timings for captions:**
   ```bash
   .venv/bin/python tools/transcribe.py public/<slug>/vo/narration.wav -o public/<slug>/vo/asr.json --prompt "<names and jargon>"
   python3 work/rebound/align.py public/<slug>/vo/asr.json <reel>/spoken.txt public/<slug>/vo/words.json
   ```
   Check the unmatched spans; only spelling differences ("30" vs "thirty") are fine. Missing words mean the voice skipped something, so regenerate those lines.

**✋ Approval:** play it with `paplay public/<slug>/vo/narration.wav`. Report its length and loudness. The user listens and says OK, or asks for changes: more or less hype (EXAG), pace (TEMPO), or a re-take of specific lines.

## Stage 4: Visuals ✋

0. **Presenter reel:** build the reference layout from `references/heygen-presenter.md` section 5 by reusing `Nov25MuseDitto.tsx`:
   - dark dot grid, rounded studio card at 73% height with 6% margins
   - the transparent presenter in front, head over the card edge
   - graphics that evolve and pass behind the card
   - one-word captions, sans + italic serif titles, close-up punch-ins

   Run the **side-by-side check against the reference frames** (section 6) before asking for approval.
1. **Pick the style for the topic (faceless reels):**
   - **Game Doc:** games and tech history. Real game footage and key art, a low-poly three.js city, screenshot insets, year chips. Kit: `src/gtadoc/`. Example: `Nov23GtaDoc.tsx`.
   - **Case File:** corporate or people drama. Dark evidence board, real page crops, pinned photos, stamps. Kit: `src/casefile/kit.tsx`. Example: `Nov16Jensen.tsx`.
   - **Lab Notebook:** AI explainers and news. Light paper look, taped real page crops, hand-drawn marks. Kit: `src/notebook/kit.tsx`. Example: `Nov15Snitch.tsx`.
   - **New reference from the user** (a reel dropped in `raw/` or Downloads): move it to `references/`, make a contact sheet, measure cuts (`npx hyperframes measure cuts`), describe the style, then **render 3 mockup stills on our own content** and stop for approval before building anything else.
2. **Gather real assets** into `public/<slug>/`:
   - **Product or news pages:** use `node tools/capture_quote.mjs public/<slug>/web 'name|url|exact snippet'` for phone-readable crops of the exact quote, with highlight coordinates. Use `tools/capture_site.mjs` for whole pages.
   - **Official videos and trailers:** `.cb-venv/bin/yt-dlp -f "bv*[height<=1080][ext=mp4]" -o "public/<slug>/clips/%(id)s.%(ext)s" <id>`, taken from the **official channel** only, after the user OKs the download. Don't bypass age gates or logins.
   - **Before picking clip times,** extract frames at exact seconds (`ffmpeg -ss T -frames:v 1`), not from tiled contact sheets. Remember that `OffthreadVideo startFrom` counts from where its `Sequence` starts.
   - **Photos:** Wikimedia Commons, with the licence checked through the API. Credit them on screen. Wikipedia fair-use screenshots are OK for game and product history.
3. **Storyboard:** write `work/<slug>_storyboard.md`, one row per beat: time from `words.json`, the words, the visual, and the asset source.
4. **Cover: ALWAYS the LOCKED brand cover, for EVERY reel** (user, 2026-11-25: "make the cover image like this every time"). Spec: `references/heygen-presenter.md` section 12:
   - dot-grid black, @RIVAANVERSE.AI
   - a bold sans line + a RED Instrument Serif italic line (premium v3, 2026-12-05; see references/edit-style-v3.md)
   - ONE glowing subject visual in the centre
   - the bottom presenter card (6% margins, rounded top, dark studio) with the user's cut-out: eyes open, looking at camera, smiling

   Reuse `MuseCover2Card` in `src/compositions/Nov25MuseCovers.tsx`. Show 4 options, then lock one. If there's no HeyGen render for a reel, ask which frame of the user to use; don't silently drop the card. (Older note, superseded: faceless reels used a Still called `<Date>Cover.tsx` with the cover text and the **real key art or characters** of the subject (e.g. Lucia and Jason for GTA VI). Keep key content inside y 240-1680 and check that the titles don't wrap or overlap.

**✋ Approval:** show the storyboard plus 3-4 still frames (rendered with `npx remotion still … --frame=N --gl=angle --scale=0.5`) and the cover. For a new style, the mockups are this approval.

## Stage 5: Sound design ✋

Claude can't hear, so it must not fake sounds. Use real sounds and measure.

1. **Music:** ask the user to pick the track, or offer 2-3 options from Openverse (`references/sound-design.md`). Get its beats (Earshot or librosa beat tracking) and line scene cuts up with beats where possible.
2. **SFX from real recordings:**
   - **Openverse** API with `license_type=commercial`. Prefer CC0; CC BY needs a credit in the caption or description.
   - **Earshot** (`.earshot-venv`), which renders real-recording-based designs from words (whoosh, impact, riser, click, typing).
   - Save them to `public/<slug>/sfx/` and log each one's source and licence in `work/<slug>_sound.md`.
3. **Place each sound on the exact frame** of its visual event (scene cut, stamp, counter landing, crash). Keep sounds under the voice: duck the music by about 8-10 dB while the voice plays. Don't pile sounds on top of each other.
4. **Check by measurement:** render an audio-only or low-res preview. Use Earshot (`timeline`, `compare`, `realness`) and ebur128 to confirm hits land within about 1 frame of their visual event, the voice stays on top, and nothing clips. Report what was measured and what still needs ears.

**✋ Approval:** play a 15-20 s preview (or the full audio) and list the music and every SFX with source and licence. The user listens and OKs.

## Stage 6: Render and verify ✋

1. **Draft:** `npx remotion render src/index.ts <Comp> out/<slug>/draft.mp4 --crf 23 --concurrency=4 --gl=angle`. Extract the **first and last frame of every scene** (the last one has the biggest zoom) and look at every one. **Overflow check** (user, 2026-11-24): no face or head cut by the frame edge, no image, meme or page crop losing its key part off the side, no title wider than x 40-1040, highlights still on screen at max zoom. Fix things like wrong clip moments, cameras inside buildings, wrapped titles, empty insets.
2. **Final:**
   ```bash
   npx remotion render src/index.ts <Comp> exports/<Date>-<slug>.mp4 --codec h264 --crf 17 --concurrency=4 --gl=angle --overwrite
   ```
   Then render the cover: `npx remotion still src/index.ts <Cover> exports/<Date>-<slug>-cover.png --gl=angle`.
3. **Verify:**
   - `ffprobe`: 1080×1920, 30 fps, duration
   - ebur128: about -11 to -14 LUFS, peaks at most -1
   - a frame from every scene
   - the cover
   - caption sync: re-transcribe the export and compare word times

**Presenter reels:** also run every check in `references/heygen-presenter.md` section 6:
- the first and last frame of every line
- full head in the card
- close-up framing
- caption collisions
- a hook on screen from frame 0
- -14 LUFS

Save each version in its own folder; never overwrite an approved one.

**✋ Approval:** give both paths, open the video and cover for the user, and say what was verified and what needs their ears.

## Stage 7: Publish

In this repo, publishing and the comment-to-DM automation are done by the GitHub workflows, never by the agent:
`3-publish.yml` posts the approved reel at 7:00 AM IST (since 2026-12-19; scripts go to Telegram ~6 PM the evening before) and, if the chosen script needs it, switches on the comment
automation through Flonix. The agent only writes the reel, cover, caption and `automation.json`.

## Stage 8: After posting

Results feed the next run's story choice through `state/history.json`. Judge reels by reach, shares and saves.

## `/rivaan-reel hooks`: refresh the hook bank (every 2 weeks)

For each account in `references/competitors.md`:
1. Open the profile logged out and collect about 10-12 recent post links.
2. Read `og:description` for likes, comments, date and caption opening.
3. Decode the posting time from the shortcode: the first 11 characters as base64url give the media ID, and `(id >> 23) + 1314220021300` is milliseconds since the epoch.

Note each account's top 3 posts and why they worked. Update `references/competitors.md` and `references/hook-bank.md`. Don't bypass login walls; label inferences.

## Presenter mode: HeyGen avatar

The user on screen as their HeyGen avatar, in the reference layout. Everything is in **`references/heygen-presenter.md`**:
the render recipe and pace targets, the layout spec and composition, the checks, looks and dead ends. Account, look and
voice IDs come from the repo variables `HEYGEN_LOOK_ID`, `HEYGEN_MOTION_LOOK_ID` and `HEYGEN_VOICE_ID`, never from files.

**STORY EDIT v6 (LOCKED 2026-12-20):** story/news reels use editor/src/kit/story.tsx + editor/templates/StoryReel.template.tsx: relatable story opener, real page crops with highlight sweeps on every claim, MINIMAL sound effects, 5-6 soft ones per reel on key moments only (user, 2026-12-22; editor/tools/sfx_mix.py, gate editor/tools/sfx_sync_check.py), the user on camera only for hook/flip/CTA (~4 credits), headlines never over the face. Full rules in pipeline/build_prompt.md.
