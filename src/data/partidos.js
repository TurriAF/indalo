// Partidos de la UD Almería en casa (Power Horse Stadium), para que el mapa suene a estadio mientras se juegan.
// Rellenar al publicarse el calendario: fecha y hora de inicio en hora de Almería, y el rival.
// Ejemplo: { inicio: '2027-01-17T18:30', rival: 'Málaga CF' }
export const PARTIDOS = []

const MATCH_MS = 2 * 60 * 60 * 1000 // del pitido inicial al final, con el descanso, unas dos horas

// Convierte '2027-01-17T18:30' (hora de Almería) en instante; offset en minutos respecto a UTC
export const kickoff = (inicio, offsetMin) => Date.parse(`${inicio}:00Z`) - offsetMin * 60000

export function liveMatch(now, offsetMin, list = PARTIDOS) {
  return list.find((p) => { const t = kickoff(p.inicio, offsetMin); return now >= t && now < t + MATCH_MS }) ?? null
}
