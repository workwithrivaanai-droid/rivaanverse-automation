> RETIRED 2026-12-09: replaced by edit-style-v5.md. Do not use this look; kept only as history.

> **SUPERSEDED for the look on 2026-12-06 by `edit-style-v4-glass.md`** (glass panels, no gradients/glows, REAL page crops in glass

> **2026-12-07 sound override (study + user rule; pipeline/build_prompt.md step 5 wins):** soft swishes/thuds/risers only, NO pops/ticks/taps/clicks; about 45-80 effects/min, short (~150 ms), about 18 dB under the voice (user: 18-24); a sound on about one visual change in three, landing on cuts and logo/panel entries; bed 12-20 dB under. Gate: edit_check.py.
> browser windows are now REQUIRED, voice-timed micro-motion). Where this file disagrees (e.g. "never a raw web screenshot",
> gradients, premium.tsx panels), v4 wins. Pacing, punch-ins, captions and sound rules below still apply.

# Premium edit style v3 (LOCKED 2026-12-05)

Code: `editor/src/kit/premium.tsx` (all pieces + rules in its header) and `editor/templates/PresenterReelV3.template.tsx`.
Built from a frame-by-frame study of 3 premium reference reels and a measurement of their sound (voice and background
separated). This file overrides older look/sound notes in heygen-presenter.md, sound-design.md and brand-rules.md.

## Look
- Accent RED (#FF4048 text/highlights, #C8101C filled badges). No pink anywhere (reel and cover).
- Near-black ground, faint dot grid, soft red glow behind the current panel.
- Section headline: white bold sans line + red italic serif line, held for the whole section.
- ONE clean UI panel at a time: dark surface, thin light border, glow. Content rebuilt as clean UI (stat rows, article card
  with a red highlighter on the quoted phrase, counters, numbered "01/02" list, bars, real photos, real logos with a source
  row). Never a raw web screenshot (breadcrumbs, URLs, link chips, page clutter).
- Presenter card at the bottom (top 1405 px); the card edge sits at eye level, so the head rises above the card.
  `tools/presenter_geom.py` measures the head in each HeyGen render.
- One caption word at a time just above the head; key words red.
- Full-screen punch-ins (head, chest, hands) every 6-10 s.

## Pace
- Pauses cut (`tools/cut_pauses.py`): at most 2 pauses > 0.35 s per minute; every jump cut hidden by a visual change.
- A build step in the top half every 1-1.5 s.

## Sound (measured from the references)
- Music: deep bass bed (85-95% of the energy under 120 Hz), about 14-15 dB under the voice, all the way.
  `brand/music/bed_deep_pulse.mp3`.
- Effects: soft warm swishes (0.8-1.2 kHz, 0.1-0.2 s soft attack, about 0.2 s long), 60-80 per minute, about 6 dB under the
  voice. `brand/sfx/soft/`. Never loud clicks/pops/ticks ("tak tak"), and no heavy booms.

## Gate (`tools/edit_check.py`, reference ranges)
top-half changes >= 85/min, moving >= 50%, mostly-empty <= 31%, pauses <= 2/min, -14 LUFS, TP <= -1, music bed -17..-12 dB
vs voice, 50-95 effects/min at -12..-2 dB vs voice, effect brightness <= 1.6 kHz, zero harsh clicks.
