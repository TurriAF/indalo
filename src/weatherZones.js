// Zonas del tiempo: la barra muestra el de la zona más cercana a donde mira el mapa. En el área de Almería, siempre el
// de la capital. `sea`: un punto de mar cercano para su temperatura y oleaje (null tierra adentro).
import { BBOX, CENTER } from '../render/area.js'

export const ZONES = [
  { id: 'almeria', name: 'Almería', lon: CENTER.lon, lat: CENTER.lat, sea: [-2.46, 36.826] },
  { id: 'cabo-gata', name: 'San José', lon: -2.11009, lat: 36.7619, sea: [-2.1, 36.745] },
  { id: 'poniente', name: 'El Ejido', lon: -2.81249, lat: 36.77439, sea: [-2.8, 36.69] },
  { id: 'adra', name: 'Adra', lon: -3.02036, lat: 36.74883, sea: [-3.02, 36.72] },
  { id: 'levante', name: 'Mojácar', lon: -1.85101, lat: 37.14021, sea: [-1.8, 37.12] },
  { id: 'carboneras', name: 'Carboneras', lon: -1.89466, lat: 36.99687, sea: [-1.87, 36.98] },
  { id: 'tabernas', name: 'Tabernas', lon: -2.39138, lat: 37.04989, sea: null },
  { id: 'sorbas', name: 'Sorbas', lon: -2.12395, lat: 37.09818, sea: null },
  { id: 'velez', name: 'Vélez-Blanco', lon: -2.09566, lat: 37.69142, sea: null },
  { id: 'almanzora', name: 'Albox', lon: -2.14555, lat: 37.38803, sea: null },
  { id: 'huercal-overa', name: 'Huércal-Overa', lon: -1.94507, lat: 37.3896, sea: null },
  { id: 'filabres', name: 'Bacares', lon: -2.45332, lat: 37.26118, sea: null },
  { id: 'nacimiento', name: 'Fiñana', lon: -2.83971, lat: 37.17097, sea: null },
  { id: 'alpujarra', name: 'Laujar de Andarax', lon: -2.88981, lat: 36.99394, sea: null },
  { id: 'berja', name: 'Berja', lon: -2.94582, lat: 36.84288, sea: null },
]

const inCity = ([lon, lat]) => lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north
const km2 = ([lon, lat], z) => ((z.lon - lon) * Math.cos((lat * Math.PI) / 180)) ** 2 + (z.lat - lat) ** 2

export function zoneFor(center) {
  if (!center || inCity(center)) return ZONES[0]
  return ZONES.reduce((best, z) => (km2(center, z) < km2(center, best) ? z : best))
}
