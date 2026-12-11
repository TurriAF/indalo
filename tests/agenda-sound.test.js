import { describe, it, expect } from 'vitest'
import { easterSunday, occurrence, agendaFor, AGENDA } from '../src/data/agenda.js'
import { mix, distanceToLines } from '../src/sound.js'
import { liveMatch, kickoff, PARTIDOS, matchEvents } from '../src/data/partidos.js'

const byId = (id) => AGENDA.find((e) => e.id === id)

describe('agenda', () => {
  it('calcula el Domingo de Resurrección', () => {
    expect(easterSunday(2024)).toBe('2024-03-31')
    expect(easterSunday(2025)).toBe('2025-04-20')
    expect(easterSunday(2027)).toBe('2027-03-28')
  })
  it('Semana Santa va de Ramos a Resurrección', () => {
    expect(occurrence(byId('semana-santa'), 2027)).toEqual({ from: '2027-03-21', to: '2027-03-28' })
  })
  it('la Feria sin fechas anunciadas no inventa días', () => {
    expect(occurrence(byId('feria'), 2027)).toBeNull()
  })
  it('hoy, lo próximo y lo pendiente', () => {
    const d = agendaFor('2026-12-26')
    expect(d.now.map((e) => e.id)).toEqual(['pendon'])
    expect(d.next.map((e) => e.id)).toContain('reyes')
    expect(d.next.find((e) => e.id === 'reyes')).toMatchObject({ from: '2027-01-05', inDays: 10 })
    expect(agendaFor('2027-07-20').pending.map((e) => e.id)).toEqual(['feria', 'pescador-carboneras'])
    expect(agendaFor('2027-03-01').pending).toEqual([])
  })
  it('cada evento tiene textos en los dos idiomas', () => {
    for (const ev of AGENDA) for (const k of ['name', 'text']) { expect(ev[k].es).toBeTruthy(); expect(ev[k].en).toBeTruthy() }
  })
})

describe('sonido', () => {
  const coast = [[[0, 0], [0.1, 0]]]
  it('mide la distancia a la costa', () => {
    expect(distanceToLines([0.05, 0], coast)).toBeCloseTo(0, 3)
    expect(distanceToLines([0.05, 0.009], coast)).toBeGreaterThan(950)
  })
  it('el mar suena junto a la costa y no tierra adentro', () => {
    expect(mix({ seaDistance: 50, zoom: 16, phase: 'dia' }).sea).toBeGreaterThan(0.9)
    expect(mix({ seaDistance: 5000, zoom: 16, phase: 'dia' }).sea).toBe(0)
  })
  it('gaviotas de día junto al mar; grillos de noche tierra adentro; nada de eso con lluvia', () => {
    expect(mix({ seaDistance: 100, zoom: 16, phase: 'dia' }).gulls).toBeGreaterThan(0)
    expect(mix({ seaDistance: 100, zoom: 16, phase: 'noche' }).gulls).toBe(0)
    expect(mix({ seaDistance: 4000, zoom: 16, phase: 'noche' }).crickets).toBeGreaterThan(0)
    const wet = mix({ seaDistance: 100, zoom: 16, phase: 'dia', sky: 'lluvia' })
    expect(wet.rain).toBeGreaterThan(0)
    expect(wet.gulls).toBe(0)
  })
  it('la afición solo suena si hay partido y el mapa mira al estadio', () => {
    expect(mix({ seaDistance: 9e9, zoom: 16, phase: 'dia', match: false, stadiumDistance: 0 }).crowd).toBe(0)
    expect(mix({ seaDistance: 9e9, zoom: 16, phase: 'dia', match: true, stadiumDistance: 200 }).crowd).toBeGreaterThan(0.9)
    expect(mix({ seaDistance: 9e9, zoom: 16, phase: 'dia', match: true, stadiumDistance: 6000 }).crowd).toBe(0)
  })
  it('detecta un partido en juego en hora de Almería', () => {
    const list = [{ inicio: '2027-01-17T18:30', rival: 'X' }]
    const t = kickoff('2027-01-17T18:30', 60) // 17:30 UTC
    expect(new Date(t).toISOString()).toBe('2027-01-17T17:30:00.000Z')
    expect(liveMatch(t + 3600000, 60, list)).toBeTruthy()
    expect(liveMatch(t - 60000, 60, list)).toBeNull()
    expect(liveMatch(t + 3 * 3600000, 60, list)).toBeNull()
  })
  it('el calendario de partidos solo hace sonar los que tienen hora', () => {
    // Almería–Albacete, viernes 11 de diciembre de 2026 a las 20:30 (en invierno, UTC+1)
    const t = kickoff('2026-12-11T20:30', 60)
    expect(liveMatch(t + 1800000, 60)).toMatchObject({ rival: 'Albacete BP' })
    // Las jornadas sin hora no suenan nunca
    expect(liveMatch(Date.parse('2027-01-10T17:00:00Z'), 60)).toBeNull()
    expect(PARTIDOS.every((p) => p.rival && (p.inicio || p.jornada))).toBe(true)
  })
  it('los partidos salen en la agenda: el día con hora o el fin de semana de la jornada', () => {
    const today = agendaFor('2026-12-11')
    expect(today.now.map((e) => e.name.es)).toContain('UD Almería – Albacete BP')
    const ev = matchEvents().find((e) => e.name.es.includes('Las Palmas'))
    expect(occurrence(ev, 2027)).toEqual({ from: '2027-01-08', to: '2027-01-11' })
    expect(ev.text.es).toMatch(/aún no ha fijado/)
  })
  it('fiestas de los pueblos: fin de semana del mes y domingo más próximo', () => {
    // Último fin de semana de junio de 2027: sábado 26 y domingo 27
    expect(occurrence(byId('san-isidro-el-ejido'), 2027)).toEqual({ from: '2027-06-26', to: '2027-06-27' })
    // 15 de mayo de 2027 es sábado: el domingo más próximo es el 16
    expect(occurrence(byId('san-isidro-mojacar'), 2027)).toEqual({ from: '2027-05-16', to: '2027-05-16' })
    // 15 de mayo de 2026 es viernes: el domingo más próximo es el 17
    expect(occurrence(byId('san-isidro-mojacar'), 2026)).toEqual({ from: '2026-05-17', to: '2026-05-17' })
    expect(agendaFor('2027-04-25').now.map((e) => e.id)).toEqual(expect.arrayContaining(['san-marcos-adra', 'san-marcos-purchena']))
    expect(AGENDA.filter((e) => e.source).every((e) => e.source.startsWith('https://es.wikipedia.org/wiki/'))).toBe(true)
  })
})
