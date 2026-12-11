// Descarga de OpenStreetMap (ODbL) los datos de toda la provincia, en dos niveles:
//   comarca: lo que se ve de lejos (costa, agua, suelo, invernaderos, carreteras, espacios protegidos, picos…),
//            en una rejilla de trozos → data/osm-provincia/comarca/{fila}_{col}.json
//   detalle: calles y edificios de cada casco urbano de render/zones.js → data/osm-provincia/detalle/{n}.json
// Cada trozo se guarda al bajarlo: si se corta, se vuelve a lanzar y sigue por donde iba.
// La zona de Almería (BBOX) ya tiene sus datos completos en data/osm-parts (npm run fetch-osm).
import { mkdir } from 'node:fs/promises'
import { PROVINCE, BBOX } from '../render/area.js'
import { ZONES } from '../render/zones.js'
import { overpass, wait } from './overpass.mjs'

const ROOT = new URL('../data/osm-provincia/', import.meta.url)
const which = process.argv[2] ?? 'todo'

const comarcaQuery = (b) => `[out:json][timeout:90][maxsize:268435456];
(
  way["natural"~"^(coastline|beach|sand|scrub|grassland|bare_rock|cliff|wood|water|heath|wetland)$"](${b});
  relation["natural"~"^(beach|water|scrub|bare_rock|wood|heath|wetland)$"](${b});
  node["natural"="peak"]["name"](${b});
  way["landuse"](${b});
  relation["landuse"](${b});
  way["building"="greenhouse"](${b});
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link)$"](${b});
  way["waterway"~"^(river|stream|wadi|canal)$"](${b});
  way["railway"="rail"](${b});
  way["aeroway"~"^(runway|aerodrome)$"](${b});
  way["leisure"~"^(nature_reserve|golf_course|marina)$"](${b});
  relation["leisure"="nature_reserve"](${b});
  relation["boundary"~"^(protected_area|national_park)$"](${b});
  way["man_made"~"^(pier|breakwater|lighthouse)$"](${b});
  node["place"~"^(city|town|village|hamlet)$"](${b});
);
out geom;`

// La consulta de detalle es la misma que la de la zona de Almería (scripts/fetch-osm.mjs)
const detailQuery = (b) => `[out:json][timeout:90][maxsize:268435456];
(
  way["natural"~"coastline|beach|sand|scrub|grassland|bare_rock|cliff|wood|tree_row|water|heath"](${b});
  way["highway"](${b});
  way["building"](${b});
  relation["building"](${b});
  way["landuse"](${b});
  way["leisure"~"park|garden|pitch|stadium|playground|marina|sports_centre|golf_course"](${b});
  way["waterway"](${b});
  way["railway"](${b});
  way["man_made"~"pier|breakwater|groyne|lighthouse|bridge"](${b});
  way["historic"](${b});
  relation["historic"](${b});
  way["amenity"~"parking|school|university|hospital"](${b});
  node["place"~"city|town|village|hamlet|suburb|neighbourhood|quarter"](${b});
  way["barrier"="city_wall"](${b});
  way["area:highway"](${b});
);
out geom;`

const bbox = ({ south, west, north, east }) => `${south.toFixed(4)},${west.toFixed(4)},${north.toFixed(4)},${east.toFixed(4)}`
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const detailFile = (z) => `detalle/${slug(z.name)}.json`
const insideCity = ({ lon, lat }) => lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north

if (which === 'todo' || which === 'comarca') {
  await mkdir(new URL('comarca/', ROOT), { recursive: true })
  const COLS = 10, ROWS = 9
  const dLon = (PROVINCE.east - PROVINCE.west) / COLS, dLat = (PROVINCE.north - PROVINCE.south) / ROWS
  let n = 0
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const b = { south: PROVINCE.south + r * dLat, west: PROVINCE.west + c * dLon }
    b.north = b.south + dLat; b.east = b.west + dLon
    const label = `comarca ${++n}/${ROWS * COLS}`
    const { json, cached } = await overpass(comarcaQuery(bbox(b)), new URL(`comarca/${r}_${c}.json`, ROOT), { label })
    console.log(`${label}: ${json.elements.length} elementos${cached ? ' (ya estaba)' : ''}`)
    if (!cached) await wait(8)
  }
}

if (which === 'todo' || which === 'detalle') {
  await mkdir(new URL('detalle/', ROOT), { recursive: true })
  const zones = ZONES.filter((z) => !insideCity(z))
  for (const [i, z] of zones.entries()) {
    const dLat = z.r / 110540, dLon = z.r / (111320 * Math.cos((z.lat * Math.PI) / 180))
    const b = { south: z.lat - dLat, north: z.lat + dLat, west: z.lon - dLon, east: z.lon + dLon }
    const label = `detalle ${i + 1}/${zones.length} ${z.name}`
    const { json, cached } = await overpass(detailQuery(bbox(b)), new URL(detailFile(z), ROOT), { label })
    console.log(`${label}: ${json.elements.length} elementos${cached ? ' (ya estaba)' : ''}`)
    if (!cached) await wait(5)
  }
}
