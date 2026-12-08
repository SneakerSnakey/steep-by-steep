import { describe, expect, test } from 'vitest'
import { brewCheck, leafLevel, tempLevel } from './brew'
import { teaById } from '@/data/teas'
import { canPour, initialState, reduce } from './session'

const green = teaById('green') // ideal 80 °C
const shu = teaById('shu') // ideal 100 °C

describe('brew check levels', () => {
  test('temperature: perfect within 5°, good within 10°, issues at 15° off, ruins at 20° or more', () => {
    expect([80, 85, 75].map((t) => tempLevel(t, 80))).toEqual(['perfect', 'perfect', 'perfect'])
    expect([90, 70].map((t) => tempLevel(t, 80))).toEqual(['good', 'good'])
    expect(tempLevel(95, 80)).toBe('issues')
    expect(tempLevel(100, 80)).toBe('ruins')
    expect(tempLevel(70, 100)).toBe('ruins')
  })

  test('leaf per 100 ml: perfect 4–7 g, good 3–8 g, issues 2–3 or 8–10 g, ruins under 2 or over 10 g', () => {
    expect([4, 5, 7].map(leafLevel)).toEqual(['perfect', 'perfect', 'perfect'])
    expect([3, 3.5, 7.5, 8].map(leafLevel)).toEqual(['good', 'good', 'good', 'good'])
    expect([2, 2.5, 9, 10].map(leafLevel)).toEqual(['issues', 'issues', 'issues', 'issues'])
    expect([1.9, 0.6, 10.1, 25].map(leafLevel)).toEqual(['ruins', 'ruins', 'ruins', 'ruins'])
  })

  test('the worse of temperature and leaf sets the level', () => {
    // perfect temperature, 9 g per 100 ml (issues) -> issues
    expect(brewCheck(green, { grams: 9, ml: 100, temp: 80 }).level).toBe('issues')
    // good temperature, perfect leaf -> good
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 90 }).level).toBe('good')
    // ruins temperature, good leaf -> ruins
    expect(brewCheck(green, { grams: 3, ml: 100, temp: 100 }).level).toBe('ruins')
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 80 })).toEqual({ level: 'perfect', fill: 0, note: null })
  })

  test('green tea at 100 °C ruins the tea, with the note from the spec', () => {
    const c = brewCheck(green, { grams: 6, ml: 100, temp: 100 })
    expect(c.level).toBe('ruins')
    expect(c.note).toBe('100° will burn green tea, so try 80°')
  })

  test('the red dot fills a third, two thirds, then full', () => {
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 90 }).fill).toBe(1)
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 95 }).fill).toBe(2)
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 100 }).fill).toBe(3)
  })

  test('notes say what is off and what to try', () => {
    expect(brewCheck(shu, { grams: 6, ml: 100, temp: 80 }).note).toBe("80° won't open up shu pu-erh, so try 100°")
    expect(brewCheck(green, { grams: 6, ml: 100, temp: 90 }).note).toBe('90° is a touch hot for green tea, 80° is best')
    expect(brewCheck(green, { grams: 15, ml: 100, temp: 80 }).note).toBe('15 g will make 100 ml bitter, so try 5 g')
    expect(brewCheck(green, { grams: 3, ml: 200, temp: 80 }).note).toBe('3 g in 200 ml will taste like water, so try 10 g')
    expect(brewCheck(green, { grams: 3, ml: 150, temp: 80 }).note).toBe('3 g is too little leaf for 150 ml, so try 8 g')
    // "500 ml or more" counts as 500 ml, and at 15 g the slider can't go higher
    expect(brewCheck(green, { grams: 15, ml: 500, temp: 80 }).note).toBe('15 g is a little light for 500 ml, so try less water')
  })

  test('when temperature and leaf are equally off, the note names both fixes', () => {
    // green tea, 3 g in 300 ml (1 g per 100 ml: ruins) at 100 °C (ruins)
    const c = brewCheck(green, { grams: 3, ml: 300, temp: 100 })
    expect(c.level).toBe('ruins')
    expect(c.note).toBe('100° and 3 g are both off for green tea, so try 80° and 15 g')
    // following it fixes both
    expect(brewCheck(green, { grams: 15, ml: 300, temp: 80 }).level).toBe('perfect')
  })

  test('no dot before a tea is picked', () => {
    expect(brewCheck(null, { grams: 6, ml: 100, temp: 100 })).toEqual({ level: null, fill: 0, note: null })
  })

  test('Pour always works, even when it ruins the tea', () => {
    let s = initialState({ grams: 6, ml: 100, temp: 100 })
    s = reduce(s, { type: 'pickTea', teaId: 'green' })
    expect(brewCheck(green, s.setup).level).toBe('ruins')
    expect(canPour(s)).toBe(true)
    expect(reduce(s, { type: 'pour', now: 0 }).steep).toBe(1)
  })
})
