// Búsqueda local, sin servidor: lugares con historia y calles con nombre de OpenStreetMap.
import { PLACES } from './data/places.js'
import { towns, streets } from './data/streets.json'

// Sin tildes ni mayúsculas: «almeria» encuentra «Almería»
export const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// Un pueblo que ya es un lugar con historia (Roquetas, Pechina…) no se repite como pueblo
const placeNames = new Set(PLACES.map((p) => normalize(p.name.es)))

const index = [
  ...PLACES.map((p) => ({ kind: 'place', id: p.id, coords: p.coords, names: [p.name.es, p.name.en], keys: [normalize(p.name.es), normalize(p.name.en)] })),
  ...towns.filter(([name]) => !placeNames.has(normalize(name))).map(([name, lon, lat]) => ({ kind: 'town', id: `pueblo:${name}`, coords: [lon, lat], names: [name, name], keys: [normalize(name)] })),
  ...streets.map(([name, lon, lat, town]) => ({ kind: 'street', id: `calle:${name}|${town}`, coords: [lon, lat], town, names: [name, name], keys: [normalize(name)] })),
]

// Puntuación: el nombre empieza por lo buscado > una palabra empieza por ello > lo contiene.
// Con la misma puntuación van primero los lugares con historia, luego los pueblos y luego las calles.
function score(keys, words, whole) {
  let best = 0
  for (const key of keys) {
    if (!words.every((w) => key.includes(w))) continue
    const s = key.startsWith(whole) ? 3 : words.every((w) => key.split(/[\s'-]+/).some((part) => part.startsWith(w))) ? 2 : 1
    best = Math.max(best, s)
  }
  return best
}

const RANK = { place: 0, town: 1, street: 2 }

export function search(query, lang = 'es', limit = 8) {
  const whole = normalize(query)
  if (whole.length < 2) return []
  const words = whole.split(/\s+/)
  return index
    .map((item) => ({ item, s: score(item.keys, words, whole) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || RANK[a.item.kind] - RANK[b.item.kind] || a.item.names[0].length - b.item.names[0].length)
    .slice(0, limit)
    .map(({ item }) => ({ kind: item.kind, id: item.id, coords: item.coords, town: item.town, name: item.names[lang === 'en' ? 1 : 0] }))
}
