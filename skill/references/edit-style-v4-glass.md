> RETIRED 2026-12-09: replaced by edit-style-v5.md. Do not use this look; kept only as history.

# Edit style v4: GLASS + MOTION (LOCKED 2026-12-06)

Replaces `edit-style-v3.md` as the look (v3's calm/readable pacing, head-above-card, captions and sound rules still apply).
Code: `editor/src/kit/glass.tsx` (look + MOTION v2 helpers, rules in its header) and `editor/templates/PresenterReelGlass.template.tsx`
(worked example: the 2026-12-06 LocalAI reel, approved: "this looks good we will go with this").
Visual reference: `style-lab/frames/` (s01-s11 explainer scenes, s12-s20 footage scenes, m01/m03 motion strips) and the
generators `style-lab/build_scenes.py` (static situations) + `style-lab/build_motion.py` (voice-timed motion pages).

## Why (the user's words, 2026-12-06)
- "I don't want those gradients and stuff ... it should not look AI-generated, make it glassy inside the cards"
- "you could have used the real GitHub page to show stars"
- "when we render a scene there must be some highlighting or micro animations to attract the user"
- On tilted red stamps: "it spoils our entire branding style ... it could be glassy and come from the bottom ... clean"
- On the Pillowfort footage scenes (s12-s20): "really did a good job ... everything looks good, lock the design"

## Look
- Flat charcoal #0C0C0E + moving film grain. No gradients, glows, dot grid or vignette inside the reel.
- Glass panels: rgba(255,255,255,.06) fill, 1px rgba(255,255,255,.14) rim, blur(26px) saturate(120%) brightness(1.08),
  inset top highlight, dark drop shadow. A faint real logo/still (Ghost) partly behind the glass.
- Headline: Inter 800 white line + Instrument Serif italic line, RED (#E41620) only on the key word.
- Real logos in white mono. Real pages (screenshot crops) inside glass browser windows with the URL in the bar.
- Red only as the spark: thin rims, small dots, markers, rings, underlines, the counted number.

## Motion (every held scene moves at least every ~1 s, on a spoken word)
| Tool | Use |
|---|---|
| Marker | red sweep behind the spoken words of real page text (screen blend keeps text light) |
| camera drift / zoom | slow push on the page; zoom into the element being named (Star button) |
| useCount | 0 -> N exactly on the spoken number (stars 50,700) |
| Pill / PillRow | short facts as clean glass pills rising from below with a de-blur; red rim + dot only for the key one |
| tile micro-loops | typing dots, waveform, progress bar inside feature tiles |
| speed / progress bar | comparisons (CPU -> GPU) |
| Ring + Cursor | cursor glides to the real button and clicks as the ring draws |
| Under | red underline under each build step as it is said |
| Typed | code, terminal commands, CTA keyword letter by letter + bouncing arrow |

NEVER: tilted stamps, solid red blocks on the page, shakes, raw paragraphs, empty panels.

## Footage reels (real product clips; s12-s20)
Hero clip in a glass window; full-bleed clip with a glass caption bar; numbered steps (clip in a window + glass step pill);
zoom + red ring on the real UI element; fine-print/limits card; price + availability card; prompt -> result split.
In Remotion: OffthreadVideo inside Win, cut each clip by timestamp so it shows exactly the moment being said.

## Cover (v2, 2026-12-06)
`pipeline/make_cover.py`: the covers KEEP the dot grid, the red glow behind the head and the logo-colour glow (user: "I wanted
dotted bg ... gradient at back like the old one"); the two tiles are GLASS with white logos; the red box has no glow.

## MOTION v3 addendum (2026-12-08)
A 100-reel study of the reference creator (measured frame by frame) was rebuilt as a benchmark the user approved. Its motion
rules and the new kit pieces (TypeHead, Kicker, In, PushIn, Sheen, FocusList, StrikeList, ClipFan) are in
`editor/src/kit/glass.tsx` (MOTION v3 block) and `pipeline/build_prompt.md` (MOTION v3 rules): hard cuts, entries on the
spoken word in ~0.25 s, slow push-in on graphics, real clips playing inside graphics, key-word captions in white italic serif,
one presenter layer (no seam), clean rooms, and no readable repo link on screen when the CTA is comment-for-link.
