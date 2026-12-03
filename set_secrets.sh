#!/usr/bin/env bash
# Stores credentials as GitHub Actions secrets with hidden input. Nothing is printed or saved to disk.
# Run it in your own terminal (not through the Claude chat), so the values never appear in the conversation.
set -euo pipefail
R="workwithrivaanai-droid/rivaanverse-automation"
[ "$(gh api user --jq .login)" = "workwithrivaanai-droid" ] || { echo "Switch first: gh auth switch -u workwithrivaanai-droid"; exit 1; }

ask() { # name, prompt
  local v; read -rsp "$2: " v; echo
  if [ -z "$v" ]; then echo "  skipped $1"; return; fi
  printf '%s' "$v" | gh secret set "$1" -R "$R" >/dev/null && echo "  saved $1"
  unset v
}

echo "1) Claude token: run 'claude setup-token' in ANOTHER terminal tab, approve in the browser, copy the token it prints."
ask CLAUDE_CODE_OAUTH_TOKEN "   Paste the Claude token (hidden)"
echo "2) Telegram bot token: from your @BotFather chat (the line after 'Use this token to access the HTTP API')."
ask TELEGRAM_BOT_TOKEN "   Paste the Telegram bot token (hidden)"
echo
gh secret list -R "$R"
