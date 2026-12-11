// Prepara, a partir de data/osm.json, los datos que usa la app en directo:
//  - src/data/tourRoute.json: el camino andando entre las paradas del recorrido (por calles reales)
//  - src/data/streets.json: índice de calles con nombre para el buscador
//  - src/data/lamps.json: puntos de luz a lo largo de las calles principales, para la noche
import { readFileSync, writeFileSync } from 'node:fs'
import { TOUR } from '../src/data/tour.js'
import { placeById } from '../src/data/places.js'
import { readdirSync, existsSync } from 'node:fs'
import { BBOX } from '../render/area.js'
import { ZONES } from '../render/zones.js'

const osm = JSON.parse(readFileSync(new URL('../data/osm.json', import.meta.url)))
const ways = osm.elements.filter((e) => e.type === 'way' && e.tags?.highway && e.geometry)

const R = 6371000
const rad = (d) => (d * Math.PI) / 180
export function metres([lon1, lat1], [lon2, lat2]) {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}
const round = (n) => Math.round(n * 1e5) / 1e5
const inside = ([lon, lat]) => lon >= BBOX.west && lon <= BBOX.east && lat >= BBOX.south && lat <= BBOX.north

// ---------- Grafo para ir andando ----------
const NOT_WALKABLE = new Set(['motorway', 'motorway_link', 'raceway', 'construction', 'elevator', 'corridor', 'bus_stop'])
// Se prefieren calles peatonales y tranquilas; las avenidas grandes cuestan un poco más
const FACTOR = { pedestrian: 0.85, footway: 0.9, living_street: 0.9, steps: 1.1, primary: 1.25, primary_link: 1.25, trunk: 1.5, trunk_link: 1.5, track: 1.3 }
const coord = new Map()
const edges = new Map()
const link = (a, b, w) => { if (!edges.has(a)) edges.set(a, []); edges.get(a).push([b, w]) }
for (const w of ways) {
  if (NOT_WALKABLE.has(w.tags.highway) || w.tags.foot === 'no' || w.tags.access === 'private') continue
  const f = FACTOR[w.tags.highway] ?? 1
  w.nodes.forEach((id, i) => coord.set(id, [w.geometry[i].lon, w.geometry[i].lat]))
  for (let i = 1; i < w.nodes.length; i++) {
    const d = metres(coord.get(w.nodes[i - 1]), coord.get(w.nodes[i])) * f
    link(w.nodes[i - 1], w.nodes[i], d)
    link(w.nodes[i], w.nodes[i - 1], d)
  }
}

// OSM dibuja aceras y calzadas como líneas separadas que a veces no se tocan: se unen
// los puntos que están a menos de 12 m (cruzar la calle), con algo de coste extra
{
  const CELL = 0.00015
  const grid = new Map()
  const key = (x, y) => `${x},${y}`
  for (const [id, [lon, lat]] of coord) {
    const k = key(Math.floor(lon / CELL), Math.floor(lat / CELL))
    if (!grid.has(k)) grid.set(k, [])
    grid.get(k).push(id)
  }
  let added = 0
  for (const [id, c] of coord) {
    const gx = Math.floor(c[0] / CELL), gy = Math.floor(c[1] / CELL)
    const near = new Set((edges.get(id) ?? []).map(([v]) => v))
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const other of grid.get(key(gx + dx, gy + dy)) ?? []) {
        if (other <= id || near.has(other)) continue
        const d = metres(c, coord.get(other))
        if (d < 12) { link(id, other, d * 1.5); link(other, id, d * 1.5); added++ }
      }
    }
  }
  console.log('Cruces añadidos:', added)
}

// Solo se engancha a la red principal (la mayor parte conectada), no a caminos sueltos
const mainNet = (() => {
  const seen = new Set()
  let biggest = new Set()
  for (const start of edges.keys()) {
    if (seen.has(start)) continue
    const part = new Set([start])
    const stack = [start]
    while (stack.length) for (const [v] of edges.get(stack.pop()) ?? []) if (!part.has(v)) { part.add(v); stack.push(v) }
    part.forEach((id) => seen.add(id))
    if (part.size > biggest.size) biggest = part
  }
  return biggest
})()

function nearestNode(p) {
  let best = null
  let bestD = Infinity
  for (const [id, c] of coord) {
    if (!mainNet.has(id)) continue
    const d = metres(p, c)
    if (d < bestD) { bestD = d; best = id }
  }
  return best
}

// Dijkstra con una cola de prioridad sencilla (montículo binario)
function shortestPath(from, to) {
  const dist = new Map([[from, 0]])
  const prev = new Map()
  const heap = [[0, from]]
  const push = (item) => { heap.push(item); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return top }
  while (heap.length) {
    const [d, u] = pop()
    if (u === to) break
    if (d > dist.get(u)) continue
    for (const [v, w] of edges.get(u) ?? []) {
      const nd = d + w
      if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, u); push([nd, v]) }
    }
  }
  if (!prev.has(to) && from !== to) throw new Error(`Sin camino entre ${from} y ${to}`)
  const path = [to]
  while (path[0] !== from) path.unshift(prev.get(path[0]))
  return path.map((id) => coord.get(id))
}

const legs = []
for (let i = 1; i < TOUR.length; i++) {
  const a = placeById(TOUR[i - 1]).coords
  const b = placeById(TOUR[i]).coords
  const line = [a, ...shortestPath(nearestNode(a), nearestNode(b)), b]
  const length = line.slice(1).reduce((s, p, j) => s + metres(line[j], p), 0)
  legs.push({ from: TOUR[i - 1], to: TOUR[i], metres: Math.round(length), line: line.map(([x, y]) => [round(x), round(y)]) })
}
writeFileSync(new URL('../src/data/tourRoute.json', import.meta.url), JSON.stringify({ legs }))
console.log('Recorrido:', legs.map((l) => `${l.from}→${l.to} ${l.metres} m`).join(' · '))
console.log('Total:', legs.reduce((s, l) => s + l.metres, 0), 'm')

// ---------- Pueblos (para el buscador y para saber de qué pueblo es cada calle) ----------
// Los de la zona de Almería, más todos los de la provincia (data/provincia/places.json) y las aldeas con casco dibujado
const PROV = new URL('../data/provincia/', import.meta.url)
const provNodes = ['places.json', 'hamlets.json'].flatMap((n) => existsSync(new URL(n, PROV)) ? JSON.parse(readFileSync(new URL(n, PROV))).elements : [])
const zoneNames = new Set(ZONES.map((z) => z.name))
const towns = []
for (const e of [...osm.elements.filter((e) => e.type === 'node' && inside([e.lon, e.lat])), ...provNodes]) {
  if (e.type !== 'node' || !e.tags?.name) continue
  const ok = ['city', 'town', 'village'].includes(e.tags.place) || (e.tags.place === 'hamlet' && zoneNames.has(e.tags.name))
  if (!ok) continue
  if (towns.some((t) => t.name === e.tags.name && metres(t.at, [e.lon, e.lat]) < 3000)) continue
  towns.push({ name: e.tags.name, at: [e.lon, e.lat] })
}

// Calles: las de la zona de Almería y las de los cascos de los pueblos con detalle (data/osm-provincia/detalle)
const DET = new URL('../data/osm-provincia/detalle/', import.meta.url)
const zoneBox = (z) => {
  const dy = z.r / 110540, dx = z.r / (111320 * Math.cos((z.lat * Math.PI) / 180))
  return [z.lon - dx, z.lat - dy, z.lon + dx, z.lat + dy]
}
const boxes = ZONES.map(zoneBox)
const inZone = ([lon, lat]) => inside([lon, lat]) || boxes.some(([w, s, e, n]) => lon >= w && lon <= e && lat >= s && lat <= n)
const seen = new Set(ways.map((w) => w.id))
const streetWays = [...ways]
if (existsSync(DET)) for (const file of readdirSync(DET)) {
  for (const e of JSON.parse(readFileSync(new URL(file, DET))).elements) {
    if (e.type !== 'way' || !e.tags?.highway || !e.geometry || seen.has(e.id)) continue
    seen.add(e.id)
    streetWays.push(e)
  }
}
const townOf = (p) => towns.reduce((best, t) => (metres(p, t.at) < metres(p, best.at) ? t : best), towns[0]).name

// ---------- Índice de calles ----------
const STREET_TYPES = new Set(['primary', 'secondary', 'tertiary', 'residential', 'pedestrian', 'living_street', 'unclassified', 'trunk', 'footway', 'steps'])
const byName = new Map()
for (const w of streetWays) {
  const name = w.tags.name
  if (!name || !STREET_TYPES.has(w.tags.highway)) continue
  const pts = w.geometry.map((g) => [g.lon, g.lat]).filter(inZone)
  if (pts.length < 2) continue
  const len = pts.slice(1).reduce((s, p, j) => s + metres(pts[j], p), 0)
  // La misma calle puede existir en varios pueblos: se separa por pueblo
  const town = townOf(pts[Math.floor(pts.length / 2)])
  const key = `${name}|${town}`
  const entry = byName.get(key) ?? { name, town, len: 0, best: null, bestLen: 0 }
  entry.len += len
  if (len > entry.bestLen) { entry.bestLen = len; entry.best = pts }
  byName.set(key, entry)
}
// El punto del índice es la mitad (en metros) del tramo más largo de la calle
function midpoint(pts) {
  const total = pts.slice(1).reduce((s, p, j) => s + metres(pts[j], p), 0)
  let acc = 0
  for (let j = 1; j < pts.length; j++) {
    const d = metres(pts[j - 1], pts[j])
    if (acc + d >= total / 2) {
      const k = d ? (total / 2 - acc) / d : 0
      return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k]
    }
    acc += d
  }
  return pts[0]
}
const streets = [...byName.values()]
  .filter((s) => s.len > 40)
  .map((s) => { const [x, y] = midpoint(s.best); return [s.name, round(x), round(y), s.town] })
  .sort((a, b) => a[0].localeCompare(b[0], 'es'))
writeFileSync(new URL('../src/data/streets.json', import.meta.url), JSON.stringify({ towns: towns.map((t) => [t.name, round(t.at[0]), round(t.at[1])]), streets }))
console.log('Pueblos:', towns.length)
console.log('Calles en el buscador:', streets.length)

// ---------- Farolas: un punto cada ~70 m en calles con vida ----------
const LIT = new Set(['primary', 'secondary', 'tertiary', 'pedestrian', 'living_street', 'trunk'])
const STEP = 70
const lamps = []
for (const w of ways) {
  if (!LIT.has(w.tags.highway)) continue
  const pts = w.geometry.map((g) => [g.lon, g.lat])
  let carry = STEP / 2
  for (let j = 1; j < pts.length; j++) {
    const d = metres(pts[j - 1], pts[j])
    while (carry <= d) {
      const k = carry / d
      const p = [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k]
      if (inside(p)) lamps.push([round(p[0]), round(p[1])])
      carry += STEP
    }
    carry -= d
  }
}
writeFileSync(new URL('../src/data/lamps.json', import.meta.url), JSON.stringify(lamps))
console.log('Farolas:', lamps.length)
