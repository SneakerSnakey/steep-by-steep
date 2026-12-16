---
name: Steep by steep
colors:
  paper-fresh: "#C9B79A"    # steep 1 of every new tea
  paper-aged: "#B69C75"     # steep 8 and after
  ink: "#1B1714"            # sumi black
  ink-muted: "#1B171488"    # ink at about half strength
  wear: "#6E4F28"           # scratches and age spots
  stain: "#7A4A1C"          # cup rings and worn edges
  seal: "#B4302A"           # red seal: warnings only
typography:
  words: "Yuji Boku"              # tea name, "change tea", "Pour", "Steep by steep"
  numbers: "Nanum Brush Script"   # slider values, timer, and every letter g
  tea-name: 44px
  words-small: 22px
  numbers-small: 26px
  timer: 72px
rounded:
  none: 0
spacing:
  edge: 24px
---

# Steep by steep design

## Overview

A sheet of old kraft paper with one gaiwan brushed on it in sumi ink, and lots of quiet empty space around it, like a calligraphy painting of a tea table. The gaiwan paints itself stroke by stroke as if someone is drawing it in front of you. As the session goes on, the paper gets older with every steep; a new tea starts on fresh paper.

## Colors

- **Paper (paper-fresh to paper-aged):** the whole background. Steep 1 of a new tea is paper-fresh; each steep yellows it one even step, reaching paper-aged at steep 8 and staying there. It's the only thing that shows which steep you're on.
- **Ink:** the gaiwan, the tea name's second word, slider values, the timer, "Pour" and the slider lines and thumbs. Never used as a background, except the pour-off alert's brief ink wash.
- **Ink-muted:** a calligraphy text's meaning, the first word of the tea name, "finish" and unpicked teas.
- **Actions:** "change tea", "discard steep" and "tap to brew" are full ink with a short tapered brush stroke under the words. Plain text never gets that stroke, so a tappable word always reads as one.
- **Wear and stain:** only for the paper's own marks (scratches, age spots, cup rings, darker worn edges). Never for text or the drawing.
- **Seal (red):** only for the brew check's warning: 小心 ("be careful") in brush characters next to its note line (like "100° will burn green tea, so try 80°"). Half-strength red when the brew is good (not critical, but not normal), full red at issues (bad, but you can try), and a red seal stamp with paper-colored characters when it ruins the tea. Nothing when the brew is perfect. Never for decoration, buttons, the tea name or normal text.
- **Pour-off alert:** at 0, the gaiwan tips toward a small brushed tea bowl beside it and pours a stream of brush characters (茶 tea, 香 aroma, 清 clear, 和 harmony, 静 calm, 水 water) with ink drops between them into the bowl, while a soft ink wash darkens the whole paper to about 40% and clears, twice. Ink only, no new color.
- No other colors.

## Typography

Two brush fonts. Yuji Boku for words: formal Japanese ink brush. Nanum Brush Script for every number, because Yuji Boku's "1" looks like a "7"; it also replaces every letter "g" inside Yuji Boku text. Normal sentence case, never all caps. Nothing smaller than 22px. On laptop (1024px and wider) sizes go up: tea name 72, words 38, numbers 44, timer 200. A laptop window under 760px tall goes one step down (tea name 56, words 30, numbers 34) so the setup never overlaps.

## Shapes and texture

- **The paper (B1):** fine grain, faint hairline scratches, and slightly darker worn edges. With each steep: the color yellows, more scratches and small age spots appear, the edges darken a little, and a tea cup ring is added every couple of steeps (five by steep 8). Cup rings sit only on empty paper, never touching the gaiwan, its pour-off bowl, the calligraphy or the words: a ring next to the gaiwan reads as part of it.
- **The gaiwan (Z1):** brush strokes that swell in the middle and thin to a point at both ends, with a dry, slightly ragged edge. A closed lid sitting inside a rim that flares out past it on both sides, a bowl that sinks deeper on the left than the right, a small knob and a small foot. Two thin cuts where the brush lifted: through the lid's right shoulder and the bowl's right side.
- No boxes, cards, borders, shadows or rounded corners. Everything sits straight on the paper.
- Sliders are a thin ink line with a small round ink thumb.

## Icons

None. The gaiwan, the tea leaf silhouettes and the words carry everything. Leaf silhouettes are drawn in the same tapered brush.

## Motion

- The gaiwan paints itself stroke by stroke, left to right, on the start screen.
- The paper ages second by second through each steep, never a jump.
- On phone, while the tea steeps, the gaiwan settles to the bottom of the screen like a tea table, and the calligraphy hangs above it, sized to fit the space (slower 0.9 s slide).
- While the tea steeps, one calligraphy piece writes itself in faint ink (about 30%) on the right. Drawings paint stroke by stroke over the whole steep, finishing just before 0. Texts write one character about every second, top to bottom and right to left, then stay. At 0, after the pour-off, a text's meaning fades in centred under it in ink-muted words; drawings have no words. Characters come from Yuji Boku.
- At 0: the pour and the ink wash play together, with one soft bell.
- Slow and calm only: no bounces, springs or wobbles.

## Do's and don'ts

- Do keep one drawing on the screen and lots of empty paper around it.
- Do let the paper's age show the steep: nothing writes the steep number.
- Do keep the strokes unfinished: cuts and dry ends are part of the look.
- Don't add a second drawing style: no thin even pen lines, no clean geometric shapes.
- Do save the red seal for warnings, so it means something when it appears.
- Don't add any other accent color, gradient, glow or shadow; the paper's own wear marks are the only shading.
- Don't use emoji, icon sets, white or gray backgrounds, or purple and indigo.
