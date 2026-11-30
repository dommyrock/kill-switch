# Visual language (from the "Moonlight Maze" thumbnail that inspired this)

Keep: the frame, palette and motion. Drop: the centered CRT computer and the big title.

| element | thumbnail | how it maps to our views |
|---|---|---|
| background | near-black `#0a0a0a`, faint horizontal scanlines, slight vignette | page base; scanlines as a 2px repeating-linear-gradient at ~4% opacity |
| signal color | saturated CRT red `#e0201b` → hot core `#ff3b30`, bloom/glow | edges, selected node, tier S; glow = `drop-shadow(0 0 6px #e0201b88)` |
| lines | **dashed**, radiating from a center, slightly bent at a ring (two-segment polylines) | graph edges: dashed for derived links, solid for explicit relations; radial layout around a focused attack |
| labels | pixel / bitmap monospace, light grey `#cfcfcf`, small, at the line ends; repeated labels fade toward the bottom | node labels (actors, targets, domains); fading = lower confidence / older |
| depth | labels at the edge are dimmer and blurred | distance from focus → opacity + blur |
| title | chunky pixel display face, white with dark offset | tier badges / attack name in detail panel only |

Font candidates (Google Fonts): `VT323`, `Silkscreen` (display), `IBM Plex Mono` (body/data).

Severity ramp (single hue, red family, so the whole UI stays "one signal on black"):
S `#ff2a1f` · A `#c81e17` · B `#8a1a14` · C `#4d1612`, plus grey `#5a5a5a` for unknown.

Core view idea: **radial "maze"** — pick an attack, it sits in the void at center; dashed red lines
radiate to its actors / tools / CVEs / targeted countries (labelled like the `.gov/.mil` domains),
and second-ring lines reach other attacks that share them. Data: `dist/graph.json`.
