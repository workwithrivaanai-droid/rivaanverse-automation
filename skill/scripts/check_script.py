#!/usr/bin/env python3
"""Pacing check for a reel script. Usage: check_script.py <spoken.txt> [--creator-b] [--long] [--follow]

--creator-b: the default script template since 2026-11-23 (references/script-template.md): 110-230 words,
          hook <=16 words, sentences <=35 words (list sentences run long), timed at 4.0 w/s, last line "If you want the link, comment WORD ...".

--long: documentary/story reels the user asked for at 60-90s (180-300 words).
--question: creator A news template, last line is a question to the viewer.
--follow: follow-CTA reel (most reels since 2026-11-22); last line must start with "Follow".

spoken.txt holds only the spoken words, one sentence per line. Line 1 is the hook.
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
        lo, hi, max_hook, max_sent = 110, 230, 16, 35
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
    if "--question" in flags:
        if not lines[-1].rstrip().endswith("?") and "comment" not in lines[-1].lower():
            fails.append("last line must be a question to the viewer (creator A template)")
    elif "--follow" in flags:
        if not lines[-1].lower().startswith("follow"):
            fails.append("last line must start with 'Follow ...'")
    elif "--creator-b" in flags:
        if not re.search(r"\bcomment\s+\S+.*send", lines[-1].lower()):
            fails.append("last line must be 'If you want the link, comment WORD and I'll send it to you.'")
    elif not lines[-1].lower().startswith("comment "):
        fails.append("last line must start with 'Comment WORD ...'")

    if "--creator-b" in flags:
        wps = 4.0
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
