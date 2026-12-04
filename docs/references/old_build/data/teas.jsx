// Tea info, built into the app. Values from docs/research/steep_formula.md
// (base values are at 5 g per 100 ml, at the tea's ideal temperature).
// `leaf` is the small ink silhouette, drawn in a 32 x 32 box.

export const TEAS = [
  {
    id: 'green',
    name: 'green tea',
    short: 'green tea',
    ideal: 80,
    first: 15,
    added: 5,
    // long, slim, pointed leaf
    leaf: (
      <>
        <path d="M5 27 C 9 15, 18 7, 28 4 C 25 14, 17 23, 5 27 Z" />
        <path d="M5 27 L 22 10" fill="none" strokeWidth="1" stroke="var(--steep-bg, #1D4A60)" />
      </>
    ),
  },
  {
    id: 'yellow',
    name: 'yellow tea',
    short: 'yellow tea',
    ideal: 85,
    first: 15,
    added: 5,
    // a bud with one small leaf
    leaf: (
      <>
        <path d="M14 28 C 10 20, 11 10, 16 3 C 21 10, 21 20, 16 28 Z" />
        <path d="M17 24 C 21 22, 26 18, 28 12 C 23 13, 19 17, 17 24 Z" />
      </>
    ),
  },
  {
    id: 'white',
    name: 'white tea',
    short: 'white tea',
    ideal: 90,
    first: 20,
    added: 10,
    // silver needle: a fuzzy bud
    leaf: (
      <>
        <path d="M12 30 C 8 21, 10 10, 17 2 C 21 11, 20 22, 12 30 Z" />
        <path
          d="M9 18 l-2.5 -0.5 M10 12 l-2 -1.5 M20.5 15 l2.5 -0.5 M19.5 21 l2.5 0.5"
          fill="none"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </>
    ),
  },
  {
    id: 'light-oolong',
    name: 'light oolong',
    short: 'light oolong',
    ideal: 95,
    first: 15,
    added: 5,
    // a tightly rolled ball
    leaf: (
      <>
        <circle cx="16" cy="17" r="10" />
        <path
          d="M10 16 C 12 11, 20 11, 21 16 C 22 20, 15 22, 14 18"
          fill="none"
          strokeWidth="1.4"
          stroke="var(--steep-bg, #1D4A60)"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    id: 'dark-oolong',
    name: 'dark oolong',
    short: 'dark oolong',
    ideal: 100,
    first: 10,
    added: 5,
    // a long twisted strip
    leaf: (
      <path
        d="M3 24 C 8 18, 11 26, 16 18 C 20 11, 24 16, 29 7"
        fill="none"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    ),
  },
  {
    id: 'red',
    name: 'red tea',
    short: 'red tea',
    ideal: 90,
    first: 10,
    added: 5,
    // thin wiry curls
    leaf: (
      <path
        d="M4 26 C 8 20, 6 14, 11 12 C 15 10, 14 18, 18 16 C 23 13, 19 6, 25 5 M14 27 C 18 24, 22 26, 27 20"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    ),
  },
  {
    id: 'sheng',
    name: 'sheng pu-erh',
    short: 'sheng pu-erh',
    ideal: 95,
    first: 10,
    added: 5,
    // a big broad leaf with veins
    leaf: (
      <>
        <path d="M4 28 C 3 15, 12 5, 28 3 C 28 18, 19 28, 4 28 Z" />
        <path
          d="M5 27 L 24 8 M11 21 L 10 14 M11 21 L 18 21 M17 15 L 16 9 M17 15 L 23 15"
          fill="none"
          strokeWidth="1.2"
          stroke="var(--steep-bg, #1D4A60)"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    id: 'shu',
    name: 'shu pu-erh',
    short: 'shu pu-erh',
    ideal: 100,
    first: 15,
    added: 5,
    // a piece of pressed cake
    leaf: (
      <>
        <path d="M4 20 L 9 7 L 26 5 L 29 19 L 18 28 Z" />
        <path
          d="M11 13 h0.1 M17 10 h0.1 M22 14 h0.1 M14 19 h0.1 M20 21 h0.1 M10 22 h0.1"
          fill="none"
          strokeWidth="2.2"
          stroke="var(--steep-bg, #1D4A60)"
          strokeLinecap="round"
        />
      </>
    ),
  },
]

export const teaById = (id) => TEAS.find((t) => t.id === id) ?? null

// Steep blues, darkest first (DESIGN.md).
export const BLUES = [
  '#1D4A60',
  '#224B71',
  '#264D81',
  '#2B4E92',
  '#2F53A0',
  '#335CAC',
  '#3864B7',
  '#3C6DC3',
]

// Blue for a steep number. Steep 0 (nothing poured yet) shares steep 1's blue.
// After steep 8 the screen stays at the field-sky blue.
export const blueFor = (steep) => BLUES[Math.min(Math.max(steep, 1), 8) - 1]

// Setup slider values
export const GRAMS = Array.from({ length: 13 }, (_, i) => 3 + i) // 3..15
export const MLS = [...Array.from({ length: 25 }, (_, i) => 60 + i * 10), 350, 400, 450, 500] // 60..300, 350..500
export const TEMPS = Array.from({ length: 7 }, (_, i) => 70 + i * 5) // 70..100

export const DEFAULT_SETUP = { grams: 6, ml: 150, temp: 90 }

export const mlLabel = (ml) => (ml >= 500 ? '500 ml or more' : `${ml} ml`)
