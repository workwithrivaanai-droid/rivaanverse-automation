#!/usr/bin/env bash
# One-time setup for the Telegram relay. Asks for the two secrets (hidden input), never prints or saves them.
#   bash telegram-relay/setup_relay.sh <github-owner>/<repo> <telegram-chat-id>
set -euo pipefail
cd "$(dirname "$0")"
REPO="${1:?usage: setup_relay.sh owner/repo chat_id}"; CHAT="${2:?usage: setup_relay.sh owner/repo chat_id}"

sed -i "s#^GITHUB_REPO = .*#GITHUB_REPO = \"${REPO}\"#" wrangler.toml
echo "1/5 Cloudflare login (a browser window opens; approve it)"; npx -y wrangler@latest whoami >/dev/null 2>&1 || npx -y wrangler@latest login

read -rsp "2/5 Paste the Telegram BOT TOKEN (from @BotFather), then Enter: " BOT; echo
read -rsp "3/5 Paste the GitHub fine-grained token (this repo only, Actions: read and write), then Enter: " GH; echo
HOOK="$(python3 -c 'import secrets;print(secrets.token_urlsafe(30).replace("-","").replace("_","")[:40])')"

echo "4/5 Saving secrets in Cloudflare and deploying"
printf '%s' "$BOT"  | npx -y wrangler@latest secret put TELEGRAM_BOT_TOKEN      >/dev/null
printf '%s' "$CHAT" | npx -y wrangler@latest secret put TELEGRAM_CHAT_ID        >/dev/null
printf '%s' "$GH"   | npx -y wrangler@latest secret put GITHUB_TOKEN            >/dev/null
printf '%s' "$HOOK" | npx -y wrangler@latest secret put TELEGRAM_WEBHOOK_SECRET >/dev/null
DEPLOY_OUT="$(npx -y wrangler@latest deploy 2>&1 || true)"
URL="$(printf '%s\n' "$DEPLOY_OUT" | grep -m1 -o 'https://[^ ]*workers\.dev' || true)"
[ -n "$URL" ] || { echo "Deploy did not print a workers.dev URL; run 'npx wrangler deploy' to see why."; exit 1; }
echo "   relay: $URL"

echo "5/5 Connecting the bot to the relay"
curl -sS -o /tmp/setwebhook.json "https://api.telegram.org/bot${BOT}/setWebhook" \
  --form-string "url=${URL}" --form-string "secret_token=${HOOK}" --form-string 'allowed_updates=["callback_query","message"]'
grep -q '"ok":true' /tmp/setwebhook.json && echo "   webhook OK" || { echo "   webhook failed:"; cat /tmp/setwebhook.json; }
rm -f /tmp/setwebhook.json
curl -sS -o /dev/null "https://api.telegram.org/bot${BOT}/sendMessage" --form-string "chat_id=${CHAT}" \
  --form-string "text=Relay connected ✅ You'll get 4 scripts at 1 PM; tap one and it posts at 6 PM."
unset BOT GH HOOK
echo "Done. Check Telegram for the 'Relay connected' message."
