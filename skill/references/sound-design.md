> SUPERSEDED in part (2026-12-05): look, accent color and sound now follow `edit-style-v3.md` (red, head above the card, clean UI panels, soft swishes, deep bass bed).

> **2026-12-07 sound override (study + user rule; pipeline/build_prompt.md step 5 wins):** soft swishes/thuds/risers only, NO pops/ticks/taps/clicks; about 45-80 effects/min, short (~150 ms), about 18 dB under the voice (user: 18-24); a sound on about one visual change in three, landing on cuts and logo/panel entries; bed 12-20 dB under. Gate: edit_check.py.

# Sound design for reels (Stage 5)

Based on the user's reference video (AV Video School, 2026-11-23): "Claude can make the animation, but it can't hear, so it fakes the sound effects. Give it real sounds instead." It names three tools. We use two of them, and the user picks the music.

| Tool | Status | Use |
|---|---|---|
| **Openverse** (WordPress/openverse, MIT) | API, no install | Search real recorded sounds and music with clear licences |
| **Earshot** (Leonxlnx/earshot, MIT) | `(kept outside this repo)` (installed 2026-11-23, with the listening models) | Render real-recording-based SFX from words; **listen** to a mix and report events, beats and sync |
| Real SFX (Clipwing/skills) | **Not installed**: the repo has no licence, and it needs your own sound library | Its idea (sounds on exact frames, then a critique) is covered by Openverse + Earshot |

## 1. Music: the user picks it

Ask the user for the track, or offer 2-3 options:
```bash
curl -s "https://api.openverse.org/v1/audio/?q=dark+cinematic+documentary&license_type=commercial&category=music&page_size=10"
```
Each result has `title`, `license` and `license_version` (cc0 / by / by-sa), `duration` (ms), `url` (mp3) and `creator`. **CC0** needs no credit. **CC BY** needs "Music: <title> by <creator> (CC BY)" in the caption. Never use NC or ND licences. Save the music to `public/<slug>/music/`.

Beats: run `.earshot-venv/bin/earshot timeline public/<slug>/music/track.mp3` (it lists beats and sections) and line the big visual cuts up with beats.

## 2. SFX

**Openverse** (real recordings, mostly from Freesound):
```bash
curl -s -A "rivaanverse-reel/1.0" "https://api.openverse.org/v1/audio/?q=whoosh&license_type=commercial&page_size=20"
```
Tested 2026-11-23: 240 commercial-use whooshes, most CC0, 0.4-3 s, mp3 from cdn.freesound.org. Prefer CC0.

**Earshot** (rendered from public-domain recordings; "every sound it makes is yours to use"):
```bash
E=(kept outside this repo)
$E make "a fast cinematic whoosh for a scene transition" -o public/<slug>/sfx/whoosh.wav
$E make "a heavy impact hit for a title slam" -o public/<slug>/sfx/hit.wav
$E make "a rubber stamp thud" -o public/<slug>/sfx/stamp.wav
$E sounds            # the catalogue (922 designs)
$E build ...         # anything the catalogue lacks, from recorded parts
```

Log every sound in `work/<slug>_sound.md`: file, source (Openverse URL or Earshot design), licence, credit if needed.

## 3. Placement rules

- Each sound goes on the **exact frame** of its visual event. A whoosh's peak lands **on** the cut, not after it. Earshot reports `peak at X s` for each sound; start the Sequence `peak` seconds **before** the cut.
- **Voice on top:** music sits about 8-10 dB under the voice and ducks while the voice plays. SFX peaks stay below the voice's peaks.
- Use few sounds, well chosen: about one accent per scene change or title slam, not on every caption.
- Don't layer a real sound over a synthesized one for the same event.

## 4. Check by measurement (mandatory before approval)

```bash
$E timeline exports/<file>.mp4          # events, beats, sync offsets per cut, gaps
$E sheet exports/<file>.mp4 -o work/<slug>_sound_sheet.png   # frames + spectrogram + events, to look at
$E realness public/<slug>/sfx/<file>.wav   # real recording vs synthesized
```
- `cut +83 ms near` means the sound landed 83 ms after the cut. Aim for **within ±35 ms (one frame)**, and fix anything marked `near` or `NO HIT` where a hit was intended.
- The voice should be tagged VOICE through the narration; a GAP longer than 0.5 s mid-reel is an accident.
- Loudness: ebur128 on the final mix, -11 to -14 LUFS, peaks at most -1 dBFS.
- Earshot's event *kinds* are guesses (a `?` means weak). The timing and level numbers are measurements. Tell the user which is which, and what still needs their ears.

## Known finding (GTA reel, 2026-11-23)

Earshot's `timeline` on `Nov23-gta-bug-to-billions.mp4` showed the scene whooshes landing **+80 to +97 ms after** the cuts (2-3 frames late), because the Sequence started at the cut and the whoosh's peak comes later. Fix: start each SFX Sequence earlier by its peak time.

## Lessons from the Pally reel (2026-11-23)

- Earshot's first check showed only **7% of cuts landing on a strong accent**: the SFX were buried. Tiny 0.2-0.3 s sounds at 30-50% volume vanish under a -12 LUFS voice. Fix: use fuller real whooshes (Openverse CC0 "Swipe Whoosh" / "Swosh", Earshot `whoosh/deep` for signposts plus `slam/title`), put SFX at 0.8-1.0, and set the voice at 0.82 in the mix. Result: **47% on a strong accent** (chance 11%), 76% within 1 frame, median 15 ms.
- **Final limiter must oversample:** `aresample=192000,alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000`. A plain alimiter let sharp ticks and taps reach +1.8 dBTP after AAC. Target about -13 LUFS integrated, -1.0 dBTP.
- Aim for at least 40% of cuts on a strong accent in `earshot timeline`.
