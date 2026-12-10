// Descarga los datos de OpenStreetMap de la zona del mapa (licencia ODbL) a data/osm.json.
// La zona es grande, así que se pide por trozos, con pausas, y se juntan sin repetir elementos.
import { writeFile, readFile, mkdir } from 'node:fs/promises'
import { BBOX } from '../render/area.js'

const COLS = 4, ROWS = 3
// Servidores públicos de Overpass: si uno está saturado se prueba el siguiente
// (otros servidores públicos se pueden añadir aquí; en diciembre de 2026 los alternativos fallaban)
const SERVERS = ['https://overpass-api.de/api/interpreter']
// Cada trozo se guarda al bajarlo: si algo falla, al volver a lanzar el script se sigue por donde iba
const PARTS = new URL('../data/osm-parts/', import.meta.url)
await mkdir(PARTS, { recursive: true })
const query = (b) => `[out:json][timeout:300];
(
  way["natural"~"coastline|beach|sand|scrub|grassland|bare_rock|cliff|wood|tree_row|water|heath"](${b});
  relation["natural"~"beach|water|scrub|bare_rock"](${b});
  way["highway"](${b});
  way["building"](${b});
  relation["building"](${b});
  way["landuse"](${b});
  relation["landuse"](${b});
  way["leisure"~"park|garden|pitch|stadium|playground|marina|sports_centre|golf_course"](${b});
  relation["leisure"~"park|garden|stadium|marina|golf_course"](${b});
  way["waterway"](${b});
  way["railway"](${b});
  way["aeroway"~"runway|taxiway|apron"](${b});
  way["man_made"~"pier|breakwater|groyne|lighthouse|bridge"](${b});
  way["historic"](${b});
  relation["historic"](${b});
  way["amenity"~"parking|school|university|hospital"](${b});
  node["place"~"city|town|village|hamlet|suburb|neighbourhood|quarter"](${b});
  way["barrier"="city_wall"](${b});
  way["area:highway"](${b});
);
out geom;`

const seen = new Map()
const dLon = (BBOX.east - BBOX.west) / COLS, dLat = (BBOX.north - BBOX.south) / ROWS
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const s = BBOX.south + r * dLat, w = BBOX.west + c * dLon
  const b = `${s.toFixed(4)},${w.toFixed(4)},${(s + dLat).toFixed(4)},${(w + dLon).toFixed(4)}`
  const part = new URL(`${r}_${c}.json`, PARTS)
  const cached = await readFile(part, 'utf8').catch(() => null)
  if (cached) {
    for (const e of JSON.parse(cached).elements) seen.set(`${e.type}/${e.id}`, e)
    console.log(`trozo ${r * COLS + c + 1}/${COLS * ROWS}: ya estaba (total ${seen.size})`)
    continue
  }
  for (let attempt = 1; ; attempt++) {
    const server = SERVERS[(attempt - 1) % SERVERS.length]
    const res = await fetch(server, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'indalo-map-builder/0.1' },
      body: 'data=' + encodeURIComponent(query(b)),
    }).catch((err) => ({ ok: false, status: 'sin conexión', text: async () => String(err) }))
    let json = null
    let text = ''
    if (res.ok) {
      text = await res.text()
      try { json = JSON.parse(text) } catch { json = null }
      if (json?.remark?.includes('runtime error')) json = null
    }
    if (json) {
      await writeFile(part, text)
      for (const e of json.elements) seen.set(`${e.type}/${e.id}`, e)
      console.log(`trozo ${r * COLS + c + 1}/${COLS * ROWS}: ${json.elements.length} elementos (total ${seen.size})`)
      break
    }
    const detail = (json === null && text ? text : await res.text().catch(() => '')).slice(0, 160).replace(/\s+/g, ' ')
    if (attempt >= 25) throw new Error(`Overpass ${res.status}: ${detail}`)
    console.log(`${new URL(server).host} ${res.status} ${detail.slice(0, 90)} → reintento en ${Math.min(90, 15 * attempt)} s`)
    await new Promise((ok) => setTimeout(ok, Math.min(90, 15 * attempt) * 1000))
  }
  await new Promise((ok) => setTimeout(ok, 5000))
}
// Nombres de ciudad, pueblos y barrios de toda la zona, en una consulta pequeña aparte
{
  const part = new URL('places.json', PARTS)
  let text = await readFile(part, 'utf8').catch(() => null)
  for (let attempt = 1; !text; attempt++) {
    const b = `${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east}`
    const res = await fetch(SERVERS[0], { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'indalo-map-builder/0.1' }, body: 'data=' + encodeURIComponent(`[out:json][timeout:60];node["place"~"city|town|village|hamlet|suburb|neighbourhood|quarter"](${b});out;`) }).catch(() => null)
    if (res?.ok) { text = await res.text(); await writeFile(part, text) }
    else if (attempt >= 20) throw new Error('Overpass: sin nombres de lugares')
    else await new Promise((ok) => setTimeout(ok, 20000))
  }
  for (const e of JSON.parse(text).elements) seen.set(`${e.type}/${e.id}`, e)
}
await writeFile(new URL('../data/osm.json', import.meta.url), JSON.stringify({ elements: [...seen.values()] }))
console.log('elementos:', seen.size)
