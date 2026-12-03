#!/usr/bin/env python3
"""Transcribe audio/video to word-level JSON using faster-whisper (CPU).

Usage: .venv/bin/python tools/transcribe.py INPUT -o OUT.json --prompt "Names, jargon" [--model large-v3-turbo] [--language en]
Defaults to English: auto-detect read this speaker's English as Marathi. Trailing silence is skipped because
it made Turbo crash in word alignment and invent text. Output times are in seconds.
"""
import argparse, json, re, subprocess, time
from pathlib import Path
from faster_whisper import WhisperModel

p = argparse.ArgumentParser()
p.add_argument("input")
p.add_argument("-o", "--output", required=True)
p.add_argument("--model", default="large-v3-turbo")
p.add_argument("--language", default="en")
p.add_argument("--prompt", default=None, help="Names/jargon to bias recognition towards")
a = p.parse_args()


def speech_end(path):
    """End of the file's last sound, or None when it doesn't end in silence."""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-vn", "-af", "silencedetect=n=-40dB:d=0.3", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    events = re.findall(r"silence_(start|end): ([\d.]+)", log)
    return float(events[-1][1]) if events and events[-1][0] == "start" else None


t0 = time.time()
end = speech_end(a.input)
model = WhisperModel(a.model, device="cpu", compute_type="int8")
segments, info = model.transcribe(
    a.input, language=a.language, word_timestamps=True, vad_filter=True,
    initial_prompt=a.prompt, condition_on_previous_text=False,
    clip_timestamps=f"0,{end + 0.1}" if end else "0",
)
out = {"language": info.language, "language_probability": round(info.language_probability, 3),
       "duration": round(info.duration, 3), "model": a.model, "segments": []}
for s in segments:
    out["segments"].append({
        "start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(),
        "words": [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3),
                   "probability": round(w.probability, 3)} for w in (s.words or [])],
    })
Path(a.output).parent.mkdir(parents=True, exist_ok=True)
Path(a.output).write_text(json.dumps(out, indent=1, ensure_ascii=False))
took = time.time() - t0
print(f"{a.input}: {info.duration:.1f}s audio, lang={info.language}, took {took:.1f}s "
      f"({info.duration / took:.2f}x realtime) -> {a.output}")
