// Qué teselas se dibujan en cada zoom:
//   z9–z12  todo el rectángulo de la provincia (también el mar y la tierra vecina, con su velo)
//   z13–z14 solo las que tocan tierra de la provincia (en el mar y fuera se amplía la de z12)
//   z15–z16 la zona de Almería entera y los cascos urbanos de render/zones.js
//   z17     donde hay ciudad (al menos N edificios en la tesela, más un margen de una) y alrededor de cada lugar
// → data/tile-list.json (para render-tiles) y public/tiles/available.json (z15–17, para el visor)
import { readFileSync, writeFileSync } from 'node:fs'
import { BBOX, PROVINCE, MIN_ZOOM, COMARCA_MAX_ZOOM, MAX_TILE_ZOOM } from '../render/area.js'
import { tileRange, mercator, unmercator } from '../render/geo.js'
import { ZONES, OUTLINE } from '../render/zones.js'
import { inRing } from '../render/sea.js'
import { PLACES } from '../src/data/places.js'

const MIN_BUILDINGS = Number(process.argv[2] ?? 15)
const list = {}
const add = (z, x, y) => (list[z] ??= new Set()).add(`${x},${y}`)

// Toca tierra de la provincia: alguna esquina o el centro dentro del contorno, o algún vértice del contorno dentro
const touchesProvince = (z, x, y) => {
  const n = 2 ** z
  const [w, nN] = unmercator(x / n, y / n)
  const [e, s] = unmercator((x + 1) / n, (y + 1) / n)
  const probes = [[w, nN], [e, nN], [w, s], [e, s], [(w + e) / 2, (nN + s) / 2]]
  if (probes.some((p) => inRing(OUTLINE, p))) return true
  return OUTLINE.some(([lon, lat]) => lon >= w && lon <= e && lat >= s && lat <= nN)
}
for (let z = MIN_ZOOM; z <= COMARCA_MAX_ZOOM; z++) {
  const r = tileRange(PROVINCE, z)
  for (let x = r.minX; x <= r.maxX; x++) for (let y = r.minY; y <= r.maxY; y++) {
    if (z >= 13 && !touchesProvince(z, x, y)) continue
    add(z, x, y)
  }
}

// Cajas de detalle: la zona de Almería y cada casco urbano
const zoneBoxes = [BBOX, ...ZONES.map((zn) => {
  const dLat = zn.r / 110540, dLon = zn.r / (111320 * Math.cos((zn.lat * Math.PI) / 180))
  return { west: zn.lon - dLon, east: zn.lon + dLon, south: zn.lat - dLat, north: zn.lat + dLat }
})]
for (let z = COMARCA_MAX_ZOOM + 1; z < MAX_TILE_ZOOM; z++) for (const b of zoneBoxes) {
  const r = tileRange(b, z)
  for (let x = r.minX; x <= r.maxX; x++) for (let y = r.minY; y <= r.maxY; y++) add(z, x, y)
}

// z17: edificios por tesela (sin invernaderos) en las capas de detalle
const Z = MAX_TILE_ZOOM, N = 2 ** Z
const index = JSON.parse(readFileSync(new URL('../data/layers/index.json', import.meta.url)))
const counts = new Map()
const seen = new Set()
for (const c of index.chunks) {
  const { features } = JSON.parse(readFileSync(new URL(`../data/layers/${c}.json`, import.meta.url)))
  for (const f of features) {
    if (f.kind !== 'building' || seen.has(f.id)) continue
    seen.add(f.id)
    const [x0, y0, x1, y1] = f.bbox
    const key = `${Math.floor(((x0 + x1) / 2) * N)},${Math.floor(((y0 + y1) / 2) * N)}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
}
const z16 = list[Z - 1]
const around = (x, y, r) => { for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (z16.has(`${(x + dx) >> 1},${(y + dy) >> 1}`)) add(Z, x + dx, y + dy) }
for (const [key, n] of counts) if (n >= MIN_BUILDINGS) { const [x, y] = key.split(',').map(Number); around(x, y, 1) }
for (const p of PLACES) { const [mx, my] = mercator(...p.coords); around(Math.floor(mx * N), Math.floor(my * N), 2) }

const out = {}
const available = {}
for (const [z, set] of Object.entries(list)) {
  out[z] = [...set].map((k) => k.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (Number(z) > COMARCA_MAX_ZOOM) {
    const byX = (available[z] = {})
    for (const [x, y] of out[z]) (byX[x] ??= []).push(y)
  }
}
writeFileSync(new URL('../data/tile-list.json', import.meta.url), JSON.stringify(out))
writeFileSync(new URL('../public/tiles/available.json', import.meta.url), JSON.stringify(available))
console.log(Object.entries(out).map(([z, l]) => `z${z} ${l.length}`).join(' · '), '· total', Object.values(out).reduce((a, l) => a + l.length, 0))
