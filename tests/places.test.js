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
    expect(withArt.length).toBe(42)
    for (const p of withArt) expect(existsSync(`public/art/${p.art}.svg`), p.art).toBe(true)
  })
})

describe('fichas: fotos, horario y cómo llegar', async () => {
  const photos = (await import('../src/data/photos.json')).default
  const hours = (await import('../src/data/hours.json')).default
  const { readableHours } = await import('../src/openingHours.js')
  const { placeById } = await import('../src/data/places.js')

  it('las fotos son de Wikimedia, con autor y licencia libre', () => {
    expect(Object.keys(photos).length).toBeGreaterThan(30)
    for (const [id, f] of Object.entries(photos)) {
      expect(placeById(id), id).toBeTruthy()
      expect(f.src).toMatch(/^https:\/\/[a-z]+\.wikimedia\.org\//)
      expect(f.src).not.toMatch(/utm_/)
      expect(f.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
      expect(f.author.length).toBeGreaterThan(0)
      expect(f.license).toMatch(/^(CC BY|CC0|Public domain|PD)/i)
    }
  })

  it('el horario de OpenStreetMap se lee en español y en inglés', () => {
    expect(readableHours('Tu-Sa 10:30-13:30; Su 11:00-13:00', 'es')).toBe('mar–sáb 10:30–13:30 · dom 11:00–13:00')
    expect(readableHours('Oct-May Tu-Sa 10:00-14:00', 'en')).toBe('Oct–May Tue–Sat 10:00–14:00')
    expect(readableHours('24/7', 'es')).toBe('abierto siempre')
    for (const v of Object.values(hours)) expect(v.osm).toMatch(/^(node|way)\/\d+$/)
  })
})

describe('Almería de cine', async () => {
  const { CINE } = await import('../src/data/cine.js')
  const { placeById } = await import('../src/data/places.js')
  it('cada película va en un lugar que existe, con año, nota en dos idiomas y fuente de Wikipedia', () => {
    expect(Object.keys(CINE).length).toBeGreaterThanOrEqual(8)
    for (const [id, films] of Object.entries(CINE)) {
      expect(placeById(id), id).toBeTruthy()
      for (const f of films) {
        expect(f.year).toBeGreaterThan(1940)
        expect(f.title.es && f.title.en && f.note.es && f.note.en).toBeTruthy()
        expect(f.source).toMatch(/^https:\/\/es\.wikipedia\.org\/wiki\//)
      }
    }
  })
})

describe('páginas para compartir', async () => {
  const { sharePage } = await import('../scripts/vite-share-pages.mjs')
  const { placeById } = await import('../src/data/places.js')
  it('cada lugar tiene su título, su imagen y lleva a su ficha', () => {
    const html = sharePage(placeById('monsul'), true)
    expect(html).toContain('og:title" content="Playa de Mónsul · Indalo"')
    expect(html).toContain('/social/monsul.jpg')
    expect(html).toContain('url=/#lugar=monsul')
    expect(sharePage(placeById('monsul'), false)).toContain('/social.jpg')
  })
})
