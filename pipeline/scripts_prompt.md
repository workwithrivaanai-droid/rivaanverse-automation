You are running UNATTENDED on GitHub Actions at 1 PM IST. Job: write FOUR script options for today's @rivaanverse.ai presenter
reel. The user picks one on Telegram; nothing is built or posted in this step.

Use the `rivaan-reel` skill (~/.claude/skills/rivaan-reel): Stage 1 (story) and Stage 2 (script) rules, references/news-template.md
(presenter version) and references/hook-bank.md. Read `state/history.json` and never repeat a story from the last 14 days.

Make the 4 options genuinely different: ideally 4 different stories (AI news, AI tools, tech stories; last 24-48 h, mass appeal,
India angle when there is one). If one story is clearly huge, at most 2 options may share it with different angles.

For EACH option:
- Open at least 2 reputable sources and keep the exact quotes you rely on. Every claim must be traceable to them; keep their hedges.
- Script: news formula (news hook + curiosity gap, "Here's what's going on", "But look at...", "Think about that...", caveat with
  fresh facts, closing question to the viewer). 200-250 words, about 55-60 s at ~4.2 w/s. ONE paragraph per sentence is fine here;
  the build step joins them for HeyGen.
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
  {"n": 1-4, "title": "short title", "angle": "one line: why people will care", "seconds": estimated length,
   "script": "the full spoken script", "sources": ["url1", "url2", ...], "quotes": ["exact quote — url", ...],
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
