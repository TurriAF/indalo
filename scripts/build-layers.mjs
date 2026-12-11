// Capas de detalle (calles y edificios): data/osm.json (zona de Almería) y data/osm-provincia/detalle/*.json
// (cascos urbanos de la provincia) → data/layers/{cx}_{cy}.json en la rejilla del zoom 11.
// Coordenadas en Mercator normalizado [0,1], clasificadas por tipo. El mar y la costa son comunes a toda la provincia
// (scripts/build-province.mjs). Los ids salen de los de OpenStreetMap, igual que en las capas de comarca.
import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises'
import { BBOX } from '../render/area.js'
import { ZONES } from '../render/zones.js'
import { mergeLines, bboxOf } from '../render/sea.js'
import { classify } from '../render/classify.js'
import { mercator } from '../render/geo.js'

const sources = [new URL('../data/osm.json', import.meta.url)]
const DETAIL = new URL('../data/osm-provincia/detalle/', import.meta.url)
for (const file of await readdir(DETAIL).catch(() => [])) if (file.endsWith('.json')) sources.push(new URL(file, DETAIL))
const TYPE = { node: 0, way: 1, relation: 2 }
const seen = new Set()
const elements = []
for (const src of sources) {
  for (const e of JSON.parse(await readFile(src, 'utf8')).elements) {
    const id = e.id * 4 + TYPE[e.type]
    if (seen.has(id)) continue
    seen.add(id)
    e.oid = id
    elements.push(e)
  }
}
console.log(sources.length, 'archivos,', elements.length, 'elementos')

const r7 = (v) => Math.round(v * 1e8) / 1e8
const proj = (g) => g.map((p) => {
  const [x, y] = mercator(p.lon, p.lat)
  return [r7(x), r7(y)]
})
const same = (a, b) => a[0] === b[0] && a[1] === b[1]

const features = []
let e
const add = (kind, geom, extra = {}) => features.push({ id: e.oid, kind, geom, ...extra })

for (e of elements) {
  const t = e.tags ?? {}
  if (t.natural === 'coastline') continue
  const kind = classify(t)
  if (!kind || kind === 'peak' || kind === 'protected') continue
  if (e.type === 'node') {
    if (kind.startsWith('label')) add(kind, [proj([e])[0]], { name: t.name })
    continue
  }
  if (e.type === 'way' && e.geometry) {
    const g = proj(e.geometry)
    const closed = g.length > 3 && same(g[0], g.at(-1))
    add(kind, closed ? [g] : g, { area: closed, name: t.name, ...(t.layer ? { layer: Number(t.layer) || 0 } : {}) })
  }
  if (e.type === 'relation' && e.members) {
    const outers = e.members.filter((m) => m.type === 'way' && m.geometry && m.role !== 'inner').map((m) => proj(m.geometry))
    const inners = e.members.filter((m) => m.type === 'way' && m.geometry && m.role === 'inner').map((m) => proj(m.geometry))
    const rings = mergeLines(outers).filter((r) => r.length > 3)
    const holes = mergeLines(inners).filter((r) => r.length > 3)
    if (rings.length) add(kind, [...rings, ...holes], { area: true, name: t.name, holes: holes.length })
  }
}

// Caja de cada elemento, para filtrar rápido por tesela
for (const f of features) f.bbox = bboxOf(f)

const counts = {}
for (const f of features) counts[f.kind] = (counts[f.kind] ?? 0) + 1
// La zona es grande: se guarda en trozos (rejilla del zoom 11) para que el dibujante cargue solo lo que necesita.
// Cada trozo lleva lo que lo toca, con margen para trazos y nombres que asoman desde el vecino.
export const CHUNK_Z = 11
const MARGIN = 2e-4
const n = 2 ** CHUNK_Z
const chunks = new Map()
for (const f of features) {
  const [x0, y0, x1, y1] = f.bbox
  const cx0 = Math.floor((x0 - MARGIN) * n), cx1 = Math.floor((x1 + MARGIN) * n)
  const cy0 = Math.floor((y0 - MARGIN) * n), cy1 = Math.floor((y1 + MARGIN) * n)
  for (let cx = cx0; cx <= cx1; cx++) for (let cy = cy0; cy <= cy1; cy++) {
    const k = `${cx}_${cy}`
    if (!chunks.has(k)) chunks.set(k, [])
    chunks.get(k).push(f)
  }
}
const dir = new URL('../data/layers/', import.meta.url)
await rm(dir, { recursive: true, force: true })
await mkdir(dir, { recursive: true })
// Solo hacen falta los trozos que tocan la zona de Almería o algún casco urbano
const boxes = [BBOX, ...ZONES.map((z) => {
  const dLat = z.r / 110540, dLon = z.r / (111320 * Math.cos((z.lat * Math.PI) / 180))
  return { west: z.lon - dLon, east: z.lon + dLon, south: z.lat - dLat, north: z.lat + dLat }
})].map((b) => {
  const [x0, y0] = mercator(b.west, b.north)
  const [x1, y1] = mercator(b.east, b.south)
  return [Math.floor(x0 * n), Math.floor(y0 * n), Math.floor(x1 * n), Math.floor(y1 * n)]
})
const wanted = []
for (const [k, list] of chunks) {
  const [cx, cy] = k.split('_').map(Number)
  if (!boxes.some(([x0, y0, x1, y1]) => cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1)) continue
  await writeFile(new URL(`${k}.json`, dir), JSON.stringify({ features: list }))
  wanted.push(k)
}
await writeFile(new URL('index.json', dir), JSON.stringify({ z: CHUNK_Z, chunks: wanted }))
console.log(counts)
