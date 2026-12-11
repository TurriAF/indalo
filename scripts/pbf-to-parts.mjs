// Convierte el extracto de OpenStreetMap de Geofabrik (data/geofabrik/andalucia-latest.osm.pbf, ODbL) en los mismos
// archivos que daba Overpass, con su formato «out geom»:
//   data/osm-provincia/comarca/{fila}_{col}.json  lo que se ve de lejos (mismos filtros que scripts/fetch-province.mjs)
//   data/osm-provincia/detalle/{pueblo}.json      calles y edificios de cada casco urbano de render/zones.js
// Dos pasadas por el archivo: primero las relaciones (para saber qué vías sin etiquetas forman sus anillos),
// después los nodos y las vías. Los nodos se guardan en arrays con tipo para que quepan en memoria.
import { createReadStream } from 'node:fs'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { PROVINCE, BBOX } from '../render/area.js'
import { ZONES } from '../render/zones.js'

const require = createRequire(import.meta.url)
const parseOSM = require('osm-pbf-parser')
const FILE = new URL('../data/geofabrik/andalucia-latest.osm.pbf', import.meta.url)
const OUT = new URL('../data/osm-provincia/', import.meta.url)

// ── Filtros (los mismos que las consultas de Overpass) ──
const NAT_WAY = /^(coastline|beach|sand|scrub|grassland|bare_rock|cliff|wood|water|heath|wetland)$/
const NAT_REL = /^(beach|water|scrub|bare_rock|wood|heath|wetland)$/
const ROAD = /^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link)$/
function comarca(type, t) {
  if (type === 'node') return (t.natural === 'peak' && t.name) || /^(city|town|village|hamlet)$/.test(t.place ?? '')
  if (type === 'way') return NAT_WAY.test(t.natural ?? '') || 'landuse' in t || t.building === 'greenhouse' || ROAD.test(t.highway ?? '')
    || /^(river|stream|wadi|canal)$/.test(t.waterway ?? '') || t.railway === 'rail' || /^(runway|aerodrome)$/.test(t.aeroway ?? '')
    || /^(nature_reserve|golf_course|marina)$/.test(t.leisure ?? '') || /^(pier|breakwater|lighthouse)$/.test(t.man_made ?? '')
  return NAT_REL.test(t.natural ?? '') || 'landuse' in t || t.leisure === 'nature_reserve' || /^(protected_area|national_park)$/.test(t.boundary ?? '')
}
function detail(type, t) {
  if (type === 'node') return /city|town|village|hamlet|suburb|neighbourhood|quarter/.test(t.place ?? '')
  if (type === 'way') return /coastline|beach|sand|scrub|grassland|bare_rock|cliff|wood|tree_row|water|heath/.test(t.natural ?? '')
    || 'highway' in t || 'building' in t || 'landuse' in t || /park|garden|pitch|stadium|playground|marina|sports_centre|golf_course/.test(t.leisure ?? '')
    || 'waterway' in t || 'railway' in t || /pier|breakwater|groyne|lighthouse|bridge/.test(t.man_made ?? '') || 'historic' in t
    || /parking|school|university|hospital/.test(t.amenity ?? '') || t.barrier === 'city_wall' || 'area:highway' in t
  return 'building' in t || 'historic' in t
}

// ── Zonas: rejilla de comarca y cajas de los cascos urbanos ──
const M = 0.1 // margen para guardar nodos: las vías que salen un poco de la provincia siguen enteras
const inBox = (lon, lat, b, m = 0) => lon >= b.west - m && lon <= b.east + m && lat >= b.south - m && lat <= b.north + m
const COLS = 10, ROWS = 9
const dLon = (PROVINCE.east - PROVINCE.west) / COLS, dLat = (PROVINCE.north - PROVINCE.south) / ROWS
const cellOf = (lon, lat) => {
  const c = Math.min(COLS - 1, Math.max(0, Math.floor((lon - PROVINCE.west) / dLon)))
  const r = Math.min(ROWS - 1, Math.max(0, Math.floor((lat - PROVINCE.south) / dLat)))
  return `${r}_${c}`
}
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
const insideCity = (z) => z.lon > BBOX.west && z.lon < BBOX.east && z.lat > BBOX.south && z.lat < BBOX.north
const zones = ZONES.filter((z) => !insideCity(z)).map((z) => {
  const dy = z.r / 110540, dx = z.r / (111320 * Math.cos((z.lat * Math.PI) / 180))
  return { file: slug(z.name), west: z.lon - dx, east: z.lon + dx, south: z.lat - dy, north: z.lat + dy }
})
const boxHits = (bb, z) => bb[0] <= z.east && bb[2] >= z.west && bb[1] <= z.north && bb[3] >= z.south

const read = (onItems) => new Promise((ok, fail) => {
  createReadStream(FILE).pipe(parseOSM())
    .on('data', onItems).on('end', ok).on('error', fail)
})
const t0 = Date.now()
const secs = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`

// ── Pasada 1: relaciones que nos interesan y las vías que las forman ──
const relations = []
const memberWays = new Set()
await read((items) => {
  for (const it of items) {
    if (it.type !== 'relation') continue
    const t = it.tags ?? {}
    const c = comarca('relation', t), d = detail('relation', t)
    if (!c && !d) continue
    if (t.type !== 'multipolygon' && t.type !== 'boundary') continue
    relations.push({ id: it.id, tags: t, members: it.members, c, d })
    for (const m of it.members) if (m.type === 'way') memberWays.add(m.id)
  }
})
console.log('pasada 1:', relations.length, 'relaciones,', memberWays.size, 'vías miembro ·', secs())

// ── Pasada 2: nodos (dentro de la provincia + margen) y vías ──
let cap = 1 << 22, n = 0
let ids = new Float64Array(cap), lons = new Int32Array(cap), lats = new Int32Array(cap)
const push = (id, lon, lat) => {
  if (n === cap) {
    cap *= 2
    const a = new Float64Array(cap); a.set(ids); ids = a
    const b = new Int32Array(cap); b.set(lons); lons = b
    const c = new Int32Array(cap); c.set(lats); lats = c
  }
  ids[n] = id; lons[n] = Math.round(lon * 1e7); lats[n] = Math.round(lat * 1e7); n++
}
let sorted = true, lastId = -Infinity
const find = (id) => {
  let lo = 0, hi = n - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (ids[mid] < id) lo = mid + 1
    else if (ids[mid] > id) hi = mid - 1
    else return mid
  }
  return -1
}
const comarcaOut = new Map() // celda → elementos
const detailOut = new Map(zones.map((z) => [z.file, []]))
const addComarca = (cell, el) => { if (!comarcaOut.has(cell)) comarcaOut.set(cell, []); comarcaOut.get(cell).push(el) }
const wayGeom = new Map() // vías miembro de relaciones: id → geometría
const geomOf = (refs) => {
  const g = []
  for (const r of refs) {
    const i = find(r)
    if (i >= 0) g.push({ lat: lats[i] / 1e7, lon: lons[i] / 1e7 })
  }
  return g
}
const bboxOf = (g) => {
  let w = Infinity, s = Infinity, e = -Infinity, nn = -Infinity
  for (const p of g) { if (p.lon < w) w = p.lon; if (p.lon > e) e = p.lon; if (p.lat < s) s = p.lat; if (p.lat > nn) nn = p.lat }
  return [w, s, e, nn]
}
let nWays = 0
await read((items) => {
  for (const it of items) {
    if (it.type === 'node') {
      if (!inBox(it.lon, it.lat, PROVINCE, M)) continue
      if (it.id < lastId) sorted = false
      lastId = it.id
      push(it.id, it.lon, it.lat)
      const t = it.tags
      if (!t || !Object.keys(t).length || !inBox(it.lon, it.lat, PROVINCE)) continue
      const el = { type: 'node', id: it.id, lat: it.lat, lon: it.lon, tags: t }
      if (comarca('node', t)) addComarca(cellOf(it.lon, it.lat), el)
      if (detail('node', t)) for (const z of zones) if (inBox(it.lon, it.lat, z)) detailOut.get(z.file).push(el)
    } else if (it.type === 'way') {
      const t = it.tags ?? {}
      const isMember = memberWays.has(it.id)
      const c = comarca('way', t), d = detail('way', t)
      if (!c && !d && !isMember) continue
      const g = geomOf(it.refs)
      if (g.length < 2) continue
      if (isMember) wayGeom.set(it.id, g)
      if (!c && !d) continue
      const bb = bboxOf(g)
      // La costa se guarda también un poco fuera de la provincia: así cruza siempre el borde de la caja del mar
      const mm = t.natural === 'coastline' ? M : 0
      if (bb[0] > PROVINCE.east + mm || bb[2] < PROVINCE.west - mm || bb[1] > PROVINCE.north + mm || bb[3] < PROVINCE.south - mm) continue
      const el = { type: 'way', id: it.id, tags: t, geometry: g }
      if (c) { addComarca(cellOf(g[0].lon, g[0].lat), el); nWays++ }
      if (d) for (const z of zones) if (boxHits(bb, z)) detailOut.get(z.file).push(el)
    }
  }
})
if (!sorted) throw new Error('Los nodos del PBF no vienen ordenados por id')
console.log('pasada 2:', n, 'nodos en la provincia,', nWays, 'vías de comarca ·', secs())

// ── Relaciones con la geometría de sus vías ──
let nRels = 0
for (const r of relations) {
  const members = r.members.filter((m) => m.type === 'way' && wayGeom.has(m.id))
    .map((m) => ({ type: 'way', ref: m.id, role: m.role, geometry: wayGeom.get(m.id) }))
  if (!members.length) continue
  const bb = bboxOf(members.flatMap((m) => m.geometry))
  if (bb[0] > PROVINCE.east || bb[2] < PROVINCE.west || bb[1] > PROVINCE.north || bb[3] < PROVINCE.south) continue
  const el = { type: 'relation', id: r.id, tags: r.tags, members }
  if (r.c) { addComarca(cellOf((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2), el); nRels++ }
  if (r.d) for (const z of zones) if (boxHits(bb, z)) detailOut.get(z.file).push(el)
}

// ── Escritura ──
await rm(new URL('comarca/', OUT), { recursive: true, force: true })
await rm(new URL('detalle/', OUT), { recursive: true, force: true })
await mkdir(new URL('comarca/', OUT), { recursive: true })
await mkdir(new URL('detalle/', OUT), { recursive: true })
let bytes = 0
const stamp = { generator: 'indalo pbf-to-parts', osm3s: { copyright: 'The data included in this document is from www.openstreetmap.org. The data is made available under ODbL.' } }
for (const [cell, elements] of comarcaOut) {
  const s = JSON.stringify({ ...stamp, elements })
  bytes += s.length
  await writeFile(new URL(`comarca/${cell}.json`, OUT), s)
}
for (const [file, elements] of detailOut) {
  const s = JSON.stringify({ ...stamp, elements })
  bytes += s.length
  await writeFile(new URL(`detalle/${file}.json`, OUT), s)
}
console.log(`comarca: ${comarcaOut.size} trozos, ${nRels} relaciones · detalle: ${detailOut.size} pueblos · ${(bytes / 1e6).toFixed(0)} MB · ${secs()}`)
