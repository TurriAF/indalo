// Partidos de la UD Almería en casa (UD Almería Stadium), temporada 2026-27 de LaLiga Hypermotion.
// - Con `inicio` (hora de Almería): día y hora confirmados por LaLiga. El mapa suena a estadio mientras se juegan.
// - Solo con `jornada` (domingo de esa jornada): LaLiga aún no ha fijado el día ni la hora; se juega ese fin de semana.
//   Al anunciarse, añadir `inicio`.
// Fuentes: laliga.com (Almería–Albacete, J18) y el calendario de ESPN (consultados el 11 de diciembre de 2026).
export const PARTIDOS = [
  { inicio: '2026-12-11T20:30', rival: 'Albacete BP' },
  { inicio: '2026-12-19T21:00', rival: 'Real Valladolid' },
  { jornada: '2027-01-10', rival: 'UD Las Palmas' },
  { jornada: '2027-01-24', rival: 'Córdoba CF' },
  { jornada: '2027-02-07', rival: 'SD Eibar' },
  { jornada: '2027-02-21', rival: 'AD Ceuta' },
  { jornada: '2027-03-07', rival: 'CD Castellón' },
  { jornada: '2027-03-21', rival: 'Real Sociedad B' },
  { jornada: '2027-04-11', rival: 'CD Tenerife' },
  { jornada: '2027-04-25', rival: 'Granada CF' },
  { jornada: '2027-05-09', rival: 'CE Sabadell' },
  { jornada: '2027-05-23', rival: 'Girona FC' },
  { jornada: '2027-06-06', rival: 'RCD Mallorca' },
]

const MATCH_MS = 2 * 60 * 60 * 1000 // del pitido inicial al final, con el descanso, unas dos horas

// Convierte '2027-01-17T18:30' (hora de Almería) en instante; offset en minutos respecto a UTC
export const kickoff = (inicio, offsetMin) => Date.parse(`${inicio}:00Z`) - offsetMin * 60000

export function liveMatch(now, offsetMin, list = PARTIDOS) {
  return list.find((p) => { if (!p.inicio) return false; const t = kickoff(p.inicio, offsetMin); return now >= t && now < t + MATCH_MS }) ?? null
}

// Los partidos como citas de la agenda: el día del partido (con su hora) o el fin de semana de la jornada
const shift = (iso, days) => new Date(Date.parse(`${iso}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10)
export function matchEvents(list = PARTIDOS) {
  return list.map((p) => {
    const day = p.inicio ? p.inicio.slice(0, 10) : null
    const hour = p.inicio?.slice(11, 16)
    return {
      id: `partido-${day ?? p.jornada}`,
      name: { es: `UD Almería – ${p.rival}`, en: `UD Almería – ${p.rival}` },
      text: p.inicio
        ? { es: `Partido de liga en el estadio, a las ${hour}.`, en: `League match at the stadium, kick-off ${hour}.` }
        : { es: 'Partido de liga en el estadio ese fin de semana; LaLiga aún no ha fijado el día ni la hora.', en: 'League match at the stadium that weekend; LaLiga has not yet set the day or time.' },
      place: 'estadio',
      dates: Object.fromEntries([[Number((day ?? p.jornada).slice(0, 4)), day ? [day, day] : [shift(p.jornada, -2), shift(p.jornada, 1)]]]),
      match: true,
    }
  })
}
