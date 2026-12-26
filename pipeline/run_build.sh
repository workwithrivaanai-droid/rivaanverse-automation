#!/usr/bin/env bash
# After the pick: Claude builds the reel for the chosen script, then a preview goes to Telegram with a Cancel button.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/out/today" "$ROOT/logs" "$HOME/.claude/skills"
rm -rf "$HOME/.claude/skills/rivaan-reel"; cp -r "$ROOT/skill" "$HOME/.claude/skills/rivaan-reel"
# Private references (brand rules, creator playbook): unpacked from a secret, never committed.
if [ -n "${PRIVATE_SKILL_BUNDLE:-}" ]; then
  printf '%s' "$PRIVATE_SKILL_BUNDLE" | base64 -d | tar xz -C "$HOME/.claude/skills/rivaan-reel/references/" && echo "private references loaded"
  unset PRIVATE_SKILL_BUNDLE
else
  echo "WARNING: PRIVATE_SKILL_BUNDLE not set; brand rules missing" >&2
fi
PICK_SLOT="${PICK_SLOT:-am}"; case "$PICK_SLOT" in am|mid|pm) ;; *) echo "bad PICK_SLOT" >&2; exit 1;; esac
OPTS="$ROOT/state/candidates/${PICK_DATE}.json"; if [ "$PICK_SLOT" != am ]; then OPTS="$ROOT/state/candidates/${PICK_DATE}.$PICK_SLOT.json"; fi
test -f "$OPTS" || { echo "no options file for $PICK_DATE" >&2; exit 1; }
python3 - "$OPTS" "$PICK_CHOICE" "$PICK_SLOT" > "$ROOT/out/today/chosen.json" <<'PY'
import json, sys
opts = json.load(open(sys.argv[1])); n = int(sys.argv[2])
o = next(o for o in opts if int(o["n"]) == n)
o["slot"] = sys.argv[3]   # the slot the user picked for decides the post time (am 07:00, mid 12:00, pm 19:00)
if o["slot"] == "mid":
    b = o.get("build") if isinstance(o.get("build"), dict) else {}
    b["mode"] = "faceless"; o["build"] = b
print(json.dumps(o, ensure_ascii=False, indent=1))
PY
# The automation decision travels with the reel to the 7:00 AM publish step.
python3 -c "import json;c=json.load(open('$ROOT/out/today/chosen.json'));json.dump(c.get('automation') or {'needed': False}, open('$ROOT/out/today/automation.json','w'), ensure_ascii=False, indent=1)"

# Credits first (2026-12-27): with too few left for the avatar the reel becomes faceless with the AI voice of the WaCRM film.
say() { python3 "$ROOT/pipeline/tg.py" "$1"; }
LABEL="$(python3 -c "import sys;print({'am':'7 AM news','mid':'12 PM faceless','pm':'7 PM story'}[sys.argv[1]])" "$PICK_SLOT")"
RUN_LINK="${GITHUB_SERVER_URL:-}/${GITHUB_REPOSITORY:-}/actions/runs/${GITHUB_RUN_ID:-0}"
fail() { say "❌ The $LABEL reel for $PICK_DATE FAILED, nothing will be posted for it. $1 $RUN_LINK"; touch "$ROOT/out/today/.told"; exit 1; }
python3 "$ROOT/pipeline/heygen.py" mode --chosen "$ROOT/out/today/chosen.json" --out "$ROOT/out/today/heygen_mode.json" \
  || fail "HeyGen did not answer or its sign-in expired (if it expired: run heygen_login.sh on the laptop)."
START_MSG="$(python3 - "$ROOT" "$LABEL" "$PICK_DATE" <<'PY'
import json, sys
root, label, day = sys.argv[1:]
sys.path.insert(0, root + "/pipeline")
from tg import ist
m = json.load(open(root + "/out/today/heygen_mode.json")); c = json.load(open(root + "/out/today/chosen.json"))
when = ist(m["resets_at"]) if m.get("resets_at") else "unknown"
head = f"🎬 Building the {label} reel for {day}: {c.get('title','')}\n"
if m["mode"] == "none":
    print(f"NONE HeyGen has 0 credits, not even for the AI voice. They reset at {when}.")
elif (c.get("build") or {}).get("fallback"):
    print(head + f"⚠️ HeyGen credits are too low for the avatar ({m['left']} left, reset at {when}). Today this reel is FACELESS with the AI voice from the WaCRM film.")
else:
    print(head + f"HeyGen: {m['left']} credits left, reset at {when}. " + ("Faceless reel." if m["faceless"] else "You are on camera at the key moments."))
PY
)"
case "$START_MSG" in NONE*) fail "${START_MSG#NONE }";; *) say "$START_MSG";; esac

PROMPT="$(cat "$ROOT/pipeline/build_prompt.md")
Repo root: $ROOT. The approved script and its sources are in out/today/chosen.json (use the script text EXACTLY)."
cd "$ROOT"
CODE=0; export CLAUDE_WAIT_FILE="$ROOT/out/today/.wait"
printf '%s' "$PROMPT" | python3 "$ROOT/pipeline/claude_run.py" --label "the $LABEL reel for $PICK_DATE" --log "$ROOT/logs/${PICK_DATE}-build.md" --max-turns 400 || CODE=$?
if [ "$CODE" = 75 ]; then   # the reset is too far away for this job: the nightly workflow starts the build again after it
  python3 "$ROOT/pipeline/auto.py" mark --day "$PICK_DATE" --slot "$PICK_SLOT" --status pending --wait "$(cat "$CLAUDE_WAIT_FILE")"
  rm -f "$ROOT/out/today/reel.mp4"; touch "$ROOT/out/today/.told"; exit 0
fi
[ "$CODE" = 0 ] || echo "claude exited with an error" >&2
python3 "$ROOT/pipeline/scrub.py" "$ROOT"/out/today/*.md "$ROOT"/out/today/*.txt "$ROOT"/out/today/*.json "$ROOT/logs/${PICK_DATE}-build.md"
# The DM links to a full public setup guide (Notion) instead of the bare tool link; falls back to the tool link on any failure.
python3 "$ROOT/pipeline/notion_guide.py" "$ROOT/out/today/guide.md" "$ROOT/out/today/automation.json" || true

# Retries (2026-12-22: one reset connection stopped the 7 AM options before the pick buttons were sent).
tg() { curl -sS --retry 5 --retry-delay 3 --retry-all-errors --connect-timeout 15 -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/$1" "${@:2}"; }
RUN="${GITHUB_RUN_ID:-0}"
if [ -f "$ROOT/out/today/reel.mp4" ]; then
  if [ -n "${TELEGRAM_BOT_TOKEN:-}" ]; then
    SLOT_T="$(python3 -c "import json;c=json.load(open('$ROOT/out/today/chosen.json'));print({'am':'0700','mid':'1200','pm':'1900'}[c.get('slot','am')])")"
    WHEN="at ${SLOT_T:0:2}:${SLOT_T:2:2} on $PICK_DATE"; { [ "$PICK_DATE" \< "$(date +%F)" ] || { [ "$PICK_DATE" = "$(date +%F)" ] && [ "$(date +%H%M)" -ge $((10#$SLOT_T - 30 - (10#${SLOT_T:2:2} < 30 ? 40 : 0))) ]; }; } && WHEN="in about 30 minutes (tap Cancel before then to stop it)"
    python3 -c "import json;c=json.load(open('$ROOT/out/today/chosen.json'));exit(0 if c.get('trial') else 1)" && true  # trial reels off (2026-12-20)
    CRED="$(python3 -c "import json;c=json.load(open('$ROOT/out/today/credits.json'));print(f\"HeyGen: this reel used {c['used']} credits, {c['after']} left ({c['plan']}, resets {str(c['resets_at'])[:10]})\")" 2>/dev/null || echo "HeyGen credits: not recorded")"
    AUTO="$(python3 -c "import json;a=json.load(open('$ROOT/out/today/automation.json'));print(f\"Comment automation ON after posting: '{a.get('keyword')}' sends {a.get('resource_url')}\" if a.get('needed') else 'No comment automation for this reel.')")"
    NOTICE=""; [ -s "$ROOT/out/today/notice.txt" ] && NOTICE=$'\n'"⚠️ $(head -c 200 "$ROOT/out/today/notice.txt")"
    KB='{"inline_keyboard":[[{"text":"❌ Cancel this post","callback_data":"cancel:'"$RUN"'"}]]}'
    tg sendVideo --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
      --form-string "caption=Reel ready. Posting ${WHEN}. Tap Cancel to stop it.${NOTICE}
${AUTO}
${CRED}

$(head -c 700 "$ROOT/out/today/caption.txt" 2>/dev/null || true)" \
      --form-string "reply_markup=${KB}" --form-string "supports_streaming=true" -F "video=@$ROOT/out/today/reel.mp4" || true
    [ -f "$ROOT/out/today/cover.png" ] && tg sendDocument --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
      --form-string "caption=Cover" -F "document=@$ROOT/out/today/cover.png" || true
  fi
else
  fail "The build ended without a video."
fi
