// Camino en coche entre las paradas de las rutas de la provincia (src/data/tour.js), por carreteras reales: todas las
// vías para coche de la provincia en el extracto de Geofabrik (ODbL), unidas por sus nodos.
// → src/data/routes.json { [ruta]: { legs: [{ from, to, metres, line }] } }
import { createReadStream, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { TOURS } from '../src/data/tour.js'
import { placeById } from '../src/data/places.js'
import { simplify } from '../render/geo.js'
import { PROVINCE } from '../render/area.js'

const require = createRequire(import.meta.url)
const parseOSM = require('osm-pbf-parser')
const FILE = new URL('../data/geofabrik/andalucia-latest.osm.pbf', import.meta.url)
const CAR = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|track)(_link)?$/
const metres = ([a, b], [c, d]) => Math.hypot((c - a) * 111320 * Math.cos((b * Math.PI) / 180), (d - b) * 110540)

// Nodos de la provincia (con margen), en arrays ordenados por id: búsqueda binaria
let cap = 1 << 22, n = 0
let ids = new Float64Array(cap), lons = new Float64Array(cap), lats = new Float64Array(cap)
const find = (id) => {
  let lo = 0, hi = n - 1
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (ids[mid] < id) lo = mid + 1; else if (ids[mid] > id) hi = mid - 1; else return mid }
  return -1
}
const edges = new Map() // índice de nodo → [[índice, coste]]
const link = (a, b, w) => { if (!edges.has(a)) edges.set(a, []); edges.get(a).push([b, w]) }
let ways = 0
await new Promise((ok, fail) => createReadStream(FILE).pipe(parseOSM()).on('data', (items) => {
  for (const it of items) {
    if (it.type === 'node') {
      if (it.lon < PROVINCE.west - 0.05 || it.lon > PROVINCE.east + 0.05 || it.lat < PROVINCE.south - 0.05 || it.lat > PROVINCE.north + 0.05) continue
      if (n === cap) {
        cap *= 2
        const a = new Float64Array(cap); a.set(ids); ids = a
        const b = new Float64Array(cap); b.set(lons); lons = b
        const c = new Float64Array(cap); c.set(lats); lats = c
      }
      ids[n] = it.id; lons[n] = it.lon; lats[n] = it.lat; n++
    } else if (it.type === 'way') {
      const t = it.tags ?? {}
      if (!CAR.test(t.highway ?? '') || t.access === 'no' || t.access === 'private' || t.motor_vehicle === 'no' || t.motorcar === 'no') continue
      // Las pistas y los accesos de servicio, más «caros»: solo si no hay carretera
      const cost = t.highway === 'track' ? 2.5 : t.highway === 'service' ? 1.8 : 1
      const idx = it.refs.map(find)
      let used = false
      for (let i = 1; i < idx.length; i++) {
        const a = idx[i - 1], b = idx[i]
        if (a < 0 || b < 0) continue
        const d = metres([lons[a], lats[a]], [lons[b], lats[b]]) * cost
        link(a, b, d)
        link(b, a, t.oneway === 'yes' ? d * 4 : d) // a contramano, solo si no queda otra
        used = true
      }
      if (used) ways++
    }
  }
}).on('end', ok).on('error', fail))
console.log('vías para coche:', ways, '· nodos con vía:', edges.size)
const coordOf = (i) => [lons[i], lats[i]]

// Cuadrícula de los nodos con vía, para buscar el más cercano deprisa
const CELL = 0.01
const grid = new Map()
for (const i of edges.keys()) {
  const g = `${Math.floor(lons[i] / CELL)},${Math.floor(lats[i] / CELL)}`
  if (!grid.has(g)) grid.set(g, [])
  grid.get(g).push(i)
}

function nearest(p) {
  const gx = Math.floor(p[0] / CELL), gy = Math.floor(p[1] / CELL)
  for (let r = 1; r <= 30; r++) {
    let best = null, bestD = Infinity
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const id of grid.get(`${gx + i},${gy + j}`) ?? []) {
      const d = metres(p, coordOf(id))
      if (d < bestD) { bestD = d; best = id }
    }
    if (best && bestD < r * CELL * 90000) return [best, bestD]
  }
  throw new Error(`sin carretera cerca de ${p}`)
}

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
  if (!prev.has(to) && from !== to) return null
  const path = [to]
  while (path[0] !== from) path.unshift(prev.get(path[0]))
  return path.map(coordOf)
}

const round = ([x, y]) => [Number(x.toFixed(5)), Number(y.toFixed(5))]
const out = {}
for (const tour of TOURS.filter((t) => t.mode === 'car')) {
  const legs = []
  for (let i = 1; i < tour.stops.length; i++) {
    const a = placeById(tour.stops[i - 1]).coords, b = placeById(tour.stops[i]).coords
    const [na, da] = nearest(a), [nb, db] = nearest(b)
    const path = shortestPath(na, nb)
    if (!path) throw new Error(`sin camino de ${tour.stops[i - 1]} a ${tour.stops[i]}`)
    const line = [a, ...path, b]
    const length = line.slice(1).reduce((s, p, j) => s + metres(line[j], p), 0)
    legs.push({ from: tour.stops[i - 1], to: tour.stops[i], metres: Math.round(length), line: simplify(line, 0.00005).map(round) })
    console.log(`  ${tour.id}: ${tour.stops[i - 1]} → ${tour.stops[i]} ${(length / 1000).toFixed(1)} km (a la carretera: ${Math.round(da)} m y ${Math.round(db)} m)`)
  }
  out[tour.id] = { legs }
}
writeFileSync(new URL('../src/data/routes.json', import.meta.url), JSON.stringify(out))
