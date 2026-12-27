import { describe, expect, test } from 'vitest'
import { loadSetup, saveSetup, SETUP_KEY, loadTapped, saveTapped, loadLook, saveLook } from './storage'
import { GRAMS, MLS, TEMPS } from '@/data/teas'

const fakeStorage = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }
}

describe('saved setup', () => {
  test('first open starts at 6 g, 150 ml, 90 °C', () => {
    expect(loadSetup(fakeStorage())).toEqual({ grams: 6, ml: 150, temp: 90 })
  })

  test('comes back as last used (after a refresh)', () => {
    const st = fakeStorage()
    saveSetup({ grams: 9, ml: 120, temp: 85 }, st)
    expect(loadSetup(st)).toEqual({ grams: 9, ml: 120, temp: 85 })
  })

  test('saving again overwrites the one saved setup', () => {
    const st = fakeStorage()
    saveSetup({ grams: 9, ml: 120, temp: 85 }, st)
    saveSetup({ grams: 4, ml: 500, temp: 70 }, st)
    expect(loadSetup(st)).toEqual({ grams: 4, ml: 500, temp: 70 })
  })

  test('broken or out-of-range saved data falls back to the defaults', () => {
    const st = fakeStorage()
    st.setItem(SETUP_KEY, '{not json')
    expect(loadSetup(st)).toEqual({ grams: 6, ml: 150, temp: 90 })
    st.setItem(SETUP_KEY, JSON.stringify({ grams: 40, ml: 150, temp: 90 }))
    expect(loadSetup(st)).toEqual({ grams: 6, ml: 150, temp: 90 })
  })
})

describe('slider ranges', () => {
  test('grams 3–15', () => {
    expect(GRAMS[0]).toBe(3)
    expect(GRAMS.at(-1)).toBe(15)
    expect(GRAMS).toHaveLength(13)
  })
  test('ml 60–300 in 10s, then 350, 400, 450, 500 or more', () => {
    expect(MLS.slice(0, 3)).toEqual([60, 70, 80])
    expect(MLS.slice(-5)).toEqual([300, 350, 400, 450, 500])
    expect(MLS).toHaveLength(29)
  })
  test('°C 70–100 in 5s', () => {
    expect(TEMPS).toEqual([70, 75, 80, 85, 90, 95, 100])
  })
})

describe('tap hint', () => {
  test('shows until the gaiwan has been tapped once, then never again', () => {
    const st = fakeStorage()
    expect(loadTapped(st)).toBe(false)
    saveTapped(st)
    expect(loadTapped(st)).toBe(true)
  })

  test('blocked storage still works: the hint just keeps showing', () => {
    const broken = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    expect(loadTapped(broken)).toBe(false)
    expect(() => saveTapped(broken)).not.toThrow()
  })
})

test('the style starts as calligraphy and comes back as chosen', () => {
  const st = fakeStorage()
  expect(loadLook(st)).toBe('ink')
  saveLook('night', st)
  expect(loadLook(st)).toBe('night')
  saveLook('nonsense', st)
  expect(loadLook(st)).toBe('ink')
})
