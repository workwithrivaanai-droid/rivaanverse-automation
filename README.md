# rivaanverse-autopilot

Makes one @rivaanverse.ai presenter reel a day on GitHub Actions (free on a public repo), with you choosing the script on Telegram:

| Time (IST) | What happens | Workflow |
|---|---|---|
| ~8:00 AM | Claude researches and writes **4 script options**, which arrive on Telegram with buttons **1 2 3 4 / Skip** | `1-scripts.yml` |
| when you tap | The chosen script is built: HeyGen avatar, edit, cover, caption. A preview comes with **Cancel** (about 60-90 min) | `2-build.yml` |
| 5:30 PM | It's posted to Instagram and Telegram says "Posted ✅ link" (if you picked after ~4:00 PM, it posts as soon as it's ready) | `3-publish.yml` |
| when you tap Cancel | The 5:30 PM post is unscheduled | `cancel.yml` |

**Comment automation:** Claude decides for each of the 4 scripts whether it needs a comment-to-DM automation (a reel that
gives a link/resource) or not (a news reel ending with a question). Telegram shows the decision, keyword and link with each option,
and the link is checked to open. If you pick one that needs it, the caption gets the "Comment WORD" CTA, and right after the
5:30 PM post the automation is switched on in Flonix (`pipeline/flonix_automation.py`). Telegram confirms it, or warns you to add it by hand.

Taps reach GitHub through a free Cloudflare Worker (`telegram-relay/`). Nothing is posted unless you picked a script and
didn't cancel.

## Secrets (Settings > Secrets and variables > Actions > Secrets)
| Name | What |
|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | from `claude setup-token` (uses your Claude subscription), or set `ANTHROPIC_API_KEY` instead |
| `HEYGEN_API_KEY` | HeyGen API key |
| `IG_ACCESS_TOKEN` | long-lived Instagram token with `instagram_business_content_publish` |
| `IG_USER_ID` | Instagram account id for @rivaanverse.ai |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Telegram messages (scripts, preview, posted) |

Also as **Secrets** (so they're masked in the public logs): `HEYGEN_LOOK_ID`, `HEYGEN_MOTION_LOOK_ID`, `HEYGEN_VOICE_ID`,
`FLONIX_AUTOMATION_URL`.

## Not in this repo (on purpose)
Other creators' reference videos, the user's avatar renders and photos, Instagram/Flonix configs. Each run fetches what it needs.

## Status
- [ ] `pipeline/heygen.py`: verify against HeyGen's REST API (it refuses to run until then)
- [x] Flonix automation endpoint deployed (OIDC-locked to this repo's `3-publish.yml` on `main`) and its URL stored as a secret
- [ ] Instagram publish permission approved
- [ ] First supervised run

## Telegram approval (Publish / Skip buttons)
One-time setup for the buttons:

1. **Bot:** in Telegram, message `@BotFather`, send `/newbot`, and keep the token. Then message your new bot once ("hi").
2. **Your chat id:** open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `message.chat.id`.
3. **GitHub token for the relay:** GitHub > Settings > Developer settings > Fine-grained tokens. Give it access to this repo only,
   with permission **Actions: Read and write** and nothing else (it only starts the build and cancel workflows).
4. **Deploy the Worker** (free Cloudflare account):
   ```bash
   cd telegram-relay
   # set GITHUB_REPO in wrangler.toml to <your-username>/rivaanverse-autopilot
   npx wrangler login
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put TELEGRAM_WEBHOOK_SECRET      # any long random string
   npx wrangler deploy                                  # prints https://rivaanverse-telegram-relay.<you>.workers.dev
   ```
5. **Connect the bot to the Worker** (use the same random string as TELEGRAM_WEBHOOK_SECRET):
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=<WORKER_URL>&secret_token=<SECRET>&allowed_updates=["callback_query"]`
6. **Repo secrets:** add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` here too (the workflows send the messages).

Only taps from your chat id are accepted, the Worker rejects requests without the secret header, and the buttons disappear
after one tap so the same choice can't be sent twice.
