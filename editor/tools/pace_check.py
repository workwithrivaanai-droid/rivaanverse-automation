#!/usr/bin/env python3
"""Pace check vs the reference: words/s overall, articulation rate, pauses. Usage: python3 tools/pace_check.py words_raw.json"""
import json, sys
d = json.load(open(sys.argv[1])); W = [w for s in d["segments"] for w in s["words"]]
span = W[-1]["end"] - W[0]["start"]; g = [W[i+1]["start"] - W[i]["end"] for i in range(len(W)-1)]
big = [(round(x, 2), W[i]["word"].strip(), W[i+1]["word"].strip()) for i, x in enumerate(g) if x > 0.35]
speech = sum(w["end"] - w["start"] for w in W)
print(f"{len(W)} words in {span:.1f}s = {len(W)/span:.2f} w/s (ref 4.07) | articulation {len(W)/speech:.2f} (ref 4.44) | pauses>0.35s: {len(big)} (ref 1)")
for b in big: print("  pause", b)
