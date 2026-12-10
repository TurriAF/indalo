// Qué teselas del zoom máximo (z17) merecen dibujarse: donde hay ciudad (edificios, sin contar invernaderos),
// más un margen de una tesela, y alrededor de cada lugar con historia. En el resto, el mapa amplía la de z16.
// → data/detail-tiles.json (para render-tiles) y public/tiles/17.json (para el visor)
import { readFileSync, writeFileSync } from 'node:fs'
import { BBOX, MAX_TILE_ZOOM } from '../render/area.js'
import { tileRange, mercator } from '../render/geo.js'
import { PLACES } from '../src/data/places.js'

const Z = MAX_TILE_ZOOM, N = 2 ** Z
const MIN_BUILDINGS = Number(process.argv[2] ?? 6)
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
const keep = new Set()
const addAround = (x, y, r) => { for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) keep.add(`${x + dx},${y + dy}`) }
for (const [key, n] of counts) if (n >= MIN_BUILDINGS) { const [x, y] = key.split(',').map(Number); addAround(x, y, 1) }
for (const p of PLACES) { const [mx, my] = mercator(...p.coords); addAround(Math.floor(mx * N), Math.floor(my * N), 2) }

// Solo las que caen dentro de la zona del mapa
const r = tileRange(BBOX, Z)
const list = [...keep].map((k) => k.split(',').map(Number)).filter(([x, y]) => x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY)
list.sort((a, b) => a[0] - b[0] || a[1] - b[1])
const total = (r.maxX - r.minX + 1) * (r.maxY - r.minY + 1)
writeFileSync(new URL('../data/detail-tiles.json', import.meta.url), JSON.stringify(list))
// Para el visor: por columna x, las filas y que existen (compacto)
const byX = {}
for (const [x, y] of list) (byX[x] ??= []).push(y)
writeFileSync(new URL('../public/tiles/17.json', import.meta.url), JSON.stringify(byX))
console.log(`z${Z}: ${list.length} de ${total} teselas (${Math.round((100 * list.length) / total)} %)`)
