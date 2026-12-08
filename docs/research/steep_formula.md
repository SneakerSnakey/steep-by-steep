# Steep-time formula: research and draft

2026-11-25. Draft for approval before the spec.

## What the sources agree on

- Gongfu uses about 3–8 g of leaf per 100 ml.
- First steeps run about 5–30 s, and each steep adds about 5–20 s.
- Temperature and time trade off: hotter water means a shorter steep for a similar taste, cooler water a longer one.
- Per-type values differ between sources, so the numbers below are starting points, not fixed facts.

Sources: [Wikipedia: Gongfu tea](https://en.wikipedia.org/wiki/Gongfu_tea), [Steep Atlas](https://steepatlas.com/learn/gongfu-brewing/), [gongfutea.co](https://gongfutea.co/how-to-drink/chinese-tea-brewing-temperature-guide/), [Touzenko cheat sheet](https://www.touzenko.com/the-gongfu-tea-cheat-sheet-a-quick-reference-for-beginners/), [Mei Leaf on leaf ratio](https://meileaf.com/article/basics-of-brewing-leaf-to-water-ratio/).

No source gives an exact rule for how much leaf or temperature should change the time. The two factors below are our own model, to tune by tasting.

## Base values per tea (at 5 g per 100 ml, at the tea's ideal temperature)

| Tea | Ideal °C | First steep | Added per steep |
|---|---|---|---|
| Green | 80 | 15 s | +5 s |
| Yellow | 85 | 15 s | +5 s |
| White | 80 | 28 s | +14 s |
| Light oolong | 95 | 15 s | +5 s |
| Dark oolong | 100 | 10 s | +5 s |
| Red | 90 | 10 s | +5 s |
| Sheng pu-erh | 95 | 10 s | +5 s |
| Shu pu-erh | 100 | 15 s | +5 s |

## The formula

```
steep time = (first + added × (steep number − 1))
             × leaf factor
             × temperature factor

leaf factor        = 5 ÷ (grams ÷ ml × 100)      more leaf per ml → shorter
temperature factor = 0.85 ^ ((your °C − ideal °C) ÷ 5)   each 5° hotter → 15% shorter, each 5° cooler → about 18% longer

rounded to whole seconds, never under 3 s; no upper limit on steeps
```

"500 ml or more" counts as 500 ml.

## Example times (steeps 1, 2, 3, 4 and 8, in seconds)

**Default setup: 6 g, 250 ml, 90 °C**

| Tea | 1 | 2 | 3 | 4 | 8 |
|---|---|---|---|---|---|
| Green | 23 | 30 | 38 | 45 | 75 |
| Yellow | 27 | 35 | 44 | 53 | 89 |
| White | 42 | 63 | 84 | 105 | 190 |
| Light oolong | 37 | 49 | 61 | 74 | 123 |
| Dark oolong | 29 | 43 | 58 | 72 | 130 |
| Red | 21 | 31 | 42 | 52 | 94 |
| Sheng pu-erh | 25 | 37 | 49 | 61 | 110 |
| Shu pu-erh | 43 | 58 | 72 | 87 | 144 |

**Gongfu gaiwan: 6 g, 100 ml, 95 °C**

| Tea | 1 | 2 | 3 | 4 | 8 |
|---|---|---|---|---|---|
| Green | 8 | 10 | 13 | 15 | 26 |
| Yellow | 9 | 12 | 15 | 18 | 30 |
| White | 14 | 21 | 29 | 36 | 64 |
| Light oolong | 12 | 17 | 21 | 25 | 42 |
| Dark oolong | 10 | 15 | 20 | 25 | 44 |
| Red | 7 | 11 | 14 | 18 | 32 |
| Sheng pu-erh | 8 | 12 | 17 | 21 | 38 |
| Shu pu-erh | 15 | 20 | 25 | 29 | 49 |

## Changes after tasting

- 2026-12-08: white tea's ideal moved from 90 °C to 80 °C (young white tea and silver needle are usually brewed at 70–80 °C; 90 °C is closer to aged white tea). Base raised to 28 s + 14 s so the times at 80 °C stay what they were.
