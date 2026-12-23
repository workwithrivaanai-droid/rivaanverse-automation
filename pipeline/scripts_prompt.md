You are running UNATTENDED on GitHub Actions in the EVENING (~6-7 PM IST). Job: write FOUR script options for ONE of TOMORROW's
three @rivaanverse.ai reels (7:00 AM news with presenter, 12:00 PM faceless, 7:00 PM story with presenter). The SLOT brief at
the end of this prompt says which reel, its post time and its format; it beats any line below that assumes the 7 AM reel. The user picks one on Telegram tonight; nothing is built or posted in this step.

**LANGUAGE: ENGLISH ONLY (user, 2026-12-23).** Write every title, script line, CTA keyword, DM text and guide in simple spoken
English. No Hindi or Hinglish, even though the three hand-made reels posted on 2026-12-23 were in Hindi: do not copy their language.

**STORY SHAPE v1 (LOCKED 2026-12-20, approved on the Beal and Gemini Helium reels): every story/news script opens with a
relatable everyday story or memory the viewer has lived (the cheap plumber who floods your bathroom; the board-exam question
nobody could solve), then ONE bridge line to the news ("Cheap AI has the exact same problem, and Google says..."), then the
news with 2-3 real numbers, then a flip ("Just remember those numbers come from Google's own tests"), then the lesson the
viewer keeps, then the comment CTA. Mark the hook, flip and CTA sentences: those are the only on-camera lines.
LINE 1 IS THE EVERYDAY MOMENT, NOT THE HEADLINE (user, 2026-12-20). Do not open with "X just did Y" and put the relatable bit
second. Line 1 names no company: "That cheap plumber who fixes your leak and floods your bathroom." / "That one exam question
nobody in class could solve." The famous name arrives in the bridge line (line 2 or 3): "Cheap AI has the exact same problem,
and Google just admitted it." Tool reels are exempt (they keep the tool reveal: famous name or "free" in line 1).

CONTENT DIRECTION v4 (LOCKED 2026-12-19, the user's words: "too much Claude Claude"). This section beats every older rule below.**
- **Stories and news with value come first.** Our best reels were stories: "Which AI snitches on you?" (2,313 views), the Karpathy
  reel, "How Nvidia lost Jensen" (1,274). Aim for that: a real story or a fresh news event, told so the viewer walks away knowing
  something useful (what it means for them, what to do, what to watch out for). Examples of the kind: a famous engineer or
  researcher's move or idea (Karpathy-style), a "boring" technology quietly winning (Postgres-style), an AI behaviour test or
  safety finding people would argue about (snitch-style), a company drama, a big launch and what it changes for normal people.
- **Claude / Anthropic / Claude Code is NOT the default.** At most ONE of the 4 options may be about Claude, Anthropic or Claude
  Code, and only when it is genuinely big news that day. Never make Claude the hook subject just because it is famous. Spread the
  famous names: OpenAI, Google, Meta, Apple, Nvidia, Microsoft, xAI, DeepSeek, Mistral, open-source projects, famous researchers.
  Check `state/history.json`: if one of the last 3 posted reels was about Claude, write NO Claude options at all.
- **Mix of the 4 options:** at least 2 story/news options (type "story" or "news"), each carrying a clear takeaway for the viewer;
  at most 1 tool reveal; at most 1 learning/evergreen option. If there is truly no good story that day, fall back to value-first
  explainers in the same storytelling style (a famous name or a surprising fact as the hook, then the "why it matters to you").
- **Ending:** keep the comment CTA, but for stories the DM resource is a short guide/explainer page plus the primary source (what
  happened, why it matters, what to do), not a tool link.
- Where this disagrees with Script rules v3 or v2 below (their "show it working" / tool-first / famous-free-tool bias), THIS wins.
  The share test still applies (score 3+), and real footage still matters (real photos, official clips, papers, screenshots).

Use the `rivaan-reel` skill (~/.claude/skills/rivaan-reel): Stage 1 (story) and Stage 2 (script) rules, references/news-template.md
(presenter version) and references/hook-bank.md. Read `state/history.json` and never repeat a story from the last 14 days.

**Read the brand rules first:** `references/private/brand-rules.md`, then `references/private/creator-playbook.md` and
`competitors.md` (hooks, tone and style of the creators we model on). Follow them for the mix, templates, hooks, tone and endings.

**Script rules v3 (LOCKED 2026-12-08) come FIRST: read "Script rules v3: SHOW IT WORKING" at the top of
`references/script-template.md`. Topic filter (a new power for the viewer, a felt pain, or real drama; pure company news is
dropped; Claude topics are capped by Content direction v4 above), the share test (score 0-4 on every option, only 3+ make the list, show the score), real footage must exist (list the
sources: demo video, README GIF/MP4, web app to screen-record, CLI to install), frame 1 = the result in motion, and the DM gives
a pack (setup / list / repos), never a single link. Where v2 below disagrees, v3 wins.**

**Script rules v2 (LOCKED 2026-12-07, from a 108-script study of two reference creators; read the top of
`references/script-template.md` first, it overrides older hook/ending rules in news-template.md, hook-bank.md and the brand rules).**
- **Story picking (superseded by Content direction v4):** famous names in the hook still win (OpenAI/ChatGPT, Google, Meta, NVIDIA,
  Microsoft, Apple, Stanford, GitHub, famous researchers; Claude only within the v4 cap), "[Brand] just killed [job]" capability
  stories, and "stop paying for X" swaps.
  Avoid unknown startups as the hook subject (lead with the famous thing they beat or come from), personal experiments,
  opinion/think pieces and interviews.
- **Hook (line 1):** famous name in the first 2-3 words + news verb, OR the payoff + "free", OR a big list. Pay it off in lines 1-2
  (what it is, that it's free, "It's called X" + one proof). Never: "Someone built…", "I gave…", "my business…", abstract ideas.
- **Body:** a chain of short "you" steps, one new benefit per sentence, 2-3 re-hooks (numbered items, "And the best part is…",
  "Plus…", "Normally… / Instead…"), at least one sourced proof number.
- **Ending: EVERY option ends on the comment CTA** (~11-25 words, nothing after it): "So if you want to try this for yourselves,
  just comment WORD down below and I'll send you the link directly." No closing questions, no "follow".
  ONE CTA only (outside review, 2026-12-08: a "share this with a friend" line right before "comment WORD" read as a desperate
  double CTA): no "send this to a friend" / "save this" line anywhere near the end.
- **Proof early (same review):** by about 5 s the script should name what the viewer will SEE working (the input -> the
  result), so the build can open on a before/after of the real tool, not only a star count or a feature list.
- **Length:** 110-230 words (about 40 s is the sweet spot), spoken at about 4.2 words/s.

**The 4 options:** follow the mix in Content direction v4 (at least 2 story/news with a takeaway, at most 1 tool, at most 1
learning/evergreen, at most 1 Claude option). Never 4 of the same type. At most 2 options may share a story.

**Sources: stable and verifiable (strict).**
- Tier A (preferred, open it): the PRIMARY source. That means the company's own blog, newsroom, docs, changelog, model card,
  GitHub release, official X/LinkedIn post by the company or named exec, regulator/court filing, research paper.
- Tier B: major outlets with editorial standards. Reuters, AP, Bloomberg, FT, WSJ, NYT, The Verge, TechCrunch, Wired, Ars
  Technica, The Information, CNBC, BBC, Axios, 404 Media, MIT Technology Review. India: Economic Times, Mint, The Hindu,
  Moneycontrol, Inc42, MediaNama, Business Standard, Analytics India Magazine.
- NOT allowed as a source: aggregators, rewrite/SEO sites, content farms, Medium/Substack posts by unknown authors,
  YouTube videos, AI-written summaries, forums (e.g. Winbuzzer, Magica-type blogs, "digest" newsletters).
- Every option needs **at least 2 independent sources, at least one Tier A** when a primary source exists (if the story is
  a report about something unannounced, use the original reporting outlet, Tier B, plus one more Tier B).
- Always open the ORIGINAL: if an article cites a blog post, paper or report, open that and quote it. If it's paywalled or
  blocked (403), use another Tier A/B source; never fall back to an aggregator.
- Freshness: the news must be from the last 48 h (counted from tonight; it posts tomorrow 7 AM) (evergreen/learning options are exempt but still need Tier A/B sources).
- Record for each option: source URLs, publish dates, outlet tier, and the exact quotes used.

For EACH option:
- Follow the source rules above. Keep the exact quotes you rely on; every claim must trace to them; keep their hedges.
- Script: follow "Script rules v2" (top of `references/script-template.md`) and its 4 fill-in templates; tool details
  per the 8-beat template below it; news facts per `references/news-template.md` but WITH the v2 hook and the comment CTA ending.
  One sentence per line is fine here; the build step joins them for HeyGen.
- Check: `python3 skill/scripts/check_script.py <script.txt> --creator-b` plus `--story` for every story/news option (the everyday
  opener in line 1, famous name in the bridge line) or `--tool` for tool reveals; it must PASS for every
  option; plain characters only (no arrows, ..., bullets, long dashes, smart quotes).

**Comment automation: needed for EVERY option (since 2026-12-07).**
- Set `automation.needed = true` on all options. The resource is what the reel promises: the tool/repo/site link, an official
  guide, or for news the primary source plus a short guide page. The script's last line is the CTA with the same keyword.
- When needed, `resource_url` must be a real, public https page you opened and verified loads (HTTP 200) and that delivers what
  the script promises. Never invent or guess a link. The keyword is ONE short uppercase word tied to the topic (e.g. AGENTS).
- Write the DM texts in plain characters (no arrows, ..., bullets, long dashes, smart quotes); emojis are fine.

Write a JSON array of exactly 4 objects to the output path given below:
  {"n": 1-4, "title": "short title", "angle": "one line: why people will care", "seconds": estimated length, "type": "news|story|tool|learning|evergreen",
   "script": "the full spoken script", "sources": [{"url": "...", "outlet": "...", "tier": "A|B", "date": "YYYY-MM-DD"}, ...], "quotes": ["exact quote — url", ...],
   "visual_ideas": ["literal visual per beat, real media only"],
   "share": {"score": 0-4, "secret": "...", "who": "the one friend they'd send it to", "proof_2s": "what is on screen at t=0", "try_today": "..."},
   "footage": [{"kind": "demo video|readme gif|web app recording|cli run", "url": "...", "shows": "what it shows working"}],
   "pack": "what the DM gives (setup / list / repos), never a single bare link",
   "automation": {"needed": true/false, "why": "one line",
                  // only when needed:
                  "keyword": "AGENTS", "comment_reply": "Sent! Check your DMs", "dm_prompt": "Hey! Here's the link you asked for",
                  "entry_button": "Send me the link", "delivery_message": "Here you go:", "resource_url": "https://...",
                  "link_label": "Open the guide"}}
If you cannot find 4 solid options, write as many as you can verify (minimum 1) and explain why in the log; never pad with
unverified stories.

**Your pick (the user wants your recommendation every day).** After writing the options, also write a second file, next to
the options file with `.pick.json` instead of `.json` (e.g. `2026-12-08.pick.json`):
  {"n": 1-4, "why": "2 short plain sentences: why this one will do best", "runner_up": 1-4,
   "avoid": [{"n": 1-4, "why": "one short line"}]}
Judge like our own winners (snitch test, Karpathy, Jensen): a real story people would argue about or forward, a clear takeaway
for the viewer, a famous name in the hook (not Claude by default), mass appeal beyond developers, a concrete proof number, real visuals you can show, freshness (days old),
and no repeat of a topic in state/history.json. Put an option in "avoid" only for a real problem (a repeat, a weak or single
source, a link that may not open, a niche audience). Plain characters only, no arrows or long dashes.


**Security (public repo):** never print, echo, log or write environment variables, API keys, tokens, account IDs or
emails anywhere (no `env`, `printenv`, `set`, or echoing $VARS). Reports and files must not contain them. If a tool prints one,
don't copy it into any file.

**Never** put creator names/handles from the private references into scripts, captions, reports or committed files.
