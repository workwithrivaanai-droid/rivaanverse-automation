#!/usr/bin/env python3
"""Turn on the Flonix comment-to-DM automation for a reel that was just posted.

Calls a private Flonix endpoint (URL in the repo secret FLONIX_AUTOMATION_URL), which can ONLY create comment automations for @rivaanverse.ai. There is no
password or API key: the request carries GitHub's own signed OIDC token for this workflow run, and Flonix accepts it only
from this repo, branch main, workflow 3-publish.yml (needs `permissions: id-token: write`).

Usage: flonix_automation.py create --values automation.json --post-id <instagram media id>
Exit codes: 0 created or not needed, 3 not configured yet (caller warns you), 1 failed.
"""
import argparse
import json
import os
import sys

import requests

REQUIRED = ["keyword", "comment_reply", "dm_prompt", "entry_button", "delivery_message", "resource_url", "link_label"]


def match_word(k):
    """Flonix fires when the comment CONTAINS the keyword. Store the singular form so both forms trigger:
    'CLIP' is inside 'clip' and 'clips' (2026-12-08: a viewer commented 'clip' on a 'CLIPS' reel and got nothing)."""
    k = k.strip()
    if len(k) > 3 and k[-1] in "sS" and k[-2] not in "sS":
        k = k[:-1]
    return k


def create(args):
    a = json.load(open(args.values))
    if not a.get("needed"):
        print(json.dumps({"automation": "not needed"})); return 0
    missing = [k for k in REQUIRED if not a.get(k)]
    if missing:
        print(f"automation.json is missing {missing}", file=sys.stderr); return 1
    if not a["resource_url"].startswith("https://"):
        print("resource_url must be https", file=sys.stderr); return 1
    url = os.environ.get("FLONIX_AUTOMATION_URL")
    oidc_url, oidc_req = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL"), os.environ.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN")
    if not url or not oidc_url or not oidc_req:
        print("Flonix automation endpoint not configured (or id-token permission missing)", file=sys.stderr); return 3
    t = requests.get(oidc_url + "&audience=flonix-autopilot", headers={"Authorization": f"Bearer {oidc_req}"}, timeout=30)
    if t.status_code >= 300:
        print(f"could not get the GitHub identity token: {t.status_code}", file=sys.stderr); return 1
    token = t.json()["value"]
    defaults = json.load(open(os.path.join(os.path.dirname(__file__), "automation_defaults.json")))
    body = {
        "postId": args.post_id,
        "keyword": match_word(a["keyword"]),
        "name": a["keyword"].upper(),
        "commentReply": a["comment_reply"],
        "openingMessage": a["dm_prompt"],
        "entryButtonLabel": a["entry_button"],
        "deliveryMessage": a["delivery_message"],
        "linkLabel": a["link_label"],
        "linkUrl": a["resource_url"],
        "caption": open(args.caption).read() if args.caption else None,
        "followGate": defaults["followGate"],
    }
    r = requests.post(url, json=body, headers={"Authorization": f"Bearer {token}"}, timeout=60)
    if r.status_code >= 300:
        print(f"Flonix said {r.status_code}: {r.text[:300]}", file=sys.stderr); return 1
    print(json.dumps({"automation": "created", "keyword": a["keyword"], **(r.json() if r.content else {})}))
    return 0


p = argparse.ArgumentParser()
sub = p.add_subparsers(dest="cmd", required=True)
c = sub.add_parser("create"); c.add_argument("--values", required=True); c.add_argument("--post-id", required=True)
c.add_argument("--caption", default=None)
c.set_defaults(run=create)
args = p.parse_args()
sys.exit(args.run(args))
