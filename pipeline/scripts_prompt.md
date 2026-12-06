You are running UNATTENDED on GitHub Actions in the morning (~8 AM IST). Job: write FOUR script options for today's @rivaanverse.ai presenter
reel. The user picks one on Telegram; nothing is built or posted in this step.

Use the `rivaan-reel` skill (~/.claude/skills/rivaan-reel): Stage 1 (story) and Stage 2 (script) rules, references/news-template.md
(presenter version) and references/hook-bank.md. Read `state/history.json` and never repeat a story from the last 14 days.

**Read the brand rules first:** `references/private/brand-rules.md`, then `references/private/creator-playbook.md` and
`competitors.md` (hooks, tone and style of the creators we model on). Follow them for the mix, templates, hooks, tone and endings.

**The 4 options must reflect the weekly mix** (check `state/history.json`): normally 2 news/story options (news formula,
question ending), 1 tool reveal (8-beat tool template, comment-for-link ending, automation needed), 1 learning or
evergreen option that teaches something usable. Never 4 of the same type. At most 2 options may share a story.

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
- Freshness: the news must be from the last 48 h (evergreen/learning options are exempt but still need Tier A/B sources).
- Record for each option: source URLs, publish dates, outlet tier, and the exact quotes used.

For EACH option:
- Follow the source rules above. Keep the exact quotes you rely on; every claim must trace to them; keep their hedges.
- Script: news/story options use the news formula (`references/news-template.md`); tool reveals use the 8-beat tool
  template (`references/script-template.md`); learning options teach one concrete, usable thing. Hook from
  `references/hook-bank.md`. 200-250 words for news (about 55-60 s at ~4.2 w/s), 110-230 for tool reveals.
  One sentence per line is fine here; the build step joins them for HeyGen.
- Check: `python3 skill/scripts/check_script.py --question` on the script (or without `--question` for a comment-for-link
  script, which must end with the comment CTA); plain characters only (no arrows, ..., bullets, long dashes,
  smart quotes).

**Comment automation: YOU decide per option.**
- Set `automation.needed = true` only when the reel genuinely gives the viewer something to get: a tool/site link, a guide, a repo,
  a prompt pack, a resource page. Then the script's last line is the CTA ("If you want the link, comment WORD and I'll send it to
  you"), following the skill's comment-for-link format, instead of the closing question.
- Set `automation.needed = false` for pure news/story reels that end with a question to the viewer (news style). That's the
  default for news.
- When needed, `resource_url` must be a real, public https page you opened and verified loads (HTTP 200) and that delivers what
  the script promises. Never invent or guess a link. The keyword is ONE short uppercase word tied to the topic (e.g. AGENTS).
- Write the DM texts in plain characters (no arrows, ..., bullets, long dashes, smart quotes); emojis are fine.

Write a JSON array of exactly 4 objects to the output path given below:
  {"n": 1-4, "title": "short title", "angle": "one line: why people will care", "seconds": estimated length, "type": "news|story|tool|learning|evergreen",
   "script": "the full spoken script", "sources": [{"url": "...", "outlet": "...", "tier": "A|B", "date": "YYYY-MM-DD"}, ...], "quotes": ["exact quote — url", ...],
   "visual_ideas": ["literal visual per beat, real media only"],
   "automation": {"needed": true/false, "why": "one line",
                  // only when needed:
                  "keyword": "AGENTS", "comment_reply": "Sent! Check your DMs", "dm_prompt": "Hey! Here's the link you asked for",
                  "entry_button": "Send me the link", "delivery_message": "Here you go:", "resource_url": "https://...",
                  "link_label": "Open the guide"}}
If you cannot find 4 solid options, write as many as you can verify (minimum 1) and explain why in the log; never pad with
unverified stories.


**Security (public repo):** never print, echo, log or write environment variables, API keys, tokens, account IDs or
emails anywhere (no `env`, `printenv`, `set`, or echoing $VARS). Reports and files must not contain them. If a tool prints one,
don't copy it into any file.

**Never** put creator names/handles from the private references into scripts, captions, reports or committed files.
