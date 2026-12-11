// Agenda propia de Almería: fiestas que vuelven cada año. Textos para revisar por David antes de publicar.
// Cuándo:
//   fixed: ['MM-DD', 'MM-DD']          mismas fechas cada año
//   easter: [desde, hasta]             días respecto al Domingo de Resurrección
//   approx: { month, es, en }          fechas que cambian; `dates` por año cuando se anuncien
import soundscape from './soundscape.json'
import { matchEvents } from './partidos.js'
import { PROVINCE_AGENDA } from './agenda-provincia.js'

export const AGENDA = [
  {
    id: 'reyes',
    name: { es: 'Cabalgata de Reyes', en: 'Three Kings Parade' },
    text: {
      es: 'La tarde del 5 de enero, los Reyes Magos recorren el centro de Almería repartiendo caramelos.',
      en: 'On the evening of 5 January, the Three Wise Men parade through central Almería throwing sweets.',
    },
    place: 'paseo',
    fixed: ['01-05', '01-05'],
  },
  {
    id: 'carnaval',
    name: { es: 'Carnaval', en: 'Carnival' },
    text: {
      es: 'Comparsas, chirigotas y disfraces por las calles en los días antes de la Cuaresma.',
      en: 'Carnival bands, satirical songs and fancy dress in the streets in the days before Lent.',
    },
    easter: [-51, -47],
  },
  {
    id: 'semana-santa',
    name: { es: 'Semana Santa', en: 'Holy Week' },
    text: {
      es: 'Del Domingo de Ramos al de Resurrección, las cofradías sacan sus pasos en procesión por el centro histórico.',
      en: 'From Palm Sunday to Easter Sunday, the brotherhoods carry their floats in procession through the old town.',
    },
    place: 'catedral',
    easter: [-7, 0],
  },
  {
    id: 'cruces',
    name: { es: 'Cruces de Mayo', en: 'May Crosses' },
    text: {
      es: 'Plazas, patios y calles se adornan con cruces de flores, y alrededor de ellas hay música y comida.',
      en: 'Squares, courtyards and streets are decorated with crosses of flowers, with music and food around them.',
    },
    fixed: ['05-01', '05-03'],
  },
  {
    id: 'san-juan',
    name: { es: 'Noche de San Juan', en: "St John's Eve" },
    text: {
      es: 'La noche más corta del año se celebra en las playas, con hogueras y un baño a medianoche.',
      en: 'The shortest night of the year is celebrated on the beaches, with bonfires and a midnight swim.',
    },
    place: 'zapillo',
    fixed: ['06-23', '06-23'],
  },
  {
    id: 'carmen',
    name: { es: 'Virgen del Carmen', en: 'Our Lady of Mount Carmel' },
    text: {
      es: 'La patrona de los marineros sale en procesión, y en muchos barrios y pueblos de la costa también por el mar.',
      en: "The sailors' patron saint is carried in procession, and in many coastal neighbourhoods and towns also out to sea.",
    },
    fixed: ['07-16', '07-16'],
  },
  {
    id: 'feria',
    name: { es: 'Feria de Almería', en: 'Almería Fair' },
    text: {
      es: 'Fiestas en honor a la Virgen del Mar, patrona de Almería: feria de día por el centro, y casetas y atracciones de noche en el recinto ferial.',
      en: "Festivities for the Virgen del Mar, Almería's patron saint: a daytime fair in the centre, and marquees and rides at the fairground at night.",
    },
    coords: soundscape.fair,
    approx: { month: 8, es: 'Última semana de agosto', en: 'Last week of August' },
    dates: {}, // p. ej. 2027: ['2027-08-21', '2027-08-28'] cuando el Ayuntamiento las anuncie
  },
  {
    id: 'pendon',
    name: { es: 'Día del Pendón', en: 'Day of the Banner' },
    text: {
      es: 'El Pendón de Castilla sale del Ayuntamiento en procesión cívica para recordar la entrada de los Reyes Católicos en Almería el 26 de diciembre de 1489.',
      en: 'The Banner of Castile is carried out of the Town Hall in a civic procession to recall the Catholic Monarchs entering Almería on 26 December 1489.',
    },
    place: 'plaza-vieja',
    fixed: ['12-26', '12-26'],
  },
  // Fiestas de los pueblos (src/data/agenda-provincia.js) y partidos de la UD Almería en casa (src/data/partidos.js)
  ...PROVINCE_AGENDA,
  ...matchEvents(),
]

// Domingo de Resurrección (algoritmo gregoriano anónimo), como 'YYYY-MM-DD'
export function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const DAY = 86400000
const toDay = (s) => Date.parse(`${s}T00:00:00Z`)
const fromDay = (n) => new Date(n).toISOString().slice(0, 10)

// Fechas de un evento en un año: { from, to } o null si aún no se sabe
export function occurrence(ev, year) {
  if (ev.fixed) return { from: `${year}-${ev.fixed[0]}`, to: `${year}-${ev.fixed[1]}` }
  if (ev.easter) {
    const e = toDay(easterSunday(year))
    return { from: fromDay(e + ev.easter[0] * DAY), to: fromDay(e + ev.easter[1] * DAY) }
  }
  if (ev.weekend) {
    // n-ésimo sábado del mes (n = -1: el último), y el domingo siguiente
    const { month, n } = ev.weekend
    const sats = []
    for (let day = 1; day <= 31; day++) {
      const d = new Date(Date.UTC(year, month - 1, day))
      if (d.getUTCMonth() !== month - 1) break
      if (d.getUTCDay() === 6) sats.push(d.getTime())
    }
    const sat = n < 0 ? sats.at(n) : sats[n - 1]
    return { from: fromDay(sat), to: fromDay(sat + DAY) }
  }
  if (ev.nearSunday) {
    const target = toDay(`${year}-${ev.nearSunday}`)
    const dow = new Date(target).getUTCDay()
    const sunday = target + (dow <= 3 ? -dow : 7 - dow) * DAY
    return { from: fromDay(sunday), to: fromDay(sunday) }
  }
  const d = ev.dates?.[year]
  return d ? { from: d[0], to: d[1] } : null
}

// Para un día de Almería ('YYYY-MM-DD'): lo que pasa hoy, lo próximo (en `days` días) y lo que aún no tiene fecha
export function agendaFor(today, { days = 45, list = AGENDA } = {}) {
  const t = toDay(today), year = Number(today.slice(0, 4))
  const now = [], next = [], pending = []
  for (const ev of list) {
    const occ = [occurrence(ev, year), occurrence(ev, year + 1)].filter(Boolean)
    const current = occ.find((o) => toDay(o.from) <= t && t <= toDay(o.to))
    if (current) { now.push({ ...ev, ...current }); continue }
    const soon = occ.find((o) => toDay(o.from) > t && toDay(o.from) - t <= days * DAY)
    if (soon) { next.push({ ...ev, ...soon, inDays: Math.round((toDay(soon.from) - t) / DAY) }); continue }
    if (ev.approx && !occ.length) {
      const month = Number(today.slice(5, 7))
      const ahead = (ev.approx.month - month + 12) % 12
      if (ahead <= 1) pending.push(ev)
    }
  }
  next.sort((a, b) => a.inDays - b.inDays)
  return { now, next, pending }
}
