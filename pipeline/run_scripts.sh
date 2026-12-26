#!/usr/bin/env bash
# ~6 PM: Claude writes 4 script options for ONE of tomorrow's three reels; then each is sent to Telegram, plus a picker.
# REEL_SLOT picks the reel (2026-12-20, the user: "it need to be three scripts"): am = 7 AM news with presenter at key moments
# (state/candidates/<post date>.json), mid = 12 PM faceless (<post date>.mid.json), pm = 7 PM story with presenter at key
# moments (<post date>.pm.json). 1-scripts.yml runs this once per slot. <post date> = tomorrow when run from noon on, else today (a manual morning run posts as soon as built).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ -n "${REEL_DAY:-}" ]; then DAY="$REEL_DAY"; elif [ "$(date +%-H)" -ge 12 ]; then DAY="$(date -d tomorrow +%F)"; else DAY="$(date +%F)"; fi   # the POST date
mkdir -p "$ROOT/state/candidates" "$ROOT/logs" "$HOME/.claude/skills"
rm -rf "$HOME/.claude/skills/rivaan-reel"; cp -r "$ROOT/skill" "$HOME/.claude/skills/rivaan-reel"
# Private references (brand rules, creator playbook): unpacked from a secret, never committed.
if [ -n "${PRIVATE_SKILL_BUNDLE:-}" ]; then
  printf '%s' "$PRIVATE_SKILL_BUNDLE" | base64 -d | tar xz -C "$HOME/.claude/skills/rivaan-reel/references/" && echo "private references loaded"
  unset PRIVATE_SKILL_BUNDLE
else
  echo "WARNING: PRIVATE_SKILL_BUNDLE not set; brand rules missing" >&2
fi
SLOT="${REEL_SLOT:-am}"
case "$SLOT" in am|mid|pm) ;; *) echo "bad REEL_SLOT: $SLOT" >&2; exit 1;; esac
SUF=""; if [ "$SLOT" != am ]; then SUF=".$SLOT"; fi
LABEL="$(python3 -c "import sys;print({'am':'7 AM news','mid':'12 PM faceless','pm':'7 PM story'}[sys.argv[1]])" "$SLOT")"
TIME="$(python3 -c "import sys;print({'am':'07:00','mid':'12:00','pm':'19:00'}[sys.argv[1]])" "$SLOT")"
OUT="$ROOT/state/candidates/$DAY$SUF.json"
# Don't send a second set when this post date's options already went out (e.g. after a manual run or the backup cron).
if [ "${GITHUB_EVENT_NAME:-}" = "schedule" ] && [ -f "$OUT" ]; then echo "$LABEL options for $DAY already sent; skipping"; exit 0; fi

# Up to 3 sets of options per day: the "New scripts" button in Telegram asks for another set (REEL_RERUN=1).
MAXRUNS=3; RUNS_FILE="$ROOT/state/candidates/$DAY$SUF.runs"
RUNS="$(cat "$RUNS_FILE" 2>/dev/null || echo 0)"; RUNS=$((RUNS + 1))
if [ "${REEL_RERUN:-}" = "1" ] && [ "$RUNS" -gt "$MAXRUNS" ]; then
  [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && curl -sS -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    --form-string "chat_id=${TELEGRAM_CHAT_ID}" --form-string "text=Already made $MAXRUNS sets of $LABEL scripts for $DAY (the daily limit). Pick one of the last set or skip."
  exit 0
fi
AVOID=""
if [ -f "$OUT" ]; then
  AVOID="$(python3 -c "import json,sys;print('; '.join(o.get('title','') for o in json.load(open(sys.argv[1]))))" "$OUT" 2>/dev/null || true)"
  for f in "$ROOT"/state/candidates/$DAY$SUF.set*.json; do [ -f "$f" ] && AVOID="$AVOID; $(python3 -c "import json,sys;print('; '.join(o.get('title','') for o in json.load(open(sys.argv[1]))))" "$f" 2>/dev/null || true)"; done
  mv "$OUT" "$ROOT/state/candidates/$DAY$SUF.set$((RUNS - 1)).json"
fi
echo "$RUNS" > "$RUNS_FILE"
# Stories already offered for the OTHER slots of this post date: the three reels of a day must be on different topics.
OTHERS=""
for s in am mid pm; do
  [ "$s" = "$SLOT" ] && continue; f="$ROOT/state/candidates/$DAY.json"; [ "$s" != am ] && f="$ROOT/state/candidates/$DAY.$s.json"
  [ -f "$f" ] && OTHERS="$OTHERS; $(python3 -c "import json,sys;print('; '.join(o.get('title','') for o in json.load(open(sys.argv[1]))))" "$f" 2>/dev/null || true)"
done
OTHERS="${OTHERS#; }"
case "$SLOT" in
  am) BRIEF="SLOT am: the 7:00 AM IST reel, a NEWS reel with the presenter at key moments. A fresh news item told in the STORY SHAPE. In every option set \"slot\": \"am\" and \"build\": {\"mode\": \"key_moments\", \"on_camera_lines\": [the 1-based sentence numbers of the hook, flip and CTA sentences]}." ;;
  mid) BRIEF="SLOT mid: the 12:00 PM IST reel, a FACELESS reel (voice-over with full-screen visuals, no presenter), on a DIFFERENT topic from the 7 AM and 7 PM reels. Lean towards learning value people save: a useful free tool working, a quick explainer or a how-to (the user wants a learning reel on days with several reels). The tools and Claude caps of CONTENT DIRECTION v4 still apply. In every option set \"slot\": \"mid\" and \"build\": {\"mode\": \"faceless\", \"style\": \"Micro-doc\"}." ;;
  pm) BRIEF="SLOT pm: the 7:00 PM IST reel, a STORY reel with the presenter at key moments: a famous name plus drama or curiosity, the kind people argue about or forward (our winners: the snitch test, Karpathy, Postgres, Jensen). Told in the STORY SHAPE. In every option set \"slot\": \"pm\" and \"build\": {\"mode\": \"key_moments\", \"on_camera_lines\": [the 1-based sentence numbers of the hook, flip and CTA sentences]}." ;;
esac

PROMPT="$(cat "$ROOT/pipeline/scripts_prompt.md")
Now: $(date '+%F %H:%M') IST. The reel posts on $DAY at $TIME IST. Repo root: $ROOT. Write the options to: $OUT
$BRIEF
${OTHERS:+These stories are already offered for the other reels of $DAY; write DIFFERENT stories (no repeats of these topics): $OTHERS}
${REEL_TOPIC:+MANDATORY TOPIC (overrides the topic filter, the 48 h freshness rule and any default story picks above): the user chose this topic: [$REEL_TOPIC]. ALL 4 options must be about exactly this topic, as 4 different angles on it. First web-search the topic as written (it is often a brand-new launch or news story, e.g. a product name you may not know yet: search it together with AI/tech company names before deciding what it means). Do NOT replace it with Claude Code or any other story. If after searching you truly cannot find what it refers to, still write all 4 options on your best-supported reading of it and say so in the notes of each option.}
${AVOID:+The user did not like these options offered earlier for $DAY; write 4 DIFFERENT stories (no repeats of these): $AVOID}"
if [ "${AUTO:-}" = 1 ]; then PROMPT="$PROMPT
AUTOMATIC NIGHT RUN (2026-12-27): nobody picks on Telegram any more. The option you name in the .pick.json file is built and
posted today without a human reading the script first, so the .pick.json file is REQUIRED. Pick only an option whose every claim
is backed by its sources and whose resource link opens. This run happens at night, so 'today' is the post date itself."; fi
cd "$ROOT"
CODE=0
printf '%s' "$PROMPT" | python3 "$ROOT/pipeline/claude_run.py" --label "the $LABEL scripts for $DAY" --log "$ROOT/logs/$DAY$SUF-scripts.md" --max-turns 200 || CODE=$?
if [ "$CODE" = 75 ]; then echo "Claude limit: starting again after the reset"; exit 75; fi
[ "$CODE" = 0 ] || echo "claude exited with an error" >&2
python3 "$ROOT/pipeline/scrub.py" "$OUT" "$ROOT/logs/$DAY$SUF-scripts.md"
# The slot and build mode travel with each option to the build (it schedules by "slot"); fill them in if Claude left them out.
python3 - "$OUT" "$SLOT" <<'PY' || true
import json, sys
p, slot = sys.argv[1], sys.argv[2]
opts = json.load(open(p))
for o in opts:
    o["slot"] = slot
    b = o.get("build") if isinstance(o.get("build"), dict) else {}
    b.setdefault("mode", "faceless" if slot == "mid" else "key_moments")
    if slot == "mid": b["mode"] = "faceless"; b.setdefault("style", "Micro-doc")
    o["build"] = b
json.dump(opts, open(p, "w"), ensure_ascii=False, indent=1)
PY

# Retries (2026-12-22: one reset connection stopped the 7 AM options before the pick buttons were sent).
tg() { curl -sS --retry 5 --retry-delay 3 --retry-all-errors --connect-timeout 15 -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/$1" "${@:2}"; }
[ -z "${TELEGRAM_BOT_TOKEN:-}" ] && { echo "no telegram token; options saved to $OUT"; exit 0; }

# 2 or 3 well-sourced scripts are fine (2026-12-22): the prompt tells Claude to write fewer rather than pad.
MIN=2; [ "${AUTO:-}" = 1 ] && MIN=1
if ! python3 -c "import json,sys;d=json.load(open('$OUT'));assert $MIN<=len(d)<=4 and [o['n'] for o in d]==list(range(1,len(d)+1))" 2>/dev/null; then
  [ "${AUTO:-}" = 1 ] || tg sendMessage --form-string "chat_id=${TELEGRAM_CHAT_ID}" \
    --form-string "text=The $LABEL scripts for $DAY could not be written. Log: ${GITHUB_SERVER_URL:-}/${GITHUB_REPOSITORY:-}/actions/runs/${GITHUB_RUN_ID:-}"
  exit 1
fi

# One message per option (full script), then the picker.
python3 - "$OUT" "$LABEL" > "$ROOT/state/candidates/.msgs" <<'PY'
import json, sys, urllib.request
LABEL = sys.argv[2].upper()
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
    print(json.dumps(f"{LABEL} [{o['n']}] {o['title']} ({o.get('type','?')})\nAngle: {o['angle']}\n~{o.get('seconds','?')} s\n{share}\n{auto}\nDM pack: {o.get('pack','?')}\n\n{o['script']}\n\nReal footage:\n{foot}\n\nSources:\n{src}"[:4000]))
json.dump(opts, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)  # keep link_checked for the build step
PY
if [ "${AUTO:-}" = 1 ]; then   # links are checked above; auto.py picks and reports
  rm -f "$ROOT/state/candidates/.msgs"; python3 "$ROOT/pipeline/scrub.py" "${OUT%.json}.pick.json" || true; exit 0
fi
while IFS= read -r line; do
  tg sendMessage --form-string "chat_id=${TELEGRAM_CHAT_ID}" --form-string "text=$(python3 -c "import json,sys;print(json.loads(sys.argv[1]))" "$line")" \
    --form-string "disable_web_page_preview=true"
done < "$ROOT/state/candidates/.msgs"
rm -f "$ROOT/state/candidates/.msgs"

LEFT=$((MAXRUNS - RUNS)); MORE=""
[ "$LEFT" -gt 0 ] && MORE=',{"text":"🔄 New scripts ('"$LEFT"' left)","callback_data":"rerun:'"$DAY"':'"$SLOT"'"}'
NUMS="$(python3 -c "import json,sys;print(','.join('{\"text\":\"%d\",\"callback_data\":\"pick:%s:%d:%s\"}'%(o['n'],sys.argv[2],o['n'],sys.argv[3]) for o in json.load(open(sys.argv[1]))))" "$OUT" "$DAY" "$SLOT")"   # one button per script (2-4)
KB='{"inline_keyboard":[['"$NUMS"'],[{"text":"❌ Skip this day","callback_data":"skip:'"$DAY"':'"$SLOT"'"}'"$MORE"']]}'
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
  --form-string "text=${MY}Pick the $LABEL script for $DAY. The reel will be built tonight and posted at $TIME on $DAY." \
  --form-string "reply_markup=${KB}"
