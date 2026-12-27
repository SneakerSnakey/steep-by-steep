---
name: Steep by steep
colors:
  paper-fresh: "#C9B79A"    # steep 1 of every new tea
  paper-aged: "#B69C75"     # steep 8 and after
  ink: "#1B1714"            # sumi black
  ink-muted: "#1B171488"    # ink at about half strength
  slip: "#C2AC8D"           # buttons: the paper under it mixed with 10% stain, worn darker edges
  wear: "#6E4F28"           # scratches and age spots
  stain: "#7A4A1C"          # cup rings and worn edges
  seal: "#B4302A"           # red seal: warnings only
typography:
  words: "Yuji Boku"              # tea name, button words, "Steep by steep"
  numbers: "Nanum Brush Script"   # slider values, timer, and every letter g
  tea-name: 44px
  words-small: 22px
  numbers-small: 26px
  timer: 72px
styles:
  calligraphy: "the main one: everything in this file up to 'Water and night'"
  water: { paper: "#DBE6DF", ink: "#0F211D", type: "Hanken Grotesk" }
  night: { paper: "#0C1110", ink: "#ECE6D8", type: "Newsreader for names and numbers, Hanken Grotesk for the rest" }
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
- **Ink:** the gaiwan, the "Pick your tea" title, the tea list's leaves and names, slider values, the timer, every button's word or ✕ on its slip, and the slider lines and thumbs. Never used as a background, except the ink in water that spreads while the tea steeps, and the pour-off alert's brief ink wash.
- **Ink-muted:** both words of the tea name and a calligraphy text's meaning. The tea name stays quiet so the buttons lead.
- **Slip:** only for buttons. Always the paper's own color mixed with 10% stain (#C2AC8D on fresh paper), with the same fine grain as the paper and worn, darker edges like the paper's own, so slips age with the paper steep by steep. Each button sits on a slip: a small torn piece of slightly darker paper laid on the main paper, with ragged edges and a slight tilt. Never for the tea name, notes or any text you can't tap.
- **Wear and stain:** only for the paper's own marks (scratches, age spots, cup rings, darker worn edges) and the slips' tint and worn edges. Stain is also the tea inside the gaiwan, pale when it's poured and darker as it steeps, and the pale moons on the tea scroll. Never for text or the brush strokes.
- **Seal (red):** only for the brew check's warning: 小心 ("be careful") in brush characters next to its note line (like "100° will burn green tea, so try 80°"). Half-strength red when the brew is good (not critical, but not normal), full red at issues (bad, but you can try), and a red seal stamp with paper-colored characters when it ruins the tea. Nothing when the brew is perfect. The note's words are ink at about 70% and its numbers full ink, so the values stand out. Never for decoration, buttons, the tea name or normal text.
- **Pour-off alert:** at 0, the gaiwan tips toward a small brushed tea bowl beside it and pours a stream of brush characters (茶 tea, 香 aroma, 清 clear, 和 harmony, 静 calm, 水 water) with ink drops between them into the bowl, while a soft ink wash darkens the whole paper to about 40% and clears, twice. Ink only, no new color.
- No other colors.

## Typography

Two brush fonts. Yuji Boku for words: formal Japanese ink brush. Nanum Brush Script for every number, because Yuji Boku's "1" looks like a "7"; it also replaces every letter "g" inside Yuji Boku text. Normal sentence case, never all caps. Bold (a slightly heavier stroke) only for the "Pick your tea" title and the slider amounts; everything else is regular. Nothing smaller than 22px. On laptop (1024px and wider) sizes go up: tea name 72, words 38, numbers 44, timer 200. A laptop window under 760px tall goes one step down (tea name 56, words 30, numbers 34) so the setup never overlaps.

## Shapes and texture

- **The paper (B1):** fine grain, faint hairline scratches, and slightly darker worn edges. With each steep: the color yellows, more scratches and small age spots appear, the edges darken a little, and a tea cup ring is added every couple of steeps (five by steep 8). Cup rings sit only on empty paper, never touching the gaiwan, its pour-off bowl, the calligraphy or the words: a ring next to the gaiwan reads as part of it.
- **The gaiwan (Z1):** brush strokes that swell in the middle and thin to a point at both ends, with a dry, slightly ragged edge. A closed lid sitting inside a rim that flares out past it on both sides, a bowl that sinks deeper on the left than the right, a small knob and a small foot. Two thin cuts where the brush lifted: through the lid's right shoulder and the bowl's right side.
- **Buttons (slips):** every button is its word, or the brushed ✕, in ink on a slip.
  - "change tea" (setting up) and "discard steep" (steeping) sit under the tea name, on a slip that runs off the left edge of the screen, tilted about 1.5° so it rises slightly to the right.
  - "mute" / "unmute" sits on a slip off the right edge, from the first Pour on: under the ✕ on phone, bottom right on laptop.
  - "finish" is a small brushed ✕ on a slip that runs off the right edge, top right, tilted the other way. It shows only between steeps.
  - "Pour" always says how long the coming steep is, like "Pour 13 s". While setting up it sits on a slip right under the sliders; between steeps, under the gaiwan. "tap to brew" sits under the gaiwan.
  - Choosing the style: three small round windows at the bottom of the start screen (bottom right on laptop), each showing a real piece of that style's ground. The one you're in has a ring and its name under it: "Calligraphy", "Water" or "Night". They have the same size, place and type (Hanken Grotesk, 16px) in every style; only the ring and name take the style's ink. This is the one place where the calligraphy style uses plain type.
  - The start screen's gaiwan and button stand in the same place in every style, and the button always says "tap to brew". Between steeps the button always says "Pour" with its seconds.
  - The gaiwan itself can be tapped only when that does something: on the start screen and when you can pour. Never on the tea list.
  - The tea list has no slips: the teas are written on a scroll, and everything on the scroll can be tapped.
- **The tea scroll:** the tea list is a torn cloth banner on an ink rod with a knob at each end. It hangs on five loops and sags between them. The cloth is flat, the paper's color lightened a little with 6% stain and the paper's grain, with no shadow. Its torn sides, the torn point at the bottom and four worn holes are outlined in brush ink, and the paper shows through the holes. The teas are one column. Each leaf sits on a full moon of pale tea (34% stain, no outline), with its name on the same line, so it's always clear which name belongs to which leaf. Leaves and names are in ink. Moons, leaves and names are drawn only on the cloth: they never touch a tear or a hole, or reach the background. It's the only scroll in the app.
- No boxes, cards, borders, drop shadows or rounded corners. Everything else sits straight on the paper, and a slip is paper on paper, not a box.
- Sliders are a thin ink line with one brush stroke painted over it up to a round blot of ink. The stroke gets thicker as the value grows.
- While you set up, the gaiwan is dry: the leaves show the grams and its size follows the ml. No water, steam or tea color anywhere before Pour, in any style. The lid is lifted.

- **Wide screens:** the paper and the ink fill any screen, but everything on them stays within 1280px in the middle. There, the slips at the sides lie on the paper instead of running off its edge.

## Icons

None. The gaiwan, the tea leaf silhouettes and the words carry everything. Leaf silhouettes and the finish ✕ are drawn in the same tapered brush.

## Motion

Ink and water move; paper doesn't. Everything glides from one place to the next, nothing just appears.

- The gaiwan paints itself stroke by stroke, left to right, on the start screen. After that it's one object that never leaves: it glides and resizes from screen to screen.
- On the start screen, a second after the gaiwan has painted itself, a tap anywhere works like a tap on it.
- A tap on it spreads one thin ring of ink across the paper as the tea list opens.
- Words come in from slightly below and out of a soft blur, like ink settling.
- The tea list: the banner comes in from the left edge as a dark ink bar, rolled up. It waits a moment, then lets go: the roll falls open fast, thinner as it unrolls, the torn point drops, and the cloth stretches and swings until it settles. It never fades in. Teas can be tapped as soon as they show.
- Picking a tea: its ink leaves the scroll and only its moon stays. The two words of its name glide to the top left and become the tea name. Its leaf turns into as many leaves as the grams, which fly one by one over the rim into the open gaiwan. Every leaf that lands stays: it lies where it fell, then drifts in the water, and never fades or swaps places. Meanwhile the banner rolls back up into its dark bar, which leaves to the left.
- Setting up: the slider's stroke follows the finger and bends a little, then settles. Leaves drop in and land on the others, and the gaiwan grows or shrinks, as the values change. The leaves inside are the picked tea's own shape. A changed amount rolls up or down.
- Pour: the lid slides aside and the water falls in one brush stroke, then the lid closes. The timer counts from the tap and appears once the water is in.
- **Ink in water** is the countdown: while the tea steeps, ink spreads slowly from the gaiwan and has filled the whole screen at 0. It stays light enough to read every word on it. Meanwhile the leaves drift and the tea darkens.
- The paper ages second by second through each steep, never a jump.
- On phone, while the tea steeps, the gaiwan settles to the bottom of the screen like a tea table, and the calligraphy hangs above it, sized to fit the space.
- While the tea steeps, one calligraphy piece writes itself on the right, in ink at about 70% so it stands out from the ink in the water. Drawings paint stroke by stroke over the whole steep, finishing just before 0, and never stop breathing: plants sway from the root, water bobs, air drifts. Texts soak into the paper one character about every second, top to bottom and right to left, then stay. At 0, after the pour-off, a text's meaning fades in centred under it in ink-muted words; drawings have no words. Characters come from Yuji Boku.
- The leaves have weight. In the water they drift. At 0, as the gaiwan tips, they slide down to the low side, then tumble back to the middle as it returns, and lie perfectly still until the next Pour.
- At 0: the gaiwan tips and empties in 3 seconds, the pour and the ink wash play together with one soft bell, and the ink in the water clears.
- Slow and calm: only the slider's stroke may bend, and nothing bounces.
- With "reduce motion" on, the ink still spreads as the countdown, and the pour-off at 0 still plays, but nothing else drifts, bends or blurs.

## Sound

All made in the browser, no sound files. Water is quiet and heard only twice: 1.5 seconds as it falls in after Pour, and 1.5 seconds as it pours off at 0, together with one soft bell. From the first Pour until the tea is finished, a bird calls every few seconds. The bell is always the loudest. In a hidden tab only the pour-off and the bell play. "mute" silences everything, the bell too, and is remembered.

## Water and night

Two more styles, chosen on the start screen and remembered. A new one opens as a growing circle from the word you tapped. They are the same app: same screens, same rules, same gaiwan, leaves, calligraphy and sounds. Only the ground, the type and the controls change. Calligraphy stays in the gaiwan and the background pieces; everything you read or tap is plain modern type.

- **Water:** clear, pale celadon water with light playing on it. Every tap sends out a ring, and so do landing leaves and falling water. After Pour the tea spreads through the water from the gaiwan and has colored the whole screen at 0, then clears. Each tea has its own color, always light enough for dark words. Amounts are rulers that slide under a fixed needle. Buttons are dark pills.
- **Night:** near darkness, a pale gaiwan and the tea's own warm glow. After Pour, light and steam grow, and a thread of light around the gaiwan burns down to 0. Hotter water makes the light a little warmer while you set up. Amounts are lights on a thread. The main button is a round glow.
- Both: every amount has its label (Leaf, Water, Heat). The timer shows once the water has fallen in. At 0 the tea leaves the rim in one stroke, and the buttons wait until it has run out. "Steep 1" is written at the top, because there's no paper to age.
- Nothing smaller than 15px. No frames around what you touch: the ruler's label is underlined, or the light grows, when you use the keyboard.
- The rules below about slips, paper and brush words are for the calligraphy style.

## Do's and don'ts

- Do put every button on a slip, and nothing else: a slip always means "tap me".
- Don't make the tea name compete with the buttons: it stays in half ink, top left.
- Do keep one drawing on the screen and lots of empty paper around it.
- Do let the paper's age show the steep: nothing writes the steep number.
- Do keep the strokes unfinished: cuts and dry ends are part of the look.
- Don't add a second drawing style: no thin even pen lines, no clean geometric shapes.
- Do save the red seal for warnings, so it means something when it appears.
- Don't add any other accent color, gradient, glow or shadow; the paper's wear marks, the worn edges and the ink in the water are the only shading.
- Don't use emoji, icon sets, white or gray backgrounds, or purple and indigo.
