#!/usr/bin/env python3
"""Pacing check for a reel script. Usage: check_script.py <spoken.txt> [--creator-b] [--long] [--follow]

--creator-b: the default script template since 2026-11-23 (references/script-template.md): 110-230 words,
          hook <=16 words, sentences <=35 words (list sentences run long), timed at 4.0 w/s, last line "If you want the link, comment WORD ...".

--long: documentary/story reels the user asked for at 60-90s (180-300 words).
--question: creator A news template, last line is a question to the viewer.
--story: story/news reel in STORY SHAPE v1 (locked 2026-12-20; the approved Beal and Gemini Helium reels): line 1 is an
          everyday moment the viewer has lived ("That cheap plumber..."), with no company name, and the famous name comes in the
          bridge line. The famous-name/"free"/number hook rule then checks lines 1-3 instead of line 1 only.
--follow: follow-CTA reel (most reels since 2026-11-22); last line must start with "Follow".

spoken.txt holds only the spoken words, one sentence per line. Line 1 is the hook.
Study rules (2026-12-07, references/script-template.md "Script rules v2") run with --creator-b and --question:
hook has a famous name / "free" / a list number, no banned opener, tool reveals name the tool in line 2 (--tool),
a proof number, 2+ re-hooks, and the comment CTA as the last line (about 11-25 words).
Exits 1 if any rule fails.
"""
import json
import re
import sys
from pathlib import Path

MIN_WORDS, MAX_WORDS = 70, 115  # ~22-36s at 3.2 words/s
MAX_HOOK_WORDS = 12
MAX_SENTENCE_WORDS = 16
BANNED = [
    "game-changer", "game changer", "revolutionary", "mind-blowing", "unlock",
    "leverage", "delve", "in the world of", "let's dive in", "hey guys",
    "in today's video", "did you know",
]

STUDY_FAMOUS = r"\b(google|gemini|anthropic|claude|openai|chatgpt|gpt|codex|meta|instagram|whatsapp|nvidia|microsoft|copilot|apple|iphone|mac|amazon|aws|tesla|elon|musk|stanford|mit|harvard|github|deepseek|qwen|alibaba|samsung|netflix|youtube|spotify|adobe|figma|notion|perplexity|cursor|x\.ai|grok|xai|mistral|hugging ?face|linkedin|reddit|tiktok|sam altman|jensen|bezos|zuckerberg|sundar|india|indian)\b"
STUDY_LIST = r"\b(\d+|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty)\b"
STUDY_BANNED_OPENERS = ["someone built", "somebody built", "someone just", "somebody just", "i gave", "i built", "my business",
                        "we've officially", "here's a thought", "did you know", "hey", "so i ", "in this video"]
STUDY_REHOOKS = r"(the (best|craziest|better|real) (part|one|trick)|here's (the part|what makes|what most)|the (first|second|third|fourth|fifth) is|number (one|two|three)|and finally|\bplus\b|\bnormally\b|\binstead\b|until now|most people (have no idea|miss|think)|now what about|so instead of|bottom line)"
STUDY_PROOF = r"(\d[\d,.]*\s*(k|m)?\s*(stars|users|people|downloads|%|percent|times|x\b|apps|engineers|models|tokens|hours|minutes|seconds|dollars|million|billion)|\$\s?\d|\d+\s?x\b|percent)"


def study_checks(lines, flags):
    fails = []
    hook = lines[0].lower()
    # --story: the everyday opener comes first and the famous name arrives in the bridge line (STORY SHAPE v1, 2026-12-20).
    opening = " ".join(lines[:3]).lower() if "--story" in flags else hook
    if not (re.search(STUDY_FAMOUS, opening) or "free" in opening or re.search(STUDY_LIST, opening)):
        fails.append("story opening (lines 1-3) needs a famous name in the bridge line, the word 'free', or a number (study rule 1)"
                     if "--story" in flags else
                     "hook needs a famous name (Google, Claude, OpenAI...), the word 'free', or a list number (study rule 1)")
    for b in STUDY_BANNED_OPENERS:
        if hook.startswith(b):
            fails.append(f"banned opener {b!r} (lost for both reference creators)")
    if "--tool" in flags and len(lines) > 1 and not re.search(r"(it's called|it is called|this is|called)", " ".join(lines[1:3]).lower()):
        fails.append("tool reveal: name the tool in line 2 ('It's called X')")
    text = " ".join(lines).lower()
    if not re.search(STUDY_PROOF, text):
        fails.append("add one concrete, sourced proof number (stars, %, users, $, x faster)")
    n_re = len(re.findall(STUDY_REHOOKS, text))
    if n_re < 2:
        fails.append(f"{n_re} re-hooks; use 2-3 (numbered items, 'And the best part is', 'Plus', 'Normally/Instead')")
    last = lines[-1].lower()
    if not re.search(r"\bcomment\b.*\b(send|dm)\b", last):
        fails.append("last line must be the comment CTA: 'So if you want ..., just comment WORD down below and I'll send it to you directly.'")
    elif word_count(lines[-1]) > 26:
        fails.append("CTA line too long; keep it about 11-25 words and end the reel there")
    return fails


def word_count(text):
    return len(re.findall(r"[\w'’-]+", text))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    if len(args) != 1:
        sys.exit(__doc__)
    sys.argv = [sys.argv[0], args[0]]
    lo, hi = (180, 300) if "--long" in flags else (MIN_WORDS, MAX_WORDS)
    max_hook, max_sent = MAX_HOOK_WORDS, MAX_SENTENCE_WORDS
    if "--creator-b" in flags:
        lo, hi, max_hook, max_sent = 110, 230, 22, 35  # hook 22: winning first sentences run 15-22 words (study 2026-12-07)
    if "--question" in flags:  # creator A template: 18-20 word news+curiosity hooks, longer recap sentences
        lo, hi, max_hook, max_sent = 200, 290, 20, 26
        wps = 4.0
    cfg = json.loads((Path(__file__).resolve().parent.parent / "config.json").read_text())
    wps = cfg.get("words_per_second", 3.2)

    lines = [l.strip() for l in Path(sys.argv[1]).read_text().splitlines() if l.strip()]
    if not lines:
        sys.exit("FAIL: file is empty")

    total = sum(word_count(l) for l in lines)
    hook = word_count(lines[0])
    fails = []

    if not lo <= total <= hi:
        fails.append(f"{total} words; needs {lo}-{hi}")
    if hook > max_hook:
        fails.append(f"hook is {hook} words; max {max_hook}")
    for i, line in enumerate(lines, 1):
        for sentence in re.split(r"(?<=[.!?])\s+", line):
            n = word_count(sentence)
            if n > max_sent:
                fails.append(f"line {i}: {n}-word sentence; max {max_sent}: {sentence!r}")
    lowered = " ".join(lines).lower()
    for phrase in BANNED:
        if phrase in lowered:
            fails.append(f"banned phrase: {phrase!r}")
    if "--creator-b" in flags or "--question" in flags:
        fails += study_checks(lines, flags)
    if "--question" in flags and "--creator-b" not in flags:
        pass  # since 2026-12-07 news options also end on the comment CTA (study); study_checks enforces it
    elif "--follow" in flags:
        if not lines[-1].lower().startswith("follow"):
            fails.append("last line must start with 'Follow ...'")
    elif "--creator-b" in flags:
        pass  # CTA checked by study_checks
    elif not lines[-1].lower().startswith("comment "):
        fails.append("last line must start with 'Comment WORD ...'")

    if "--creator-b" in flags:
        wps = 4.2
    if "--question" in flags:
        wps = 3.75
    print(f"words={total} hook_words={hook} est_seconds={total / wps:.1f}")
    if fails:
        print("FAIL")
        for f in fails:
            print(" -", f)
        sys.exit(1)
    print("PASS")


if __name__ == "__main__":
    main()
