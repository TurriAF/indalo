import { describe, it, expect } from 'vitest'
import { coverZoom, artScale, MAX_ZOOM, hasDetail } from '../src/mapConfig.js'
import { closeSea, inRing, mergeLines } from '../render/sea.js'
import { MIN_ZOOM } from '../render/area.js'
import { mercator, unmercator, tileRange } from '../render/geo.js'
import { BBOX } from '../render/area.js'

describe('mapa', () => {
  it('Mercator ida y vuelta', () => {
    const [x, y] = mercator(-2.4645, 36.8395)
    const [lon, lat] = unmercator(x, y)
    expect(lon).toBeCloseTo(-2.4645, 9)
    expect(lat).toBeCloseTo(36.8395, 9)
  })

  it('el rango de teselas crece ×2 por zoom', () => {
    const a = tileRange(BBOX, 15), b = tileRange(BBOX, 16)
    expect(b.maxX - b.minX + 1).toBeGreaterThanOrEqual(2 * (a.maxX - a.minX + 1) - 1)
  })

  it('el zoom mínimo nunca deja ver fuera del dibujo', () => {
    expect(coverZoom(375, 812)).toBeGreaterThanOrEqual(MIN_ZOOM)
    expect(coverZoom(2560, 1440)).toBeGreaterThan(coverZoom(800, 600))
    expect(coverZoom(2560, 1440)).toBeLessThan(MAX_ZOOM)
  })

  it('las ilustraciones crecen con el zoom dentro de unos límites', () => {
    expect(artScale(12)).toBe(0.32)
    expect(artScale(16)).toBe(1)
    expect(artScale(19)).toBe(1.25)
  })

  it('con una pantalla normal se ve toda la provincia al alejarse', () => {
    expect(coverZoom(1280, 800)).toBeLessThan(10.5)
    expect(artScale(9)).toBe(0.24)
  })

  it('la lista de detalle va por zoom, columna y fila', () => {
    const list = { 15: { 100: [7, 8] }, 17: { 400: [30] } }
    expect(hasDetail(list, 15, 100, 8)).toBe(true)
    expect(hasDetail(list, 16, 100, 8)).toBe(false)
    expect(hasDetail(list, 17, 400, 31)).toBe(false)
    expect(hasDetail(null, 17, 400, 30)).toBe(false)
  })

  it('cierra el mar por el borde de la caja, del lado del punto de mar', () => {
    // Costa recta de oeste a este a media altura, en dos tramos que hay que unir; el mar, abajo
    const coast = mergeLines([[[-1, 0.5], [0.5, 0.5]], [[0.5, 0.5], [2, 0.5]]])
    expect(coast).toHaveLength(1)
    const { ring } = closeSea(coast, [0, 0, 1, 1], [0.5, 0.9])
    expect(inRing(ring, [0.5, 0.9])).toBe(true)
    expect(inRing(ring, [0.5, 0.1])).toBe(false)
  })
})

describe('sin conexión', async () => {
  const { tilesFor, MAX_SAVE } = await import('../src/offline.js')
  it('una zona pequeña baja hasta el detalle que exista; una grande se para antes del tope', () => {
    const available = { 15: { 16100: [12780] } }
    const small = tilesFor([[-2.47, 36.835], [-2.46, 36.84]], 14, available)
    expect(small.some((u) => u.startsWith('/tiles/14/'))).toBe(true)
    expect(small.filter((u) => u.startsWith('/tiles/15/')).every((u) => u === '/tiles/15/16100/12780.webp')).toBe(true)
    const big = tilesFor([[-3.1, 36.7], [-1.7, 37.9]], 9, {})
    expect(big.length).toBeLessThanOrEqual(MAX_SAVE)
    expect(big.some((u) => u.startsWith('/tiles/9/'))).toBe(true)
  })
})
