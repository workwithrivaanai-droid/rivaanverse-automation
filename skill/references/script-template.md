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
