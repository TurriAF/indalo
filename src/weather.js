// Tiempo, sol y mar de cada zona (weatherZones.js) desde Open-Meteo (gratis, sin clave). Se guarda 10 minutos en
// localStorage, por zona.
import { ZONES } from './weatherZones.js'

const KEY = 'indalo:tiempo'
export const TTL = 10 * 60 * 1000
const TZ = 'timezone=Europe%2FMadrid'
const urlTiempo = (z) => `https://api.open-meteo.com/v1/forecast?latitude=${z.lat}&longitude=${z.lon}&current=temperature_2m,weather_code,is_day,wind_speed_10m&daily=sunrise,sunset,uv_index_max&forecast_days=1&${TZ}`
const urlMar = ([lon, lat]) => `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,sea_surface_temperature&${TZ}`

// Códigos WMO → tipo de tiempo (texto en weatherText.js) e icono propio
export function describe(code) {
  if (code === 0) return { kind: 'sol', icon: 'sol' }
  if (code <= 2) return { kind: 'solnube', icon: 'solnube' }
  if (code === 3) return { kind: 'nube', icon: 'nube' }
  if (code === 45 || code === 48) return { kind: 'niebla', icon: 'niebla' }
  if (code >= 51 && code <= 67) return { kind: 'lluvia', icon: 'lluvia' }
  if (code >= 71 && code <= 77) return { kind: 'nieve', icon: 'nube' }
  if (code >= 80 && code <= 82) return { kind: 'chubascos', icon: 'lluvia' }
  if (code >= 95) return { kind: 'tormenta', icon: 'tormenta' }
  return { kind: 'variable', icon: 'solnube' }
}

// «2026-12-10T08:11» → «08:11» (Open-Meteo ya da la hora de Madrid)
const hhmm = (iso) => (typeof iso === 'string' ? iso.slice(11, 16) : null)
const num = (n, digits = 0) => (typeof n === 'number' ? Number(n.toFixed(digits)) : null)

async function getSea(fetcher, point) {
  if (!point) return null
  try {
    const res = await fetcher(urlMar(point))
    if (!res.ok) return null
    const { current } = await res.json()
    return { temp: num(current.sea_surface_temperature), waves: num(current.wave_height, 1) }
  } catch {
    return null // sin datos del mar el resto sigue funcionando
  }
}

export async function getWeather(now = Date.now(), store = globalThis.localStorage, fetcher = globalThis.fetch, zone = ZONES[0]) {
  const key = zone.id === 'almeria' ? KEY : `${KEY}:${zone.id}`
  try {
    const cached = JSON.parse(store?.getItem(key) ?? 'null')
    if (cached && now - cached.at < TTL && cached.data?.sun) return cached.data
  } catch { /* caché dañada: se vuelve a pedir */ }
  const [res, sea] = await Promise.all([fetcher(urlTiempo(zone)), getSea(fetcher, zone.sea)])
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const { current, daily } = await res.json()
  const data = {
    temp: Math.round(current.temperature_2m),
    code: current.weather_code,
    isDay: current.is_day === 1,
    wind: Math.round(current.wind_speed_10m),
    sun: { rise: hhmm(daily?.sunrise?.[0]), set: hhmm(daily?.sunset?.[0]), uv: num(daily?.uv_index_max?.[0]) },
    sea,
  }
  try { store?.setItem(key, JSON.stringify({ at: now, data })) } catch { /* sin espacio: no pasa nada */ }
  return data
}
