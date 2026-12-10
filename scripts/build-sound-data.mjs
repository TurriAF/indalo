// Datos para el sonido y la agenda: costa simplificada (para saber si el mar suena cerca),
// y el centro del estadio y del recinto ferial. data/osm.json → src/data/soundscape.json
import { readFileSync, writeFileSync } from 'node:fs'
import { BBOX } from '../render/area.js'

const osm = JSON.parse(readFileSync(new URL('../data/osm.json', import.meta.url)))
const round = (n) => Math.round(n * 1e5) / 1e5
const centroid = (g) => [round(g.reduce((a, p) => a + p.lon, 0) / g.length), round(g.reduce((a, p) => a + p.lat, 0) / g.length)]

// Douglas-Peucker en grados (suficiente a esta escala)
function simplify(pts, tol) {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts.at(-1)]
  let max = 0, idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1e-12
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len
    if (d > max) { max = d; idx = i }
  }
  if (max <= tol) return [a, b]
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)]
}

const pad = 0.05
const near = (g) => g.lon > BBOX.west - pad && g.lon < BBOX.east + pad && g.lat > BBOX.south - pad && g.lat < BBOX.north + pad
const coast = osm.elements
  .filter((e) => e.type === 'way' && e.tags?.natural === 'coastline' && e.geometry?.some(near))
  .map((e) => simplify(e.geometry.map((g) => [round(g.lon), round(g.lat)]), 0.0006))

const way = (test) => osm.elements.find((e) => e.type === 'way' && e.geometry && test(e.tags ?? {}))
const stadium = centroid(way((t) => t.name === 'Power Horse Stadium').geometry)
const fair = centroid(way((t) => t.name === 'Recinto Ferial permanente').geometry)

writeFileSync(new URL('../src/data/soundscape.json', import.meta.url), JSON.stringify({ coast, stadium, fair }))
console.log('tramos de costa:', coast.length, 'puntos:', coast.reduce((a, l) => a + l.length, 0), 'estadio:', stadium, 'feria:', fair)
