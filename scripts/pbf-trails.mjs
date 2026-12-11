// Senderos señalizados (relaciones route=hiking de OpenStreetMap: GR, PR, SL…) y miradores (tourism=viewpoint) de la
// provincia, del extracto de Geofabrik (ODbL) → data/osm-trails.json. build-services.mjs los mete en services.json.
// Dos pasadas: en la primera se leen las relaciones (van al final del archivo); en la segunda, sus vías y nodos.
import { createReadStream, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { PROVINCE } from '../render/area.js'
import { simplify } from '../render/geo.js'

const require = createRequire(import.meta.url)
const parseOSM = require('osm-pbf-parser')
const FILE = new URL('../data/geofabrik/andalucia-latest.osm.pbf', import.meta.url)
// Dentro de la provincia de verdad (su contorno, en Mercator normalizado: data/layers-comarca/border.json), no del rectángulo
const { outline } = JSON.parse(readFileSync(new URL('../data/layers-comarca/border.json', import.meta.url)))
const merc = (lon, lat) => [(lon + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2]
function inProv(lon, lat) {
  if (lon < PROVINCE.west || lon > PROVINCE.east || lat < PROVINCE.south || lat > PROVINCE.north) return false
  const [x, y] = merc(lon, lat)
  let inside = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i], [xj, yj] = outline[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const read = (onItem) => new Promise((ok, fail) => createReadStream(FILE).pipe(parseOSM()).on('data', (items) => items.forEach(onItem)).on('end', ok).on('error', fail))

// 1) Relaciones de senderismo y las vías que usan
const routes = []
const wayNeeded = new Set()
await read((it) => {
  if (it.type !== 'relation' || it.tags?.route !== 'hiking') return
  const ways = it.members.filter((m) => m.type === 'way').map((m) => m.id)
  if (!ways.length) return
  routes.push({ id: it.id, tags: it.tags, ways })
  ways.forEach((w) => wayNeeded.add(w))
})
console.log('rutas de senderismo en Andalucía:', routes.length)

// 2) Nodos (coordenadas) y vías
const nodes = new Map()
const wayNodes = new Map()
const viewpoints = []
await read((it) => {
  if (it.type === 'node') {
    // Solo la provincia con un margen (toda Andalucía no cabe en memoria)
    if (it.lon < PROVINCE.west - 0.1 || it.lon > PROVINCE.east + 0.1 || it.lat < PROVINCE.south - 0.1 || it.lat > PROVINCE.north + 0.1) return
    nodes.set(it.id, [it.lon, it.lat])
    if (it.tags?.tourism === 'viewpoint' && inProv(it.lon, it.lat)) viewpoints.push([Number(it.lon.toFixed(5)), Number(it.lat.toFixed(5)), it.tags.name ?? ''])
  } else if (it.type === 'way' && wayNeeded.has(it.id)) wayNodes.set(it.id, it.refs)
})

const round = ([x, y]) => [Number(x.toFixed(5)), Number(y.toFixed(5))]
const trails = []
for (const r of routes) {
  const lines = []
  let inside = 0, total = 0
  for (const w of r.ways) {
    const refs = wayNodes.get(w) ?? []
    total += refs.length // los nodos lejanos no se guardaron: cuentan como fuera
    const pts = refs.map((n) => nodes.get(n)).filter(Boolean)
    for (const p of pts) if (inProv(...p)) inside++
    if (pts.length < 2) continue
    lines.push(simplify(pts, 0.0001).map(round))
  }
  // Solo las que están sobre todo en la provincia de Almería (el extracto es de Andalucía entera)
  if (!lines.length || inside / total < 0.7) continue
  const t = r.tags
  const ref = t.ref ?? ''
  const name = t.name ?? (ref ? `Sendero ${ref}` : 'Sendero')
  const all = lines.flat()
  const mid = all[Math.floor(all.length / 2)]
  trails.push({ name, ref, distance: t.distance ?? '', lines, at: mid })
}
// Los miradores sin nombre se quedan (se ven en el mapa) pero solo se listan los que tienen nombre
writeFileSync(new URL('../data/osm-trails.json', import.meta.url), JSON.stringify({ trails, viewpoints }))
console.log('senderos en la provincia:', trails.length, '· miradores:', viewpoints.length, `(${viewpoints.filter((v) => v[2]).length} con nombre)`)
