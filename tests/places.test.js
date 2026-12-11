import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { PLACES, CATEGORIES } from '../src/data/places.js'
import { BBOX, PROVINCE } from '../render/area.js'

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

  it('todos están dentro de la provincia dibujada', () => {
    for (const { id, coords: [lon, lat] } of PLACES) {
      expect(lon, id).toBeGreaterThan(PROVINCE.west)
      expect(lon, id).toBeLessThan(PROVINCE.east)
      expect(lat, id).toBeGreaterThan(PROVINCE.south)
      expect(lat, id).toBeLessThan(PROVINCE.north)
    }
  })

  it('hay más de 40 lugares en el resto de la provincia, con fuente y texto en los dos idiomas', () => {
    const outside = PLACES.filter(({ coords: [lon, lat] }) => lon < BBOX.west || lon > BBOX.east || lat < BBOX.south || lat > BBOX.north)
    expect(outside.length).toBeGreaterThanOrEqual(40)
    for (const p of outside) {
      expect(p.source, p.id).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//)
      expect(p.text.es.length, p.id).toBe(p.text.en.length)
    }
  })

  it('cada ilustración existe', () => {
    const withArt = PLACES.filter((p) => p.art)
    expect(withArt.length).toBe(28)
    for (const p of withArt) expect(existsSync(`public/art/${p.art}.svg`), p.art).toBe(true)
  })
})
