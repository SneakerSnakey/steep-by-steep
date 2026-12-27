import { describe, expect, it } from 'vitest'
import { approach, BANNER_AWAY, BANNER_HUNG, bannerClosing, bannerOpening, flightPoint, inkSpread, leafLandsAt, leavesLanded, steepProgress, wareLook } from './motion'

const setup = { grams: 6, ml: 150, temp: 90 }
const steep = { steep: 1, startedAt: 1000, endsAt: 11000 }

describe('motion', () => {
  it('follows the steep from the tap to 0', () => {
    expect(steepProgress({ steep: 0, startedAt: null, endsAt: null }, 5000)).toBe(0)
    expect(steepProgress(steep, 1000)).toBe(0)
    expect(steepProgress(steep, 6000)).toBe(0.5)
    expect(steepProgress(steep, 99000)).toBe(1)
  })
  it('spreads the ink further all the way to 0', () => {
    expect(inkSpread(0)).toBeLessThan(0.1)
    expect(inkSpread(0.5)).toBeGreaterThan(inkSpread(0.2))
    expect(inkSpread(1)).toBeGreaterThan(0.75)
  })
  it('shows the setup in the gaiwan', () => {
    const a = wareLook('setup', setup, 0, 0)
    expect(a.leaves).toBe(6)
    expect(wareLook('setup', { ...setup, ml: 300 }, 0, 0).level).toBeGreaterThan(a.level)
    expect(wareLook('setup', { ...setup, temp: 100 }, 0, 0).steam).toBeGreaterThan(a.steam)
  })
  it('is empty before a tea is picked, and keeps only the leaves between steeps', () => {
    expect(wareLook('empty', setup, 0, 0)).toMatchObject({ level: 0, leaves: 0, steam: 0 })
    expect(wareLook('rest', setup, 1, 60000)).toMatchObject({ level: 0, leaves: 6, steam: 0 })
  })
  it('fills only once the water has fallen in', () => {
    expect(wareLook('steep', setup, 0, 100).level).toBe(0)
    expect(wareLook('steep', setup, 0.2, 3000).level).toBe(wareLook('setup', setup, 0, 0).level)
  })
  it('lands the picked leaves one by one, then lets the water in', () => {
    expect(leavesLanded(0, 6)).toBe(0)
    expect(leavesLanded(leafLandsAt(0, 6), 6)).toBe(1)
    expect(leavesLanded(leafLandsAt(5, 6) + 1, 6)).toBe(6)
    expect(wareLook('setup', setup, 0, Infinity, leafLandsAt(2, 6)).level).toBe(0)
    expect(wareLook('setup', setup, 0, Infinity, 5000)).toEqual(wareLook('setup', setup, 0, Infinity))
  })
  it('flies a leaf from the scroll into the gaiwan, over the rim', () => {
    const way = (t) => flightPoint([40, 300], [220, 280], [290, 330], t)
    expect(way(0)).toEqual([40, 300])
    expect(way(1)).toEqual([290, 330])
    expect(way(0.5)[1]).toBeLessThan(280)
  })
  it('settles at the same speed at any frame rate', () => {
    const once = approach(0, 1, 4, 0.1)
    expect(approach(approach(0, 1, 4, 0.05), 1, 4, 0.05)).toBeCloseTo(once)
  })
})

describe('the tea banner', () => {
  it('slides its bar in, waits, then drops open and settles', () => {
    expect(bannerOpening(0)).toMatchObject({ bar: 0, fall: 0, tip: 0 })
    expect(bannerOpening(700)).toMatchObject({ bar: 1, fall: 0, tip: 0 })
    expect(bannerOpening(1400)).toMatchObject({ bar: 1, fall: 1, tip: 1 })
    expect(bannerOpening(9000)).toEqual(BANNER_HUNG)
  })

  it('rolls up before its bar leaves', () => {
    expect(bannerClosing(0)).toEqual(BANNER_HUNG)
    expect(bannerClosing(620)).toMatchObject({ fall: 0, tip: 0 })
    expect(bannerClosing(620).bar).toBeGreaterThan(0.9)
    expect(bannerClosing(9000)).toEqual(BANNER_AWAY)
  })

  it('carries on from where it was when tapped halfway', () => {
    const half = bannerOpening(1100)
    expect(bannerClosing(0, half)).toEqual(half)
    expect(bannerOpening(0, half)).toMatchObject({ bar: half.bar, fall: half.fall })
  })
})
