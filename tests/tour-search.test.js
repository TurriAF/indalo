import { describe, it, expect } from 'vitest'
import { TOUR, TOUR_TEXT, walkMinutes } from '../src/data/tour.js'
import { placeById } from '../src/data/places.js'
import route from '../src/data/tourRoute.json'
import { towns, streets } from '../src/data/streets.json'
import lamps from '../src/data/lamps.json'
import { search, normalize } from '../src/search.js'
import { BBOX, PROVINCE } from '../render/area.js'

const inBox = ([lon, lat]) => lon >= BBOX.west && lon <= BBOX.east && lat >= BBOX.south && lat <= BBOX.north
const near = (a, b) => Math.hypot((a[0] - b[0]) * 89000, (a[1] - b[1]) * 111000)

describe('paseo guiado', () => {
  it('8 paradas que existen, sin repetir, con textos en los dos idiomas', () => {
    expect(TOUR).toHaveLength(8)
    expect(new Set(TOUR).size).toBe(8)
    for (const id of TOUR) expect(placeById(id)).toBeTruthy()
    for (const l of ['es', 'en']) expect(TOUR_TEXT[l].title && TOUR_TEXT[l].intro).toBeTruthy()
  })

  it('la ruta va en orden, parada a parada, y empieza y acaba en cada una', () => {
    expect(route.legs).toHaveLength(TOUR.length - 1)
    route.legs.forEach((leg, i) => {
      expect([leg.from, leg.to]).toEqual([TOUR[i], TOUR[i + 1]])
      expect(near(leg.line[0], placeById(leg.from).coords)).toBeLessThan(1)
      expect(near(leg.line.at(-1), placeById(leg.to).coords)).toBeLessThan(1)
      expect(leg.line.every(inBox)).toBe(true)
      // por calles: más largo que en línea recta, pero sin rodeos absurdos
      const straight = near(leg.line[0], leg.line.at(-1))
      expect(leg.metres).toBeGreaterThanOrEqual(straight * 0.95)
      expect(leg.metres).toBeLessThan(straight * 2.2 + 150)
    })
  })

  it('el tiempo andando se redondea y nunca es cero', () => {
    expect(walkMinutes(10)).toBe(1)
    expect(walkMinutes(750)).toBe(10)
  })
})

describe('buscador', () => {
  it('quita tildes y mayúsculas', () => expect(normalize('  ALMERÍA ')).toBe('almeria'))

  it('encuentra lugares sin tildes y los pone antes que las calles', () => {
    const r = search('alcazaba')
    expect(r[0]).toMatchObject({ kind: 'place', id: 'alcazaba' })
  })

  it('encuentra calles con varias palabras en cualquier orden', () => {
    const r = search('real calle')
    expect(r.some((x) => x.kind === 'street' && normalize(x.name).includes('real'))).toBe(true)
  })

  it('usa el nombre en inglés cuando toca', () => {
    expect(search('cathedral', 'en')[0]?.name).toMatch(/Cathedral/)
  })

  it('con menos de 2 letras no busca, y como mucho da 8 resultados', () => {
    expect(search('a')).toEqual([])
    expect(search('ca').length).toBeLessThanOrEqual(8)
  })

  it('encuentra los pueblos de alrededor', () => {
    for (const name of ['Roquetas de Mar', 'Aguadulce', 'Benahadux', 'Huércal de Almería', 'Retamar']) {
      expect(towns.some(([n]) => n === name), name).toBe(true)
    }
    // Hay dos Huércal: el del área de Almería y Huércal-Overa
    expect(search('huercal').slice(0, 2).map((r) => r.id).sort()).toEqual(['huercal', 'huercal-overa'])
    expect(search('gangosa')[0]).toMatchObject({ kind: 'town', name: 'La Gangosa' })
    // sin repetidos: Roquetas sale una vez como lugar, no también como pueblo
    expect(search('roquetas de mar').filter((r) => r.name === 'Roquetas de Mar')).toHaveLength(1)
  })

  it('separa las calles con el mismo nombre por pueblo', () => {
    const reales = search('calle real', 'es', 20).filter((r) => r.kind === 'street' && r.name === 'Calle Real')
    expect(new Set(reales.map((r) => r.town)).size).toBe(reales.length)
  })

  it('el índice de calles y las farolas están dentro del mapa', () => {
    // Calles de la zona de Almería y de los cascos de la provincia; las farolas, solo en la zona de Almería
    const inProvince = ([x, y]) => x >= PROVINCE.west && x <= PROVINCE.east && y >= PROVINCE.south && y <= PROVINCE.north
    expect(streets.length).toBeGreaterThan(5000)
    expect(streets.every(([n, x, y, town]) => n && town && inProvince([x, y]))).toBe(true)
    expect(lamps.every(inBox)).toBe(true)
  })

  it('encuentra pueblos y calles de la provincia', () => {
    expect(towns.length).toBeGreaterThan(150)
    expect(search('mojacar')[0].name).toMatch(/Mojácar/)
    expect(search('velez blanco').some((r) => /Vélez-Blanco/.test(r.name))).toBe(true)
    expect(streets.some(([, , , town]) => town === 'Mojácar')).toBe(true)
  })
})


describe('rutas en coche por la provincia', async () => {
  const { TOURS, carMinutes } = await import('../src/data/tour.js')
  const routes = (await import('../src/data/routes.json')).default
  it('cada ruta tiene paradas que existen, textos en dos idiomas y un tramo por carretera entre cada parada', () => {
    expect(TOURS.length).toBeGreaterThanOrEqual(4)
    for (const tour of TOURS) {
      for (const id of tour.stops) expect(placeById(id), id).toBeTruthy()
      for (const l of ['es', 'en']) expect(tour.text[l].title && tour.text[l].intro).toBeTruthy()
      if (tour.mode !== 'car') continue
      const legs = routes[tour.id].legs
      expect(legs).toHaveLength(tour.stops.length - 1)
      legs.forEach((leg, i) => {
        expect([leg.from, leg.to]).toEqual([tour.stops[i], tour.stops[i + 1]])
        expect(leg.metres).toBeGreaterThan(500)
        expect(leg.metres).toBeLessThan(60000)
        expect(leg.line.length).toBeGreaterThan(3)
      })
    }
    expect(carMinutes(7500)).toBe(10)
  })
})
