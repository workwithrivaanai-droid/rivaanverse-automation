#!/usr/bin/env python3
"""HeyGen avatar render for unattended runs (API key, no browser login).

STATUS: NOT YET VERIFIED. The laptop workflow uses HeyGen's MCP (browser OAuth), which can't log in on a CI machine.
This client must be checked against HeyGen's current REST API docs before the first run, in particular:
  - the endpoint and field names for: photo look + motion reference (reference_look_id), Avatar 6 Turbo engine,
    transparent webm output, voice speed and engine settings
  - whether the API key bills plan credits or a separate API wallet
Until verified it refuses to run rather than guessing.

Usage: heygen.py render --script-file spoken.txt --out presenter.webm
Env:   HEYGEN_API_KEY, HEYGEN_LOOK_ID, HEYGEN_MOTION_LOOK_ID, HEYGEN_VOICE_ID
"""
import argparse
import os
import sys

VERIFIED = False  # flip to True only after the request below is checked against HeyGen's docs and one test render succeeds


def render(args):
    if not VERIFIED:
        sys.exit("pipeline/heygen.py is not verified against HeyGen's REST API yet; see the docstring. Stopping.")
    for k in ("HEYGEN_API_KEY", "HEYGEN_LOOK_ID", "HEYGEN_VOICE_ID"):
        if not os.environ.get(k):
            sys.exit(f"{k} is not set")
    script = " ".join(open(args.script_file).read().split())  # ONE paragraph: newlines cause pauses
    raise NotImplementedError("fill in the verified create/poll/download calls here")


p = argparse.ArgumentParser()
sub = p.add_subparsers(dest="cmd", required=True)
r = sub.add_parser("render")
r.add_argument("--script-file", required=True)
r.add_argument("--out", required=True)
r.set_defaults(run=render)
a = p.parse_args()
a.run(a)
