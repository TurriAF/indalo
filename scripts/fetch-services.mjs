// Descarga de OpenStreetMap (ODbL) los servicios útiles de la zona: paradas de autobús, salud, farmacias,
// polideportivos, mercados, wifi gratis y bicis. Una sola consulta pequeña → data/osm-services.json
import { writeFile } from 'node:fs/promises'
import { BBOX } from '../render/area.js'

const b = `${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east}`
const query = `[out:json][timeout:120];
(
  node["highway"="bus_stop"](${b});
  nwr["amenity"~"^(hospital|clinic|doctors|pharmacy|marketplace|bicycle_rental|bicycle_parking)$"](${b});
  nwr["healthcare"="centre"](${b});
  nwr["leisure"="sports_centre"](${b});
  nwr["internet_access"~"^(wlan|wifi)$"](${b});
);
out center tags;`

for (let attempt = 1; ; attempt++) {
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'indalo-map-builder/0.1' },
    body: 'data=' + encodeURIComponent(query),
  }).catch(() => null)
  const text = res?.ok ? await res.text() : null
  let json = null
  try { json = text && JSON.parse(text) } catch { json = null }
  if (json?.elements) {
    await writeFile(new URL('../data/osm-services.json', import.meta.url), text)
    console.log('elementos:', json.elements.length)
    break
  }
  if (attempt >= 25) throw new Error('Overpass no responde')
  console.log(`Overpass ${res?.status ?? 'sin conexión'}, reintento en ${Math.min(90, 15 * attempt)} s`)
  await new Promise((ok) => setTimeout(ok, Math.min(90, 15 * attempt) * 1000))
}
