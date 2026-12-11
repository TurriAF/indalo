// Servicios para el panel «Servicios»: data/osm-services.json + carriles bici de data/osm.json → src/data/services.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { BBOX, PROVINCE } from '../render/area.js'

const round = (n) => Math.round(n * 1e5) / 1e5
const inside = ([lon, lat]) => lon >= BBOX.west && lon <= BBOX.east && lat >= BBOX.south && lat <= BBOX.north
const svc = JSON.parse(readFileSync(new URL('../data/osm-services.json', import.meta.url)))
// Resto de la provincia (scripts/pbf-services.mjs): se añade lo que cae fuera de la zona de Almería
const provFile = new URL('../data/osm-services-provincia.json', import.meta.url)
const inProvince = ([lon, lat]) => lon >= PROVINCE.west && lon <= PROVINCE.east && lat >= PROVINCE.south && lat <= PROVINCE.north
if (existsSync(provFile)) {
  for (const e of JSON.parse(readFileSync(provFile)).elements) {
    const lon = e.lon ?? e.center?.lon, lat = e.lat ?? e.center?.lat
    if (!inside([lon, lat])) svc.elements.push({ ...e, outside: true })
  }
}

function category(t) {
  if (t.highway === 'bus_stop') return 'bus'
  if (['hospital', 'clinic', 'doctors'].includes(t.amenity) || t.healthcare === 'centre') return 'salud'
  if (t.amenity === 'pharmacy') return 'farmacia'
  if (t.leisure === 'sports_centre') return 'deporte'
  if (t.amenity === 'marketplace') return 'mercado'
  if (t.amenity === 'bicycle_rental' || t.amenity === 'bicycle_parking') return 'bici'
  if (t.internet_access === 'wlan' || t.internet_access === 'wifi') return 'wifi'
  return null
}

const points = []
const seen = new Set()
for (const e of svc.elements) {
  const t = e.tags ?? {}
  const cat = category(t)
  const lon = e.lon ?? e.center?.lon, lat = e.lat ?? e.center?.lat
  if (!cat || lon == null || !(e.outside ? inProvince([lon, lat]) : inside([lon, lat]))) continue
  const key = `${cat}${round(lon)}${round(lat)}`
  if (seen.has(key)) continue
  seen.add(key)
  // Detalle útil: líneas de autobús, si el wifi es gratis, si es alquiler o aparcamiento de bicis
  const extra = cat === 'bus' ? (t.route_ref ?? '')
    : cat === 'wifi' ? (t['internet_access:fee'] === 'no' ? 'gratis' : '')
    : cat === 'bici' ? (t.amenity === 'bicycle_rental' ? 'alquiler' : 'aparcamiento')
    : cat === 'salud' ? (t.amenity === 'hospital' ? 'hospital' : '')
    : ''
  points.push([cat, round(lon), round(lat), t.name ?? '', extra])
}

// Añadidos a mano: lo que aún no está en OpenStreetMap (data/services-extra.json)
const extra = JSON.parse(readFileSync(new URL('../data/services-extra.json', import.meta.url)))
for (const [cat, lon, lat, name = '', detail = ''] of extra.points) points.push([cat, round(lon), round(lat), name, detail])

// Senderos y miradores de la provincia (npm run pbf-trails → data/osm-trails.json). Cada sendero, con un punto en su
// mitad para listarlo; sus líneas van en src/data/trails.json, que solo se descarga al encender los senderos
const trailsFile = new URL('../data/osm-trails.json', import.meta.url)
if (existsSync(trailsFile)) {
  const { trails, viewpoints } = JSON.parse(readFileSync(trailsFile))
  for (const [lon, lat, name] of viewpoints) points.push(['mirador', round(lon), round(lat), name, 'mirador'])
  for (const tr of trails) points.push(['sendero', round(tr.at[0]), round(tr.at[1]), tr.name, [tr.ref, tr.distance && `${tr.distance} km`].filter(Boolean).join(' · ')])
  writeFileSync(new URL('../src/data/trails.json', import.meta.url), JSON.stringify(trails.flatMap((tr) => tr.lines)))
}

const osm = JSON.parse(readFileSync(new URL('../data/osm.json', import.meta.url)))
const cycleways = osm.elements
  .filter((e) => e.type === 'way' && e.tags?.highway === 'cycleway' && e.geometry)
  .map((e) => e.geometry.map((g) => [round(g.lon), round(g.lat)]))
  .filter((line) => line.some(inside))

writeFileSync(new URL('../src/data/services.json', import.meta.url), JSON.stringify({ points, cycleways }))
const count = {}
for (const [c] of points) count[c] = (count[c] ?? 0) + 1
console.log(count, 'carriles bici:', cycleways.length)
