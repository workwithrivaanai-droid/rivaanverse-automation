# Script rules v3: SHOW IT WORKING (LOCKED 2026-12-08, overrides v2 below where they differ)

Why: our v2 reels copied the reference creators' hook SHAPE ("famous name + news verb") and stalled at ~190-245 views with
0 shares (Claude on Apple Watch 188 views, 0 shares, 0 saves). Their live winners on 2026-12-08 work for a different reason:
- "Claude Code can now build AAA-style games if you give it these 10 GitHub repos": 224K views, 4,762 shares. Frame 1 = real game footage.
- "China just released an AI model that turns any image into an editable vector, completely free": 188K, 2,730 shares. Frame 1 = the fish turning into a vector.
- "Claude + ChatGPT, one memory": 155K, 1,618 shares. "Never hitting your Claude limit is too easy": 58K (frame 1 = the limit warning everyone has seen).
- Their plain company-news reels get 10-18K. The user (2026-12-08): "you need to show the real, like the setup, terminals, actual videos".

## 1. Topic filter (drop the option if it fails)
- A NEW POWER for the viewer with a tool they already use or can get free today ("[Claude/ChatGPT/your laptop] can now [outcome] if
  you [simple condition]"), OR a pain they feel every day ("never hit your Claude limit"), OR real drama (a CEO out, a scandal).
- Pure company/product news with nothing the viewer can do tonight is DROPPED (Claude on Apple Watch, model parameter counts).
- REAL FOOTAGE MUST EXIST: an official demo video, a README GIF/MP4, a web app we can screen-record, or a CLI we can install and
  run. No real footage = no reel. List the footage sources with every option.

## 2. The share test (score every option 0-4, pick only 3+)
1. Secret: would the viewer feel they found it before their friends (niche, new, hidden trick)?
2. Who: can they name ONE friend to send it to? Say it in the script ("send this to your designer friend").
3. Proof in 2 s: is the crazy part visible on screen in the first 2 seconds (the RESULT, not a logo)?
4. Try it today: free, one step, works on what they already have?

## 3. Hook = power + condition, paid off on screen
- Line 1: "[Tool they know] can now [concrete outcome] if you [condition]" / "[outcome], and it's completely free" / a felt pain.
  Borrow credibility from something famous ("the same physics engine used in Horizon Forbidden West").
- FRAME 1 shows the result in motion (footage, before/after, the terminal output, the relatable screenshot) with the presenter's
  face on screen. Never a logo-only or black opening.

## 4. The DM gives a PACK, never a single link
- "Comment WORD and I'll send you the full setup / these 10 repos / my prompts / the 5 best models." A list or setup is worth
  saving and forwarding; an App Store link is not.

# Script rules v2: the 108-script study (LOCKED 2026-12-07, overrides the beats below where they differ)

From a full read of 108 reels by two reference AI-tools creators (54 each, median 22K and 122K views), with views, hooks,
re-hooks, endings, pace, edit and sound measured. The user approved: "update the pipeline accordingly".

## The anatomy (about 40 s, about 170 words, about 4.2 words/s, zero pauses)
| Time | Job | Rule |
|---|---|---|
| 0-3 s | **Hook** | A famous name in the first 2-3 words + a news verb ("Google just launched…", "[Brand] just killed [job]"), OR the payoff + "free" ("…and it's completely free"), OR a big list ("These are the 25 best…"). |
| 3-7 s | **Close the hook at once** | Line 2 names the tool + one proof: "It's called X, built by Google Research, already 25,000 stars on GitHub." Never hold the answer back. |
| 7-30 s | **Delivery** | A chain of short "you" steps (You just… Then… And…). Every sentence adds ONE new benefit. No backstory, no history. |
| every 12-18 s | **Re-hook** (2-3 per reel, no more) | Numbered items at ~30-40% ("The first is… The second… And finally…"), "And the best part is…" at ~60%, "Plus…" at ~70%. |
| last 4-5 s | **CTA, ~11 words, then the reel ends** | "So if you want to try this for yourselves, just comment WORD down below and I'll send you the link directly." |

## Why: what the study showed
- The opening + topic decide views. Re-hook phrases are standard equipment (top and bottom reels both use 2-3); they don't make a hit.
- Famous name first + news verb: 1.4x (creator D) to 3.7-4x (creator C) their median. "Free" in the first 9 s: 1.7x. Big list: 1.9x.
- Openers that lost for BOTH: "Someone/somebody built…" (0.6x), personal story / "I gave AI my…" / "my business" (0.3x),
  generic "You can now…" with no brand (0.7x), abstract ideas ("We've officially entered the X economy"), interviews.
- Holding the answer to the end (countdowns, long experiments) did worse (0.9x). Pay the hook off in sentences 1-2; keep people with "what else can it do?".
- Comment CTA on every reel: creator D 54/54 reels, median 2,408 comments per reel (13x creator C, who uses it on 48/54).
- Length (r -0.04 to -0.09) and talking speed don't predict views; both sit at ~40 s and 4.2-4.3 w/s.

## Hook rules (check_script.py enforces the first four)
1. Line 1 contains a famous name (big company, big model, famous person) or the word "free" or a list number.
2. Never open with: someone/somebody built, I gave, I built, my business, we've officially, here's a thought, did you know, hey.
3. Tool reveals: line 2 names it ("It's called X" / "This is X").
4. At least one concrete proof number in the script (stars, %, users, $, x faster), sourced.
5. If the tool is unknown, lead with the famous thing it beats or comes from: "You don't need to pay for ChatGPT anymore. Instead…",
   "Google's own engineers use it every day", "the same engine used in [famous game]".
6. A tease is allowed in the hook: "…and most people have no idea how powerful this is", "…and the best part? It's completely free."

## The 10 re-hooks (use 2-3)
Numbered progress / "And the best part is…" / "Plus…" / "Normally… But with X…" / proof bomb / borrowed big name
("Google's own engineers use it") / tease / honest twist ("Now, it wasn't perfect, so…") / question ("Now what about…?") /
payoff summary before the CTA ("So instead of X, you just Y.").

## Four fill-in templates
1. **Brand news:** "[Brand] just [launched/open-sourced] [Tool], [what it does for you], and it's completely free. It's called [Tool], [proof]. You just [step]. Then [step]. And the best part is [best benefit]. Plus [extra]. So if you want to try it yourselves, just comment [WORD] down below and I'll send you the link directly."
2. **X killed Y:** "[Brand] just killed [job]. Here's how to [do the job] with it. First, [step]. Next, [step]. Then [step]. But the craziest part is [twist]. So instead of [old way], you just [new way]. So just comment [WORD] and I'll send you the full setup."
3. **Big list:** "These are the [N] best [tools] that make your [Claude] 10 times better, and they're all completely free. The first is [A], which [benefit + proof]. The second is [B]… And finally, [E]… There are [N-5] more I couldn't fit in here, so comment [WORD] and I'll send you the full list."
4. **Don't pay:** "You don't need to pay [hundreds of dollars] for [X] anymore. Instead, use [Tool], which gives you [free thing + number]. [2-3 steps]. Plus [extra]. So if you want the link, just comment [WORD] down below and I'll send it to you directly."

## Story picking (Stage 1)
Prefer, in order: a free tool/feature from a famous name (Google, Anthropic/Claude, OpenAI/ChatGPT, Meta, NVIDIA, Microsoft,
Stanford, GitHub); "[Brand] just killed [job]" capability stories; roundups of N free tools; "stop paying for X" swaps.
Avoid as the hook subject: unknown startups, personal experiments, opinion/think pieces, interviews.

---

# Script template: the reference creator B formula (adopted 2026-11-23)

The user wants every reel script written to this template: explain the thing **in detail**, but **fast**, with steady high energy. It comes from a word-level analysis of two  reels (340K followers):

| Reel | Views | Likes | Comments | Length | Words | Pace |
|---|---|---|---|---|---|---|
| "Animate" (reanimate Claude skill) | 132K | 2,414 | 1,307 | 55.8 s | 225 | 4.03 w/s |
| "Slop" (Unslop Claude skill) | 47.9K | 585 | 416 | 30.8 s | 124 | 4.02 w/s |

Transcripts are in `(kept outside this repo){animate,slop}.json`. **Copy the structure, never his sentences.**

## The 8 beats (both reels follow them in order)

| # | Beat | Length | His pattern (paraphrased) | Our template |
|---|---|---|---|---|
| 1 | **Hook: the promise** | 1 sentence, 10-16 words, about 3 s | "This [tool] [strong verb] [your annoying thing / any X] into [the outcome you want]." | "This [AI tool/model] [does X] [for/to your Y]." Start with **"This"** and the thing itself. No question, no "hey". |
| 2 | **Name it** | 1 short sentence | "It's called [Name]." + what kind of thing it is | "It's called [Name], and it's [what it is, in 4-8 words]." |
| 3 | **Credibility / free** | 1 sentence | "It's a GitHub repo and it's completely free and open source." | Real proof: free / open source / who made it / one hard number (stars, users, benchmark), only if sourced. |
| 4 | **Signpost** | 2-5 words | "Here's how it works." | "Here's how it works." / "Here's what it does." |
| 5 | **Mechanism, step by step** | 3-4 sentences, the longest part | "First, it… Then, it… Next, it…", each step with **3-4 concrete named items** ("timing, easing and pixels", "random gradients, glowing buttons, emoji labels and messy spacing") | Ordered steps with **specific nouns, not adjectives**. The viewer should be able to explain it afterwards. |
| 6 | **"Here's the best part"** | 1-2 sentences | The most impressive detail, saved for here (it checks its own work against the original) | The surprising fact that makes people share it |
| 7 | **"Super simple" how-to** | 3-5 micro-steps | "And it's super simple to install. Head to…, copy…, paste it into…, and boom, it's installed. Now, paste in…, type…, and hit enter." | Imperative micro-steps the viewer can follow (open / paste / type / hit enter). For news with no how-to, use "Here's what this means for you" + 2 consequences. |
| 8 | **Result + reassurance + CTA** | 2-3 sentences | "You'll get [outcome]… just the way you need it." / "It needs no API keys, and it's completely free and open source." / "If you want the link, comment [WORD] and I'll send it to you." | Same three moves: the outcome promise, the friction remover (free, no sign-up, no code, works on your phone), then **"If you want the link, comment WORD and I'll send it to you."** |

## Word choice

- **Second person throughout:** "you", "your". The viewer is the one using it.
- **Signposts carry the energy:** "Here's how it works." "Here's the best part." "And it's super simple." "And boom." Short, punchy, and spoken faster than the rest.
- **Hype comes from pace and concrete lists, not adjectives.** He never says insane, crazy, mind-blowing or game-changing. Our banned list still applies.
- **Lists of 3-4 specific items** in nearly every content sentence. Tech names are said slower so they land (CSS, GSAP, Framer Motion, three.js at 2.6 w/s).
- **Plain words:** "works out exactly how", "the whole thing", "super simple", "way better".
- **The keyword is the tool's own name or the topic word** (Animate, Slop), said in the CTA and shown on a "COMMENT WORD" card.
- **No outro, no "follow me".** The CTA is the last line.

## Pace and length

- **About 4.0 words per second, steady, no pauses over 0.4 s.** He goes up to 5-7 w/s on signposts and the CTA, and down to about 2.6 w/s for lists of names.
- **Length depends on how much there is to explain:**
  - Simple tool: about 120 words / 30 s.
  - Detailed tool or story: about 220 words / 55 s.
  - So **110-230 words**. Run `check_script.py --creator-b`.
- **Hook:** at most 16 words. **Sentences:** at most 35 words, because his list sentences run up to 34 ("You give it any animation you like, whether that's a live website, a screen recording, an MP4..."). Non-list sentences stay short.
- **Our voice** (Chatterbox clone) at TEMPO 1.15 runs about 3.3 w/s. To match his 4 w/s, use TEMPO about 1.3 or a CFG of about 0.2, and check that it stays clear.

## What the screen does (for Stage 4, for reference)

- About 23 shots in 56 s (about 2.4 s per shot). The face is on screen about half the time; the product demo fills the rest.
- Every beat has a **black label chip repeating the spoken keyword** ("FRAME BY FRAME", "REBUILDS IT IN CODE").
- Signposts get **full-screen big text over the face** ("HOW IT WORKS", "THE BEST PART", "SUPER SIMPLE").
- Lists become **checklist cards** (START / DURATION / FROM > TO / EASING, ticked one by one).
- The CTA ends on a **"COMMENT ANIMATE" card**.
- Ours is faceless, so the demo, the cards and the big signpost text carry it.

## Worked skeleton (fill in, don't copy)

```
This [thing] [strong verb] [your/any X] into [outcome].
It's called [Name], and it's [what it is].
It's [free and open source / made by Y / used by N people].
Here's how it works.
First, it [step 1 with 3 concrete items].
Then, it [step 2 with specifics].
Next, it [step 3 with specifics].
Here's the best part. [Most surprising fact.]
And it's super simple to [use/install]. [Go to…], [copy…], [paste/type…], and boom, [done].
You'll get [outcome promise].
It [needs no X], and it's [completely free].
If you want the link, comment [WORD] and I'll send it to you.
```
