---
name: Tea steep timer
colors:
  steep-1: "#1D4A60"   # start: the orange door's night teal
  steep-2: "#224B71"
  steep-3: "#264D81"
  steep-4: "#2B4E92"
  steep-5: "#2F53A0"   # middle: the dusk blue (worker on the tower)
  steep-6: "#335CAC"
  steep-7: "#3864B7"
  steep-8: "#3C6DC3"   # final: the sky over the field
  ink: "#E8EEF6"
  ink-muted: "rgba(232, 238, 246, 0.55)"
  light: "#FF6A1A"
typography:
  font-family: "Klee One, serif"
  tea-name:
    font-size: 38px
    font-weight: 600
  timer:
    font-size: 72px
    font-weight: 600
  note:
    font-size: 22px
    font-weight: 400
rounded:
  none: 0
spacing:
  edge: 24px
---

# Tea steep timer design

## Overview

A quiet night that slowly turns into day, one steep at a time. Each screen is one calm, painted blue with a single warm glow around the teaware, like the orange door in the dark. While the tea steeps, steam rises with a brushy edge and leaves the screen one step lighter, and a little ink man passes the time. When the steam reaches the top, it's time to pour.

## Colors

- **Steep blues (steep-1 to steep-8):** the full-screen background, one per steep. They go from the door's night teal, through the dusk blue, to the field sky. Steep 1 is the darkest. Each steep moves one step and never skips ahead.
- **Steam:** the next steep's blue, with a leading edge mixed about 22% toward white so you can see it rising. When the steam reaches the top, the screen has turned into the next blue.
- **Light (#FF6A1A):** the only warm color. It's used for the glow around the teaware, the running timer and the soft wash that flashes at pour time, and nowhere else: not for text, lines or decoration.
- **Glow brightness shows the brew check:** bright (perfect), dimmer (good), flickering (issues), out (ruins the tea). Before a tea is picked, the glow is dim. No traffic-light colors.
- **Ink:** the tea name, the tea list, slider values, "Pour", the note, the silhouettes and the little man. Muted ink is for the first word of the tea name, the note, unpicked teas, "change tea", "finish" and "discard steep".

## Typography

Klee One everywhere: relaxed letters that look written by a calm hand, nothing like a work presentation. The tea name and timer are in its bold weight. The tea name is stacked on two lines, with the first word in muted ink and the second in full ink. Text is in normal sentence case, never all caps.

There's no tiny text: nothing smaller than the note size (22px). Besides the tea name and the timer, a screen may show the tea list, the three slider values (grams, ml, °C), the words "Pour", "change tea", "finish" or "discard steep", and at most one note line (like "100° will burn green tea, so try 80°"). The steep number isn't written anywhere: the blue shows it. The app is in English.

## Shapes and texture

- No boxes, cards or rounded corners. Things sit straight on the painted background.
- A soft brush-stroke texture lies over the whole screen, like the painting.
- The glow and the steam's edge are rough and brushy, never clean geometric shapes.
- Teaware is a simple drawing in the painted style. It should match real teaware (a gaiwan or a glass) and read at a glance. The exact drawing gets made during the build.
- Each of the eight teas has a small ink silhouette of its leaf, next to its name in the tea list.
- The little man is a small ink figure in the bottom left, in the same painted style. His 19 activities are drawn without logos.
- Sliders are a thin ink line with a round ink thumb, no track fill or boxes.

## Motion

- Tapping the teaware slides it to the right to make room for the tea list, the way the watch moves aside on the watch site.
- Picking a tea sends its silhouette flying into the teaware, then the sliders fade in.
- The steam rises steadily over the whole steep. At pour time a soft orange wash flashes over the screen twice.
- The little man's activities are slow and meditative, not realistic physics. At pour time he stops and slowly turns toward the teaware.
- Slow and calm only: no bounces, springs or wobbles.

## Icons

None. The glowing teaware, the silhouettes, the little man and the text carry everything.

## Do's and don'ts

- Do keep each screen to the fewest things: the tea name, the teaware, the timer when it's running, the little man while steeping, at most one note, and one glow.
- Don't add small labels, captions or tiny text.
- Do make the glowing teaware the one main tap target, with the word "Pour" beside it so it's obvious at a glance. "change tea", "finish" and "discard steep" are plain muted words, never buttons.
- Do let color show progress: the blue and the steam tell you how far along you are.
- Don't add buttons that look like boxes, pills or outlined rectangles.
- Don't use a second warm color, red, or any color outside the blues, ink and the one orange.
- Don't use white, cream or gray backgrounds, or purple and indigo.
- Don't add decorative gradients, glows or shadows. The steam, the soft glow around the teaware and the pour-time wash are the only exceptions.
- Don't use emoji or icon sets.
