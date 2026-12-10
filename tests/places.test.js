import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { PLACES, CATEGORIES } from '../src/data/places.js'
import { BBOX } from '../render/area.js'

describe('lugares', () => {
  it('hay unos veinte y sin ids repetidos', () => {
    expect(PLACES.length).toBeGreaterThanOrEqual(18)
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length)
  })

  it.each(PLACES.map((p) => [p.id, p]))('%s tiene todo en español e inglés', (_, p) => {
    for (const lang of ['es', 'en']) {
      expect(p.name[lang]).toBeTruthy()
      expect(p.epoch[lang]).toBeTruthy()
      expect(p.fact[lang]).toBeTruthy()
      expect(p.text[lang].length).toBeGreaterThanOrEqual(2)
      p.text[lang].forEach((para) => expect(para.length).toBeGreaterThan(40))
    }
    expect(p.text.es.length).toBe(p.text.en.length)
    expect(CATEGORIES[p.category]).toBeDefined()
    expect(p.source).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//)
  })

  it('todos están dentro de la zona dibujada', () => {
    for (const { id, coords: [lon, lat] } of PLACES) {
      expect(lon, id).toBeGreaterThan(BBOX.west)
      expect(lon, id).toBeLessThan(BBOX.east)
      expect(lat, id).toBeGreaterThan(BBOX.south)
      expect(lat, id).toBeLessThan(BBOX.north)
    }
  })

  it('cada ilustración existe', () => {
    const withArt = PLACES.filter((p) => p.art)
    expect(withArt.length).toBe(13)
    for (const p of withArt) expect(existsSync(`public/art/${p.art}.svg`), p.art).toBe(true)
  })
})
