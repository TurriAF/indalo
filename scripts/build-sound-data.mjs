// Datos para el sonido y la agenda: costa simplificada (para saber si el mar suena cerca),
// y el centro del estadio y del recinto ferial. data/osm.json → src/data/soundscape.json
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { mergeLines } from '../render/sea.js'
import { BBOX } from '../render/area.js'
import { simplify } from '../render/geo.js'

const osm = JSON.parse(readFileSync(new URL('../data/osm.json', import.meta.url)))
const round = (n) => Math.round(n * 1e5) / 1e5
const centroid = (g) => [round(g.reduce((a, p) => a + p.lon, 0) / g.length), round(g.reduce((a, p) => a + p.lat, 0) / g.length)]


// Costa de toda la provincia (data/osm-provincia/comarca, del extracto de Geofabrik); si no está, la de la zona de Almería
const COM = new URL('../data/osm-provincia/comarca/', import.meta.url)
const provCoast = existsSync(COM) ? readdirSync(COM).flatMap((f) => JSON.parse(readFileSync(new URL(f, COM))).elements)
  .filter((e) => e.type === 'way' && e.tags?.natural === 'coastline' && e.geometry) : []
const pad = 0.05
const near = (g) => g.lon > BBOX.west - pad && g.lon < BBOX.east + pad && g.lat > BBOX.south - pad && g.lat < BBOX.north + pad
const lines = provCoast.length ? mergeLines(provCoast.map((e) => e.geometry.map((g) => [g.lon, g.lat])))
  : osm.elements.filter((e) => e.type === 'way' && e.tags?.natural === 'coastline' && e.geometry?.some(near)).map((e) => e.geometry.map((g) => [g.lon, g.lat]))
const coast = lines.map((l) => simplify(l.map(([x, y]) => [round(x), round(y)]), 0.0006)).filter((l) => l.length >= 2)

const way = (test) => osm.elements.find((e) => e.type === 'way' && e.geometry && test(e.tags ?? {}))
const stadium = centroid(way((t) => t.name === 'Power Horse Stadium').geometry)
const fair = centroid(way((t) => t.name === 'Recinto Ferial permanente').geometry)

writeFileSync(new URL('../src/data/soundscape.json', import.meta.url), JSON.stringify({ coast, stadium, fair }))
console.log('tramos de costa:', coast.length, 'puntos:', coast.reduce((a, l) => a + l.length, 0), 'estadio:', stadium, 'feria:', fair)
