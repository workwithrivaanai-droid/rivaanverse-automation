#!/usr/bin/env python3
"""One Telegram text message. `python3 pipeline/tg.py "text"` or `from tg import say, ist`."""
import datetime, os, sys, time
from zoneinfo import ZoneInfo


def ist(ts):
    """Epoch or ISO time -> '7:50 PM IST, Thu 24 Dec'."""
    if isinstance(ts, str):
        ts = datetime.datetime.fromisoformat(ts.replace("Z", "+00:00")).timestamp()
    return datetime.datetime.fromtimestamp(ts, ZoneInfo("Asia/Kolkata")).strftime("%-I:%M %p IST, %a %-d %b")


def say(text):
    tok, chat = os.environ.get("TELEGRAM_BOT_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    if not tok or not chat:
        print("(no telegram)", text, flush=True); return False
    import requests
    for i in range(5):
        try:
            r = requests.post(f"https://api.telegram.org/bot{tok}/sendMessage", timeout=20,
                              data={"chat_id": chat, "text": text[:4000], "disable_web_page_preview": "true"})
            if r.ok:
                return True
            print("telegram said", r.status_code, flush=True)
        except Exception as e:
            print("telegram send failed:", type(e).__name__, flush=True)   # never print the URL: it holds the token
        time.sleep(3)
    return False


if __name__ == "__main__":
    say(" ".join(sys.argv[1:]))
