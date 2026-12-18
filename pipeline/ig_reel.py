#!/usr/bin/env python3
"""Instagram API calls for @rivaanverse.ai (GitHub Actions version).

Everything comes from environment variables (GitHub Secrets); the token is never printed or saved:
  IG_ACCESS_TOKEN   long-lived Instagram token with instagram_business_content_publish
  IG_USER_ID        the Instagram account id the token belongs to
  IG_HANDLE         expected username, e.g. rivaanverse.ai (a safety check before posting)
Local files go up through Instagram's resumable upload, so no public video URL is needed.

Usage:
  ig_reel.py check
  ig_reel.py latest [--limit 5]
  ig_reel.py publish --video-url PUBLIC_MP4_URL [--cover-url PUBLIC_PNG_URL] --caption-file caption.txt
"""
import argparse
import json
import os
import sys
import time
from pathlib import Path

import requests

API_VERSION = os.environ.get("IG_API_VERSION", "v25.0")
BASE = f"https://graph.instagram.com/{API_VERSION}"
TOKEN = os.environ.get("IG_ACCESS_TOKEN") or sys.exit("IG_ACCESS_TOKEN is not set")
USER_ID = os.environ.get("IG_USER_ID") or sys.exit("IG_USER_ID is not set")
HANDLE = os.environ.get("IG_HANDLE", "rivaanverse.ai").lstrip("@")
cfg = {"handle": HANDLE, "api_version": API_VERSION}
account = {"instagramId": USER_ID, "expiresAt": "n/a (GitHub Secret)"}


def call(method, path, **params):
    """Sends the token as a header so it never lands in a printed URL."""
    r = requests.request(method, f"{BASE}/{path}", params=params, headers={"Authorization": f"Bearer {TOKEN}"}, timeout=120)
    data = r.json()
    if r.status_code >= 400 or "error" in data:
        sys.exit(f"Instagram API error on {path}: {json.dumps(data.get('error', data))}")
    return data


def check(_):
    me = call("GET", "me", fields="user_id,username,account_type")
    expected = cfg["handle"].lstrip("@")
    if me.get("username") != expected:
        sys.exit(f"Token belongs to @{me.get('username')}, expected @{expected}. Nothing was changed.")
    # Fails without the publishing permission, so this proves the token can post.
    limit = call("GET", f"{me['user_id']}/content_publishing_limit", fields="quota_usage,config")
    print(json.dumps({
        "username": me["username"],
        "user_id": me["user_id"],
        "account_type": me.get("account_type"),
        "publishing_limit": limit.get("data"),
    }))


def publish(args):
    """Post a Reel from a public video link (Instagram no longer accepts direct resumable uploads for this account;
    it answers "video_url is required"). The AI info label is set here: Instagram can't add it after posting."""
    check(None)  # refuse to post unless the token is @rivaanverse.ai and can publish
    caption = Path(args.caption_file).read_text().strip()
    user_id = account["instagramId"]
    params = {"media_type": "REELS", "video_url": args.video_url, "caption": caption, "share_to_feed": "true",
              "is_ai_generated": "true"}
    if args.cover_url:
        params["cover_url"] = args.cover_url
    if args.trial:  # Trial Reel (2026-12-19): shown to non-followers only; the user promotes winners in the app
        params.pop("share_to_feed", None)
        params["trial_params"] = json.dumps({"graduation_strategy": "MANUAL"})
    container = call("POST", f"{user_id}/media", **params)
    deadline = time.time() + 900
    while True:
        time.sleep(10)
        status = call("GET", container["id"], fields="status_code,status")
        if status.get("status_code") == "FINISHED":
            break
        if status.get("status_code") == "ERROR" or time.time() > deadline:
            sys.exit(f"Instagram processing did not finish: {json.dumps(status)}")
    media = call("POST", f"{user_id}/media_publish", creation_id=container["id"])
    info = call("GET", media["id"], fields="permalink,media_product_type,timestamp")
    print(json.dumps({"media_id": media["id"], **info}))


def latest(args):
    """Recent posts with their media IDs, for attaching an automation to a reel uploaded by hand."""
    fields = "id,caption,media_product_type,permalink,timestamp"
    posts = call("GET", f"{account['instagramId']}/media", fields=fields, limit=args.limit)
    print(json.dumps(posts.get("data", []), indent=1, ensure_ascii=False))


parser = argparse.ArgumentParser()
commands = parser.add_subparsers(dest="command", required=True)
commands.add_parser("check").set_defaults(run=check)
recent = commands.add_parser("latest")
recent.add_argument("--limit", type=int, default=5)
recent.set_defaults(run=latest)
post = commands.add_parser("publish")
post.add_argument("--video-url", required=True)
post.add_argument("--cover-url")
post.add_argument("--caption-file", required=True)
post.add_argument("--trial", action="store_true", help="post as an Instagram Trial Reel (non-followers only)")
post.set_defaults(run=publish)
args = parser.parse_args()
args.run(args)
