#!/usr/bin/env python3
"""Replace any secret value found in output files with ***. Public repos make artifacts downloadable, and GitHub's
automatic masking only covers the live log, not files. Usage: scrub.py FILE [FILE...]"""
import os, sys
NAMES = ["CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY", "HEYGEN_CLIENT_ID", "HEYGEN_REFRESH_TOKEN", "GH_SECRETS_PAT", "HEYGEN_LOOK_IDS", "TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID",
         "IG_ACCESS_TOKEN", "IG_USER_ID", "GH_TOKEN", "GITHUB_TOKEN", "ACTIONS_ID_TOKEN_REQUEST_TOKEN",
         "HEYGEN_LOOK_ID", "HEYGEN_MOTION_LOOK_ID", "HEYGEN_VOICE_ID", "FLONIX_AUTOMATION_URL", "PRIVATE_SKILL_BUNDLE"]
values = [v for v in (os.environ.get(n, "") for n in NAMES) if len(v) >= 6]
for path in sys.argv[1:]:
    if not os.path.isfile(path):
        continue
    try:
        text = open(path, encoding="utf-8").read()
    except UnicodeDecodeError:
        continue
    clean = text
    for v in values:
        clean = clean.replace(v, "***")
    if clean != text:
        open(path, "w", encoding="utf-8").write(clean)
        print(f"scrubbed {path}")
