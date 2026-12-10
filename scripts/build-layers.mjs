// Convierte data/osm.json en capas listas para dibujar (data/layers.json):
// coordenadas en Mercator normalizado [0,1], clasificadas por tipo y con un índice por rejilla.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { BBOX } from '../render/area.js'
import { classify } from '../render/classify.js'
import { mercator } from '../render/geo.js'

const osm = JSON.parse(await readFile(new URL('../data/osm.json', import.meta.url), 'utf8'))

const r7 = (v) => Math.round(v * 1e8) / 1e8
const proj = (g) => g.map((p) => {
  const [x, y] = mercator(p.lon, p.lat)
  return [r7(x), r7(y)]
})
const same = (a, b) => a[0] === b[0] && a[1] === b[1]

// Une tramos de línea por sus extremos (costa, anillos de multipolígonos)
function mergeLines(lines) {
  const pool = lines.map((l) => [...l])
  const out = []
  while (pool.length) {
    let cur = pool.shift()
    let grew = true
    while (grew) {
      grew = false
      for (let i = 0; i < pool.length; i++) {
        const l = pool[i]
        if (same(cur.at(-1), l[0])) cur = cur.concat(l.slice(1))
        else if (same(cur[0], l.at(-1))) cur = l.concat(cur.slice(1))
        else if (same(cur.at(-1), l.at(-1))) cur = cur.concat([...l].reverse().slice(1))
        else if (same(cur[0], l[0])) cur = [...l].reverse().concat(cur.slice(1))
        else continue
        pool.splice(i, 1)
        grew = true
        break
      }
    }
    out.push(cur)
  }
  return out
}

const features = []
let fid = 0
const add = (kind, geom, extra = {}) => features.push({ id: fid++, kind, geom, ...extra })

const coast = []
for (const e of osm.elements) {
  const t = e.tags ?? {}
  if (t.natural === 'coastline' && e.geometry) {
    coast.push(proj(e.geometry))
    continue
  }
  const kind = classify(t)
  if (!kind) continue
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

// Mar: se recorta la costa a una caja algo mayor que el mapa y se cierra por el borde de la caja,
// por el lado que deja dentro la bahía de Almería (la costa de OSM lleva la tierra a la izquierda).
const coastLines = mergeLines(coast).sort((a, b) => b.length - a.length)
const M = 0.03
const [qx0, qy0] = mercator(BBOX.west - M, BBOX.north + M)
const [qx1, qy1] = mercator(BBOX.east + M, BBOX.south - M)
const inBox = ([x, y]) => x > qx0 && x < qx1 && y > qy0 && y < qy1
// Punto del borde de la caja donde el tramo a→b (a dentro, b fuera) la cruza
function exitPoint(a, b) {
  let t = 1
  for (const [d, lo, hi] of [[0, qx0, qx1], [1, qy0, qy1]]) {
    const delta = b[d] - a[d]
    if (delta > 0 && b[d] > hi) t = Math.min(t, (hi - a[d]) / delta)
    if (delta < 0 && b[d] < lo) t = Math.min(t, (lo - a[d]) / delta)
  }
  return [r7(a[0] + (b[0] - a[0]) * t), r7(a[1] + (b[1] - a[1]) * t)]
}
// El tramo de costa más largo dentro de la caja
let best = null
for (const line of coastLines) {
  let run = []
  const flush = () => { if (!best || run.length > best.length) best = run; run = [] }
  line.forEach((p, i) => {
    if (inBox(p)) {
      if (!run.length && i > 0) run.push(exitPoint(p, line[i - 1]))
      run.push(p)
    } else if (run.length) {
      run.push(exitPoint(line[i - 1], p))
      flush()
    }
  })
  if (run.length) flush()
}
const main = best
// Posición a lo largo del perímetro de la caja (sentido horario en pantalla: arriba, derecha, abajo, izquierda)
const W = qx1 - qx0, H = qy1 - qy0
const perim = ([x, y]) => {
  const e = 1e-7
  if (Math.abs(y - qy0) < e) return x - qx0
  if (Math.abs(x - qx1) < e) return W + (y - qy0)
  if (Math.abs(y - qy1) < e) return W + H + (qx1 - x)
  return 2 * W + H + (qy1 - y)
}
const corners = [[W, [qx1, qy0]], [W + H, [qx1, qy1]], [2 * W + H, [qx0, qy1]], [2 * W + 2 * H, [qx0, qy0]]]
function closeRing(dir) {
  const total = 2 * W + 2 * H
  const from = perim(main.at(-1)), to = perim(main[0])
  const path = []
  const span = dir > 0 ? (to - from + total) % total : (from - to + total) % total
  const cs = corners.flatMap(([t, p]) => [[t, p], [t - total, p], [t + total, p]])
    .map(([t, p]) => [dir > 0 ? (t - from + total * 2) % total : (from - t + total * 2) % total, p])
    .filter(([d]) => d > 0 && d < span)
    .sort((a, b) => a[0] - b[0])
  const seenC = new Set()
  for (const [, p] of cs) { const k = p.join(); if (!seenC.has(k)) { seenC.add(k); path.push(p) } }
  return [...main, ...path, main[0]]
}
const inside = (ring, [x, y]) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
const bay = mercator(-2.45, 36.78)
const ring = [1, -1].map(closeRing).find((r) => inside(r, bay))
if (!ring) throw new Error('No se pudo cerrar el mar')
features.unshift({ id: -1, kind: 'sea', geom: [ring], area: true })
features.push({ id: -2, kind: 'coastline', geom: main })

// Caja de cada elemento, para filtrar rápido por tesela
for (const f of features) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  const pts = f.area ? f.geom.flat() : f.geom
  for (const [x, y] of pts) {
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }
  f.bbox = [minX, minY, maxX, maxY]
}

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
// Solo hacen falta los trozos que tocan la zona del mapa (el mar y la costa se salen mucho)
const [bx0, by0] = mercator(BBOX.west, BBOX.north)
const [bx1, by1] = mercator(BBOX.east, BBOX.south)
const wanted = []
for (const [k, list] of chunks) {
  const [cx, cy] = k.split('_').map(Number)
  if (cx < Math.floor(bx0 * n) || cx > Math.floor(bx1 * n) || cy < Math.floor(by0 * n) || cy > Math.floor(by1 * n)) continue
  await writeFile(new URL(`${k}.json`, dir), JSON.stringify({ features: list }))
  wanted.push(k)
  console.log('trozo', k, list.length, 'elementos')
}
await writeFile(new URL('index.json', dir), JSON.stringify({ z: CHUNK_Z, chunks: wanted }))
console.log(counts, 'costa:', coastLines.length, 'tramos,', main.length, 'puntos')
