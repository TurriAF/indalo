import { describe, it, expect } from 'vitest'
import { coverZoom, artScale, MAX_ZOOM } from '../src/mapConfig.js'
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
})
