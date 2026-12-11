// Horario y precio de cada lugar según OpenStreetMap (extracto de Geofabrik, ODbL) → src/data/hours.json
// Se busca, a menos de 400 m del lugar, un elemento de OSM con nombre parecido que tenga opening_hours, fee o charge.
// En la ficha se muestran tal cual, con aviso de que pueden cambiar y enlace al elemento de OSM.
import { createReadStream, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { PROVINCE } from '../render/area.js'
import { PLACES } from '../src/data/places.js'

const require = createRequire(import.meta.url)
const parseOSM = require('osm-pbf-parser')
const FILE = new URL('../data/geofabrik/andalucia-latest.osm.pbf', import.meta.url)

const inProv = (lon, lat) => lon >= PROVINCE.west && lon <= PROVINCE.east && lat >= PROVINCE.south && lat <= PROVINCE.north
// Solo lo que se visita: museos, monumentos, iglesias, mercados, castillos, miradores… (no tiendas ni consultorios)
const visitable = (t) => 'historic' in t || /^(museum|attraction|viewpoint|gallery|artwork)$/.test(t.tourism ?? '')
  || /^(place_of_worship|marketplace|arts_centre)$/.test(t.amenity ?? '') || /^(nature_reserve|park)$/.test(t.leisure ?? '')
  || t.building === 'castle' || t.man_made === 'lighthouse'
const useful = (t) => t.name && (t.opening_hours || t.fee || t.charge) && visitable(t)

// Nombres: sin tildes ni palabras vacías, para comparar
const STOP = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'en', 'a', 'al', 'san', 'santa', 'iglesia', 'museo', 'castillo', 'playa', 'torre', 'parque', 'natural', 'almeria', 'plaza'])
const words = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w))
const metres = ([a, b], [c, d]) => Math.hypot((c - a) * 111320 * Math.cos((b * Math.PI) / 180), (d - b) * 110540)

let cap = 1 << 22, n = 0
let ids = new Float64Array(cap), lons = new Float32Array(cap), lats = new Float32Array(cap)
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
const found = []
await new Promise((ok, fail) => createReadStream(FILE).pipe(parseOSM()).on('data', (items) => {
  for (const it of items) {
    if (it.type === 'node') {
      if (!inProv(it.lon, it.lat)) continue
      if (n === cap) {
        cap *= 2
        const a = new Float64Array(cap); a.set(ids); ids = a
        const b = new Float32Array(cap); b.set(lons); lons = b
        const c = new Float32Array(cap); c.set(lats); lats = c
      }
      ids[n] = it.id; lons[n] = it.lon; lats[n] = it.lat; n++
      if (it.tags && useful(it.tags)) found.push({ osm: `node/${it.id}`, at: [it.lon, it.lat], tags: it.tags })
    } else if (it.type === 'way' && it.tags && useful(it.tags)) {
      let sx = 0, sy = 0, k = 0
      for (const r of it.refs) { const i = find(r); if (i >= 0) { sx += lons[i]; sy += lats[i]; k++ } }
      if (k) found.push({ osm: `way/${it.id}`, at: [sx / k, sy / k], tags: it.tags })
    }
  }
}).on('end', ok).on('error', fail))
console.log('elementos de OSM con horario o precio:', found.length)

const hours = {}
for (const p of PLACES) {
  if (p.category === 'pueblo') continue // un pueblo entero no tiene horario
  const mine = new Set([...words(p.name.es), ...words(p.name.en)])
  let best = null
  for (const f of found) {
    const d = metres(p.coords, f.at)
    if (d > 400) continue
    const shared = words(f.tags.name).filter((w) => mine.has(w)).length
    if (!shared) continue
    const score = shared * 1000 - d
    if (!best || score > best.score) best = { ...f, score, d }
  }
  if (!best) continue
  const t = best.tags
  const fee = t.fee === 'no' ? 'no' : t.fee === 'yes' || t.charge ? 'yes' : null
  hours[p.id] = { osm: best.osm, ...(t.opening_hours && { hours: t.opening_hours }), ...(fee && { fee }), ...(t.charge && { charge: t.charge }) }
  console.log(p.id.padEnd(20), `${t.name} (${Math.round(best.d)} m)`.padEnd(50), t.opening_hours ?? '', t.fee ?? '', t.charge ?? '')
}
writeFileSync(new URL('../src/data/hours.json', import.meta.url), JSON.stringify(hours, null, 1))
console.log('lugares con horario o precio:', Object.keys(hours).length)
