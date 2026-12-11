// Contorno de la provincia (sin Alborán) y zonas de detalle (cascos urbanos donde se dibujan calles y edificios).
// data/provincia/boundary.json + places.json (Overpass) → render/zones.js
import { readFileSync, writeFileSync } from 'node:fs'
import { simplify } from '../render/geo.js'

const rel = JSON.parse(readFileSync(new URL('../data/provincia/boundary.json', import.meta.url))).elements[0]
const places = [
  ...JSON.parse(readFileSync(new URL('../data/provincia/places.json', import.meta.url))).elements,
  // Cortijadas turísticas; con nombres repetidos tierra adentro, se queda la de la costa (la más al sur)
  ...JSON.parse(readFileSync(new URL('../data/provincia/hamlets.json', import.meta.url))).elements
    .filter((e) => e.tags.place === 'hamlet')
    .sort((a, b) => a.lat - b.lat)
    .filter((e, i, all) => all.findIndex((o) => o.tags.name === e.tags.name) === i),
]

// Une los tramos del contorno en anillos cerrados
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
const pool = rel.members.filter((m) => m.role === 'outer' && m.geometry).map((m) => m.geometry.map((g) => [g.lon, g.lat]))
const rings = []
while (pool.length) {
  let cur = pool.shift()
  for (let grew = true; grew;) {
    grew = false
    for (let i = 0; i < pool.length; i++) {
      const l = pool[i]
      if (same(cur.at(-1), l[0])) cur = cur.concat(l.slice(1))
      else if (same(cur.at(-1), l.at(-1))) cur = cur.concat([...l].reverse().slice(1))
      else if (same(cur[0], l.at(-1))) cur = l.concat(cur.slice(1))
      else if (same(cur[0], l[0])) cur = [...l].reverse().concat(cur.slice(1))
      else continue
      pool.splice(i, 1); grew = true; break
    }
  }
  rings.push(cur)
}
// La península (el anillo más grande); Alborán y los islotes quedan fuera
const mainland = rings.sort((a, b) => b.length - a.length)[0]
const inside = ([x, y], ring = mainland) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

// Pueblos turísticos o con lugares del mapa que merecen calles aunque sean pequeños
const ALWAYS = ['Mojácar', 'San José', 'Rodalquilar', 'Vélez-Blanco', 'Sorbas', 'Laujar de Andarax', 'Purchena', 'Serón', 'Isleta del Moro',
  'Agua Amarga', 'Las Negras', 'Cabo de Gata', 'Villaricos', 'María', 'Ohanes', 'Fondón', 'Abla', 'Lubrín', 'Bédar', 'Lucainena de las Torres', 'Santa Fe de Mondújar',
  // Pueblos pequeños de la Alpujarra, el río Nacimiento, los Filabres y el Andarax (2.ª tanda)
  'Enix', 'Felix', 'Gérgal', 'Senés', 'Velefique', 'Bacares', 'Castro de Filabres', 'Alcolea', 'Bayárcal', 'Paterna del Río', 'Canjáyar',
  'Huécija', 'Rágol', 'Instinción', 'Alboloduy', 'Nacimiento', 'Oria', 'Almócita', 'Padules', 'Terque', 'Tahal', 'Uleila del Campo']
const zones = places
  .filter((p) => p.lat && inside([p.lon, p.lat]))
  .map((p) => ({ name: p.tags.name, lon: p.lon, lat: p.lat, pop: Number(p.tags.population) || 0 }))
  .filter((p) => p.pop >= 1500 || ALWAYS.includes(p.name))
  // Radio en metros según el tamaño del pueblo
  .map((p) => ({ name: p.name, lon: +p.lon.toFixed(5), lat: +p.lat.toFixed(5), r: Math.round(Math.min(3500, Math.max(800, 500 + Math.sqrt(p.pop) * 9))) }))
const missing = ALWAYS.filter((n) => !zones.some((z) => z.name === n))

// Un anillo cerrado empieza y acaba en el mismo punto: se simplifica en dos mitades
const ring = mainland.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)])
const half = Math.floor(ring.length / 2)
const outline = [...simplify(ring.slice(0, half + 1), 0.0001).slice(0, -1), ...simplify(ring.slice(half), 0.0001)]
writeFileSync(new URL('../render/zones.js', import.meta.url), `// Generado por scripts/build-zones.mjs (datos © OpenStreetMap, ODbL)
// Contorno de la provincia de Almería (península) y cascos urbanos con detalle de calles
export const OUTLINE = ${JSON.stringify(outline)}
export const ZONES = ${JSON.stringify(zones)}
`)
console.log('contorno:', mainland.length, '→', outline.length, 'puntos · zonas:', zones.length, missing.length ? '· sin encontrar: ' + missing.join(', ') : '')
