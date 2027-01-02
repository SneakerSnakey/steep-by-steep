---
name: Steep by steep
colors:
  paper-fresh: "#C9B79A"    # steep 1 of every new tea
  paper-aged: "#B69C75"     # steep 8 and after
  ink: "#1B1714"            # sumi black
  ink-muted: "#1B171488"    # ink at about half strength
  cloth: "#D8C7AC"          # quiet buttons: the paper lightened a little, torn ink outline
  wear: "#6E4F28"           # scratches and age spots
  stain: "#7A4A1C"          # cup rings and worn edges
  seal: "#B4302A"           # red seal: the steep number and brew warnings
typography:
  words: "Yuji Boku"              # tea name, button words, "Steep by steep"
  numbers: "Nanum Brush Script"   # slider values, timer, and every letter g
  tea-name: 44u               # 72u on a wide screen
  words-small: 22u            # 36u
  numbers-small: 28u          # 44u
  timer: 124u                 # 210u, painted digits
styles:
  calligraphy: "the only one you can open: everything in this file up to 'Water and night'"
  water: { paper: "#DBE6DF", ink: "#0F211D", type: "Hanken Grotesk" }
  night: { paper: "#0C1110", ink: "#ECE6D8", type: "Newsreader for names and numbers, Hanken Grotesk for the rest" }
rounded:
  none: 0
spacing:
  unit: "u = 1px on a 390 x 780 phone or a 1280 x 800 laptop; grows and shrinks with the screen"
  edge: 24u
---

# Steep by steep design

## Overview

A sheet of old kraft paper with one gaiwan brushed on it in sumi ink, and lots of quiet empty space around it, like a calligraphy painting of a tea table. The gaiwan paints itself stroke by stroke as if someone is drawing it in front of you. As the session goes on, the paper gets older with every steep; a new tea starts on fresh paper.

## Colors

- **Paper (paper-fresh to paper-aged):** the whole background. Steep 1 of a new tea is paper-fresh; each steep yellows it one even step, reaching paper-aged at steep 8 and staying there. Warm light and shade always drift through it, very slowly and barely visible.
- **Ink:** the gaiwan, the "Pick your tea" title, the tea list's leaves and names, slider values, the timer, your own brush strokes, the words on quiet buttons, the slider lines and thumbs, and the wide stroke under the one next step ("tap to brew", "Pour"), whose word is in light paper color. Never any other background, except the pour-off alert's brief ink wash.
- **Ink-muted:** both words of the tea name and a calligraphy text's meaning. The tea name stays quiet so the buttons lead.
- **Cloth:** only for quiet buttons: the same lightened paper and torn ink outline as the tea banner.
- **Tea:** while a tea steeps its own color flows out through the paper from the gaiwan, glowing where it's thin and deep where it folds over itself. Each color is mixed with a third of paper amber so none of them shouts (`colour` in `src/data/teas.jsx`). Nowhere else.
- **Wear and stain:** only for the paper's own marks (scratches, age spots, cup rings, darker worn edges). Stain is also the tea inside the gaiwan, pale when it's poured and darker as it steeps, and the pale moons on the tea scroll. Never for text or the brush strokes.
- **Seal (red):** two jobs, never on the screen together. While you brew, a small seal with the steep's number (一, 二, 三 ...). While you set up, the brew check's warning: 小心 ("be careful") in brush characters next to its note line (like "100° will burn green tea, so try 80°"). Half-strength red when the brew is good (not critical, but not normal), full red at issues (bad, but you can try), and a red seal stamp with paper-colored characters when it ruins the tea. Nothing when the brew is perfect. The note's words are ink at about 70% and its numbers full ink, so the values stand out. Never for decoration, buttons, the tea name or normal text.
- **Pour-off alert:** at 0, the gaiwan tips toward a small brushed tea bowl beside it and pours a stream of brush characters (茶 tea, 香 aroma, 清 clear, 和 harmony, 静 calm, 水 water) with ink drops between them into the bowl, while a soft ink wash darkens the whole paper to about 40% and clears, twice. Ink only, no new color.
- No other colors.

## Typography

Two brush fonts. Yuji Boku for words: formal Japanese ink brush. Nanum Brush Script for every number, because Yuji Boku's "1" looks like a "7"; it also replaces every letter "g" inside Yuji Boku text. Normal sentence case, never all caps. Bold (a slightly heavier stroke) only for the "Pick your tea" title and the slider amounts; everything else is regular. The timer isn't type: its digits are painted (`src/assets/digits`).

**Sizes follow the screen.** Every size is a number of units (`--u` in `src/index.css`), never pixels. There are two layouts: a tall sheet, drawn at 390 x 780 (phone, tablet held upright), and a wide one, drawn at 1280 x 800 (laptop, big screen, phone on its side). One unit grows or shrinks so the whole sheet fits, so a tablet gets a bigger gaiwan and bigger words, not more empty paper.

## Shapes and texture

- **The paper (B1):** fine grain, faint hairline scratches, and slightly darker worn edges. With each steep: the color yellows, more scratches and small age spots appear, the edges darken a little, and a tea cup ring is added every couple of steeps (five by steep 8). Cup rings sit only on empty paper, never touching the gaiwan, its pour-off bowl, the calligraphy or the words: a ring next to the gaiwan reads as part of it.
- **The gaiwan (Z1):** brush strokes that swell in the middle and thin to a point at both ends, with a dry, slightly ragged edge. A closed lid sitting inside a rim that flares out past it on both sides, a bowl that sinks deeper on the left than the right, a small knob and a small foot. Two thin cuts where the brush lifted: through the lid's right shoulder and the bowl's right side.
- **Buttons:** two kinds (`src/components/buttons.jsx`). **The next step** is light words on one wide stroke of ink that runs dry on its right: there's never more than one on a screen. **Everything else** is a word, or the brushed ✕, in ink on a torn scrap of the banner's cloth with an ink outline. Pressing squeezes the stroke or scrap a little.
  - "change tea" (setting up) and "discard steep" (steeping) sit under the tea name.
  - "mute" / "unmute" sits at the right edge from the first Pour on: under the ✕ on phone, bottom right on laptop. "wipe" is next to it, only when you have drawn something.
  - "finish" is a small brushed ✕, top right. It shows only between steeps.
  - "Pour" always says how long the coming steep is, like "Pour 13 s". While setting up it sits right under the sliders; between steeps, under the gaiwan. "tap to brew" sits under the gaiwan.
  - The gaiwan itself does the same as the button under it, and can be tapped only when that does something: on the start screen and when you can pour. Never on the tea list.
  - The tea list has no buttons on it: the teas are written on a scroll, and everything on the scroll can be tapped.
- **The tea scroll:** the tea list is a torn cloth banner on an ink rod with a knob at each end. It hangs on five loops and sags between them. The cloth is flat, the paper's color lightened a little with 6% stain and the paper's grain, with no shadow. Its torn sides, the torn point at the bottom and three worn holes in it are outlined in brush ink, and the paper shows through the holes. The teas are one column. Each leaf sits on a full moon of pale tea (34% stain, no outline), with its name on the same line, so it's always clear which name belongs to which leaf, and at the end of the line how hot its water should be. Leaves and names are in ink. Moons, leaves and names are drawn only on the cloth: they never touch a tear or a hole, or reach the background. It's the only scroll in the app.
- No boxes, cards, drop shadows or rounded corners. Everything else sits straight on the paper.
- Sliders are a thin ink line with one brush stroke painted over it up to a round blot of ink. The stroke gets thicker as the value grows.
- While you set up, the gaiwan is dry: the leaves show the grams and its size follows the ml. Steam over it shows how hot the water is. No water or tea color anywhere before Pour. The lid is lifted.

- **Wide screens:** the paper and the ink fill any screen, but everything on them stays within 1280 units in the middle.

## Icons

None. The gaiwan, the tea leaf silhouettes and the words carry everything. Leaf silhouettes and the finish ✕ are drawn in the same tapered brush.

## Motion

Ink and water move; paper doesn't. Everything glides from one place to the next, nothing just appears.

- The gaiwan paints itself stroke by stroke, left to right, on the start screen. After that it's one object that never leaves: it glides and resizes from screen to screen.
- **Your own brush:** dragging on bare paper, on any screen, paints a stroke: it swells as it touches down, thins when you hurry, runs dry as it goes and lifts to a point. Strokes lie under every word and stay until "wipe" or the end of the tea. A short tap leaves only a ring.
- A tap on the gaiwan or on bare paper spreads one thin ring of ink. Nothing ever answers a finger or mouse that only moves.
- Words come in from slightly below and out of a soft blur, like ink settling.
- The tea list: the banner comes in from the left edge as a dark ink bar, rolled up. It waits a moment, then lets go: the roll falls open fast, thinner as it unrolls, the torn point drops, and the cloth stretches and swings until it settles. It never fades in. Teas can be tapped as soon as they show.
- Picking a tea: its ink leaves the scroll and only its moon stays. The two words of its name glide to the top left and become the tea name. Its leaf turns into as many leaves as the grams, which fly one by one over the rim into the open gaiwan. Every leaf that lands stays: it lies where it fell, then drifts in the water, and never fades or swaps places. Meanwhile the banner rolls back up into its dark bar, which leaves to the left.
- Setting up: the slider's stroke follows the finger and bends a little, then settles. Leaves drop in and land on the others, and the gaiwan grows or shrinks, as the values change. The leaves inside are the picked tea's own shape. A changed amount rolls up or down.
- Pour: the lid slides aside and the water falls in one brush stroke, then the lid closes. The timer counts from the tap and appears once the water is in.
- **Tea in the paper** is the countdown: while the tea steeps, its color flows out from the gaiwan and has filled the whole screen at 0, then clears. It's always light enough to read every word on it. Meanwhile the leaves drift and the tea darkens.
- **The timer paints itself:** every second the brush writes the new digit stroke by stroke while the old one dries away. Only digits that change are painted. On phone it stands on the left beside the calligraphy, on a wide screen top centre.
- **The steep's seal** is stamped under "discard steep" at every Pour, with the same in words: "steep 3" while it runs, "3 steeps done" between steeps.
- The paper ages second by second through each steep, never a jump.
- On phone, while the tea steeps, the gaiwan settles to the bottom of the screen like a tea table, and the calligraphy hangs above it, sized to fit the space.
- While the tea steeps, one calligraphy piece writes itself on the right, in ink at about 70% so it stands out from the tea in the paper. Drawings paint stroke by stroke over the whole steep, finishing just before 0, and never stop breathing: plants sway from the root, water bobs, air drifts. Texts soak into the paper one character about every second, top to bottom and right to left, then stay. At 0, after the pour-off, a text's meaning fades in centred under it in ink-muted words; drawings have no words. Characters come from Yuji Boku.
- The leaves have weight. In the water they drift. At 0, as the gaiwan tips, they slide down to the low side, then tumble back to the middle as it returns, and lie perfectly still until the next Pour.
- At 0: the gaiwan tips and empties in 3 seconds, the pour and the ink wash play together with one soft bell, and the tea in the paper clears.
- Slow and calm: only the slider's stroke may bend, and nothing bounces.
- With "reduce motion" on, the tea still spreads as the countdown, and the pour-off at 0 still plays, but nothing else drifts, bends or blurs.

## Sound

All made in the browser, no sound files. Water is quiet and heard only twice: 1.5 seconds as it falls in after Pour, and 1.5 seconds as it pours off at 0, together with one soft bell. From the first Pour until the tea is finished, a bird calls every few seconds. The bell is always the loudest. In a hidden tab only the pour-off and the bell play. "mute" silences everything, the bell too, and is remembered.

## Water and night

**Shelved (2027-01-02):** Yehor chose calligraphy as the one look. The code is still in `src/looks/modern.jsx` and `modern.css`, but nothing opens it and nobody keeps it up to date. They were the same app: same screens, same rules, same gaiwan, leaves, calligraphy and sounds. Only the ground, the type and the controls change. Calligraphy stays in the gaiwan and the background pieces; everything you read or tap is plain modern type.

- **Water:** clear, pale celadon water with light playing on it. Every tap sends out a ring, and so do landing leaves and falling water. After Pour the tea spreads through the water from the gaiwan and has colored the whole screen at 0, then clears. Each tea has its own color, always light enough for dark words. Amounts are rulers that slide under a fixed needle. Buttons are dark pills.
- **Night:** near darkness, a pale gaiwan and the tea's own warm glow. After Pour, light and steam grow, and a thread of light around the gaiwan burns down to 0. Hotter water makes the light a little warmer while you set up. Amounts are lights on a thread. The main button is a round glow.
- Both: every amount has its label (Leaf, Water, Heat). The timer shows once the water has fallen in. At 0 the tea leaves the rim in one stroke, and the buttons wait until it has run out. "Steep 1" is written at the top, because there's no paper to age.
- Nothing smaller than 15px. No frames around what you touch: the ruler's label is underlined, or the light grows, when you use the keyboard.

## Do's and don'ts

- Do keep one ink-stroke button per screen: it always means "this is next". Scraps of cloth mean "you can also".
- Don't make the tea name compete with the buttons: it stays in half ink, top left.
- Do keep one drawing on the screen and lots of empty paper around it.
- Do keep the steep screen calm: the timer, the gaiwan and one piece of calligraphy, each in its own place.
- Do change screens by moving the same gaiwan, leaves and words, never by swapping the picture.
- Do keep the strokes unfinished: cuts and dry ends are part of the look.
- Don't add a second drawing style: no thin even pen lines, no clean geometric shapes.
- Do save red for the steep's seal and for warnings.
- Don't add any other accent color, gradient, glow or shadow; the paper's wear marks, its drifting light, the worn edges and the tea in the paper are the only shading.
- Don't use emoji, icon sets, white or gray backgrounds, or purple and indigo.
