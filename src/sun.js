// Altura del sol sobre el horizonte en Almería, calculada en el navegador (fórmulas de la NOAA).
// Con ella el mapa cambia de luz: día, hora dorada, crepúsculo y noche.
import { CENTER } from '../render/area.js'

const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI

export function sunElevation(date, lat = CENTER.lat, lon = CENTER.lon) {
  const jd = date.getTime() / 86400000 + 2440587.5
  const t = (jd - 2451545) / 36525
  const l0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360
  const m = 357.52911 + t * (35999.05029 - 0.0001537 * t)
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
  const c = Math.sin(rad(m)) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(rad(2 * m)) * (0.019993 - 0.000101 * t) + Math.sin(rad(3 * m)) * 0.000289
  const omega = 125.04 - 1934.136 * t
  const lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(rad(omega))
  const eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60
  const eps = eps0 + 0.00256 * Math.cos(rad(omega))
  const decl = deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(lambda))))
  const y = Math.tan(rad(eps / 2)) ** 2
  const eqTime = 4 * deg(y * Math.sin(2 * rad(l0)) - 2 * e * Math.sin(rad(m)) + 4 * e * y * Math.sin(rad(m)) * Math.cos(2 * rad(l0)) - 0.5 * y * y * Math.sin(4 * rad(l0)) - 1.25 * e * e * Math.sin(2 * rad(m)))
  const minutesUtc = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60
  const trueSolar = (((minutesUtc + eqTime + 4 * lon) % 1440) + 1440) % 1440
  const hourAngle = trueSolar / 4 < 0 ? trueSolar / 4 + 180 : trueSolar / 4 - 180
  const cosZenith = Math.sin(rad(lat)) * Math.sin(rad(decl)) + Math.cos(rad(lat)) * Math.cos(rad(decl)) * Math.cos(rad(hourAngle))
  return 90 - deg(Math.acos(Math.min(1, Math.max(-1, cosZenith))))
}

// Fases de luz según la altura del sol, en grados
export function lightPhase(elevation) {
  if (elevation >= 8) return 'dia'
  if (elevation >= -0.8) return 'dorada'
  if (elevation >= -7) return 'crepusculo'
  return 'noche'
}

// Diferencia en minutos entre la hora de Madrid y UTC en esa fecha (60 en invierno, 120 en verano)
export function madridOffset(date) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', timeZoneName: 'shortOffset' }).formatToParts(date)
  const name = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+1'
  const [, sign = '+', h = '1', m = '0'] = name.match(/GMT([+-])(\d+)(?::(\d+))?/) ?? []
  return (sign === '-' ? -1 : 1) * (Number(h) * 60 + Number(m))
}

// ?hora=21:30 fuerza una hora de Almería (hoy) para ver el mapa de noche o al atardecer
export function forcedDate(search, now = new Date()) {
  const value = new URLSearchParams(search).get('hora')
  const match = value?.match(/^(\d{1,2})(?::(\d{2}))?$/)
  if (!match) return null
  const h = Number(match[1])
  const min = Number(match[2] ?? 0)
  if (h > 23 || min > 59) return null
  const offset = madridOffset(now)
  const local = new Date(now.getTime() + offset * 60000)
  const utc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), h, min) - offset * 60000
  return new Date(utc)
}
