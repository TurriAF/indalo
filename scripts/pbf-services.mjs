// Servicios de toda la provincia sacados del extracto de Geofabrik (ODbL) → data/osm-services-provincia.json,
// con el mismo formato que la consulta de scripts/fetch-services.mjs (out center tags).
// Salud, farmacias, polideportivos y mercados en toda la provincia; paradas de autobús, bicis y wifi solo en los
// cascos con detalle (render/zones.js), para no llenar el mapa de miles de puntos sueltos.
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { PROVINCE } from '../render/area.js'
import { ZONES } from '../render/zones.js'

const require = createRequire(import.meta.url)
const parseOSM = require('osm-pbf-parser')
const FILE = new URL('../data/geofabrik/andalucia-latest.osm.pbf', import.meta.url)

const inProv = (lon, lat) => lon >= PROVINCE.west && lon <= PROVINCE.east && lat >= PROVINCE.south && lat <= PROVINCE.north
const boxes = ZONES.map((z) => {
  const dy = z.r / 110540, dx = z.r / (111320 * Math.cos((z.lat * Math.PI) / 180))
  return [z.lon - dx, z.lat - dy, z.lon + dx, z.lat + dy]
})
const inZone = (lon, lat) => boxes.some(([w, s, e, n]) => lon >= w && lon <= e && lat >= s && lat <= n)
const everywhere = (t) => /^(hospital|clinic|doctors|pharmacy|marketplace)$/.test(t.amenity ?? '') || t.healthcare === 'centre' || t.leisure === 'sports_centre'
const zonesOnly = (t) => t.highway === 'bus_stop' || /^(bicycle_rental|bicycle_parking)$/.test(t.amenity ?? '') || /^(wlan|wifi)$/.test(t.internet_access ?? '')
const wanted = (t, lon, lat) => inProv(lon, lat) && (everywhere(t) || (zonesOnly(t) && inZone(lon, lat)))

// Coordenadas de los nodos de la provincia (para el centro de las vías), en arrays con tipo y ordenados por id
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
const elements = []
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
      if (it.tags && wanted(it.tags, it.lon, it.lat)) elements.push({ type: 'node', id: it.id, lat: it.lat, lon: it.lon, tags: it.tags })
    } else if (it.type === 'way' && it.tags && (everywhere(it.tags) || zonesOnly(it.tags))) {
      let sx = 0, sy = 0, k = 0
      for (const r of it.refs) { const i = find(r); if (i >= 0) { sx += lons[i]; sy += lats[i]; k++ } }
      if (!k) continue
      const center = { lon: sx / k, lat: sy / k }
      if (wanted(it.tags, center.lon, center.lat)) elements.push({ type: 'way', id: it.id, center, tags: it.tags })
    }
  }
}).on('end', ok).on('error', fail))

await writeFile(new URL('../data/osm-services-provincia.json', import.meta.url), JSON.stringify({ elements }))
const count = {}
for (const e of elements) { const t = e.tags; const k = t.highway ?? t.amenity ?? t.healthcare ?? t.leisure ?? 'wifi'; count[k] = (count[k] || 0) + 1 }
console.log(elements.length, 'servicios', count)
