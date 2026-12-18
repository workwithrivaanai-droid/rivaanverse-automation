#!/usr/bin/env bash
# ~6 PM: Claude writes 4 script options for TOMORROW's 7 AM reel to state/candidates/<post date>.json; then each is sent to
# Telegram, plus a picker. <post date> = tomorrow when run from noon on, else today (a manual morning run posts as soon as built).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ "$(date +%-H)" -ge 12 ]; then DAY="$(date -d tomorrow +%F)"; else DAY="$(date +%F)"; fi   # the POST date
mkdir -p "$ROOT/state/candidates" "$ROOT/logs" "$HOME/.claude/skills"
rm -rf "$HOME/.claude/skills/rivaan-reel"; cp -r "$ROOT/skill" "$HOME/.claude/skills/rivaan-reel"
# Private references (brand rules, creator playbook): unpacked from a secret, never committed.
if [ -n "${PRIVATE_SKILL_BUNDLE:-}" ]; then
  printf '%s' "$PRIVATE_SKILL_BUNDLE" | base64 -d | tar xz -C "$HOME/.claude/skills/rivaan-reel/references/" && echo "private references loaded"
  unset PRIVATE_SKILL_BUNDLE
else
  echo "WARNING: PRIVATE_SKILL_BUNDLE not set; brand rules missing" >&2
fi
OUT="$ROOT/state/candidates/$DAY.json"
# Don't send a second set when this post date's options already went out (e.g. after a manual run or the backup cron).
if [ "${GITHUB_EVENT_NAME:-}" = "schedule" ] && [ -f "$OUT" ]; then echo "options for $DAY already sent; skipping"; exit 0; fi

# Up to 3 sets of options per day: the "New scripts" button in Telegram asks for another set (REEL_RERUN=1).
MAXRUNS=3; RUNS_FILE="$ROOT/state/candidates/$DAY.runs"
RUNS="$(cat "$RUNS_FILE" 2>/dev/null || echo 0)"; RUNS=$((RUNS + 1))
if [ "${REEL_RERUN:-}" = "1" ] && [ "$RUNS" -gt "$MAXRUNS" ]; then
  [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && curl -sS -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    --form-string "chat_id=${TELEGRAM_CHAT_ID}" --form-string "text=Already made $MAXRUNS sets of scripts for $DAY (the daily limit). Pick one of the last set or skip."
  exit 0
fi
AVOID=""
if [ -f "$OUT" ]; then
  AVOID="$(python3 -c "import json,sys;print('; '.join(o.get('title','') for o in json.load(open(sys.argv[1]))))" "$OUT" 2>/dev/null || true)"
  for f in "$ROOT"/state/candidates/$DAY.set*.json; do [ -f "$f" ] && AVOID="$AVOID; $(python3 -c "import json,sys;print('; '.join(o.get('title','') for o in json.load(open(sys.argv[1]))))" "$f" 2>/dev/null || true)"; done
  mv "$OUT" "$ROOT/state/candidates/$DAY.set$((RUNS - 1)).json"
fi
echo "$RUNS" > "$RUNS_FILE"

PROMPT="$(cat "$ROOT/pipeline/scripts_prompt.md")
Now: $(date '+%F %H:%M') IST. The reel posts on $DAY at 07:00 IST. Repo root: $ROOT. Write the options to: $OUT
${REEL_TOPIC:+MANDATORY TOPIC (overrides the topic filter, the 48 h freshness rule and any default story picks above): the user chose this topic: [$REEL_TOPIC]. ALL 4 options must be about exactly this topic, as 4 different angles on it. First web-search the topic as written (it is often a brand-new launch or news story, e.g. a product name you may not know yet: search it together with AI/tech company names before deciding what it means). Do NOT replace it with Claude Code or any other story. If after searching you truly cannot find what it refers to, still write all 4 options on your best-supported reading of it and say so in the notes of each option.}
${AVOID:+The user did not like these options offered earlier for $DAY; write 4 DIFFERENT stories (no repeats of these): $AVOID}"
cd "$ROOT"
claude -p "$PROMPT" --dangerously-skip-permissions --max-turns 200 --output-format text \
  | tee "$ROOT/logs/$DAY-scripts.md" || echo "claude exited with an error" >&2
python3 "$ROOT/pipeline/scrub.py" "$OUT" "$ROOT/logs/$DAY-scripts.md"

tg() { curl -sS -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/$1" "${@:2}"; }
[ -z "${TELEGRAM_BOT_TOKEN:-}" ] && { echo "no telegram token; options saved to $OUT"; exit 0; }

if ! python3 -c "import json,sys;d=json.load(open('$OUT'));assert len(d)==4" 2>/dev/null; then
  tg sendMessage --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
    --form-string "text=The 4 scripts for $DAY could not be written. Log: ${GITHUB_SERVER_URL:-}/${GITHUB_REPOSITORY:-}/actions/runs/${GITHUB_RUN_ID:-}"
  exit 1
fi

# One message per option (full script), then the picker.
python3 - "$OUT" > "$ROOT/state/candidates/.msgs" <<'PY'
import json, sys, urllib.request
def link_ok(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 rivaanverse-autopilot"})
        return urllib.request.urlopen(req, timeout=20).status < 400
    except Exception:
        return False
opts = json.load(open(sys.argv[1]))
for o in opts:
    a = o.get("automation") or {"needed": False}
    if a.get("needed"):
        ok = link_ok(a.get("resource_url", ""))
        a["link_checked"] = ok
        auto = (f"Automation: YES. Comment '{a.get('keyword','?')}' gets a DM with {a.get('resource_url','?')}"
                + ("" if ok else "\nWARNING: that link did not open when checked. Don't pick this one unless you fix the link."))
    else:
        auto = f"Automation: NO ({a.get('why','question ending')})"
    srcs = o.get("sources", [])
    norm = [x if isinstance(x, dict) else {"url": str(x)} for x in srcs]
    BLOCKED = ("winbuzzer", "magica", "medium.com", "substack.com", "youtube.com", "youtu.be", "reddit.com", "quora.com",
               "msn.com", "yahoo.com/news", "newsbreak", "techbullion", "dataconomy")
    bad = [x["url"] for x in norm if any(b in x.get("url", "").lower() for b in BLOCKED)]
    tier_a = any(str(x.get("tier", "")).upper() == "A" for x in norm)
    warn = []
    if len(norm) < 2: warn.append("fewer than 2 sources")
    if bad: warn.append("uses a non-allowed source: " + ", ".join(bad[:2]))
    if not tier_a: warn.append("no primary (Tier A) source")
    src = "\n".join(f"- {x.get('outlet') or ''} [{x.get('tier','?')}] {x.get('date','')} {x['url']}".strip() for x in norm[:4])
    if warn: src += "\nSOURCE WARNING: " + "; ".join(warn)
    sh = o.get("share") or {}
    share = (f"Share test: {sh.get('score','?')}/4 (send to: {sh.get('who','?')}; on screen at 0 s: {sh.get('proof_2s','?')})" if sh else "Share test: missing")
    foot = "\n".join(f"- {x.get('kind','?')}: {x.get('shows','')} {x.get('url','')}".strip() for x in (o.get("footage") or [])[:3]) or "- none listed"
    print(json.dumps(f"[{o['n']}] {o['title']} ({o.get('type','?')})\nAngle: {o['angle']}\n~{o.get('seconds','?')} s\n{share}\n{auto}\nDM pack: {o.get('pack','?')}\n\n{o['script']}\n\nReal footage:\n{foot}\n\nSources:\n{src}"[:4000]))
json.dump(opts, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)  # keep link_checked for the build step
PY
while IFS= read -r line; do
  tg sendMessage --form-string "chat_id=${TELEGRAM_CHAT_ID}" --form-string "text=$(python3 -c "import json,sys;print(json.loads(sys.argv[1]))" "$line")" \
    --form-string "disable_web_page_preview=true"
done < "$ROOT/state/candidates/.msgs"
rm -f "$ROOT/state/candidates/.msgs"

LEFT=$((MAXRUNS - RUNS)); MORE=""
[ "$LEFT" -gt 0 ] && MORE=',{"text":"🔄 New scripts ('"$LEFT"' left)","callback_data":"rerun:'"$DAY"'"}'
KB='{"inline_keyboard":[[{"text":"1","callback_data":"pick:'"$DAY"':1"},{"text":"2","callback_data":"pick:'"$DAY"':2"},{"text":"3","callback_data":"pick:'"$DAY"':3"},{"text":"4","callback_data":"pick:'"$DAY"':4"}],[{"text":"❌ Skip this day","callback_data":"skip:'"$DAY"'"}'"$MORE"']]}'
# Claude's own recommendation (written by the scripts run next to the options), shown above the buttons.
PICK_FILE="${OUT%.json}.pick.json"; MY=""; STAR=""
if [ -f "$PICK_FILE" ]; then
  python3 "$ROOT/pipeline/scrub.py" "$PICK_FILE" || true
  MY="$(python3 - "$PICK_FILE" "$OUT" <<'PY' 2>/dev/null || true
import json, sys
p = json.load(open(sys.argv[1])); opts = {int(o["n"]): o for o in json.load(open(sys.argv[2]))}
n = int(p["n"]); assert n in opts
t = f"My pick: {n}. {opts[n]['title']}\n{p.get('why','').strip()}"
r = p.get("runner_up")
if r and int(r) in opts and int(r) != n: t += f"\nRunner-up: {int(r)}. {opts[int(r)]['title']}"
for a in p.get("avoid") or []:
    if int(a.get("n", 0)) in opts: t += f"\nAvoid {int(a['n'])}: {a.get('why','').strip()}"
print(t)
PY
)"
  [ -n "$MY" ] && MY="$MY"$'\n\n'
  STAR="$(python3 -c "import json,sys;print(int(json.load(open(sys.argv[1]))['n']))" "$PICK_FILE" 2>/dev/null || true)"
fi
if [ -n "$STAR" ]; then KB="$(printf '%s' "$KB" | sed "s/{\"text\":\"$STAR\",/{\"text\":\"$STAR ⭐\",/")"; fi
tg sendMessage --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
  --form-string "text=${MY}Pick the script for $DAY. The reel will be built tonight and posted at 7:00 AM on $DAY." \
  --form-string "reply_markup=${KB}"
