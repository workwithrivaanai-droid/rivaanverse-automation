#!/usr/bin/env python3
"""Gets the CURRENT @rivaanverse.ai Instagram token from Flonix (which refreshes it when needed), for this workflow run.

Auth is GitHub's signed OIDC token for this run (needs `permissions: id-token: write`); Flonix only answers the publish
and token-health workflows of this repo. The token is masked in the log and handed to later steps through $GITHUB_ENV.
Env: FLONIX_TOKEN_URL (secret). Prints only: username, days left, refreshed yes/no.
"""
import datetime, json, os, sys
import requests

url = os.environ.get("FLONIX_TOKEN_URL")
oidc_url, oidc_req = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL"), os.environ.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN")
if not (url and oidc_url and oidc_req):
    sys.exit("FLONIX_TOKEN_URL or the id-token permission is missing")
gh = requests.get(oidc_url + "&audience=flonix-autopilot", headers={"Authorization": f"Bearer {oidc_req}"}, timeout=30)
gh.raise_for_status()
r = requests.post(url, headers={"Authorization": f"Bearer {gh.json()['value']}"}, timeout=60)
if r.status_code != 200:
    sys.exit(f"Flonix token endpoint said {r.status_code}: {r.text[:200]}")
d = r.json()
if d.get("username") != "rivaanverse.ai":
    sys.exit("token is not for @rivaanverse.ai")
print(f"::add-mask::{d['token']}")
print(f"::add-mask::{d['instagramId']}")
with open(os.environ["GITHUB_ENV"], "a") as f:
    f.write(f"IG_ACCESS_TOKEN={d['token']}\nIG_USER_ID={d['instagramId']}\n")
days = (datetime.datetime.fromisoformat(d["expiresAt"].replace("Z", "+00:00")) - datetime.datetime.now(datetime.timezone.utc)).days
print(json.dumps({"username": d["username"], "days_left": days, "refreshed": d.get("refreshed", False)}))
