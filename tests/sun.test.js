import { describe, it, expect } from 'vitest'
import { sunElevation, lightPhase, forcedDate, madridOffset } from '../src/sun.js'

describe('sol y luz del mapa', () => {
  it('el sol se pone cuando dice Open-Meteo (10 dic 2026, 17:53 en Almería)', () => {
    expect(sunElevation(new Date('2026-12-10T16:53:00Z'))).toBeCloseTo(-0.8, 0)
    expect(sunElevation(new Date('2026-12-10T07:11:00Z'))).toBeCloseTo(-0.8, 0)
  })

  it('a mediodía de verano el sol está muy alto, a medianoche muy bajo', () => {
    expect(sunElevation(new Date('2026-06-21T12:10:00Z'))).toBeGreaterThan(74)
    expect(sunElevation(new Date('2026-06-21T23:00:00Z'))).toBeLessThan(-25)
  })

  it('fases de luz', () => {
    expect(lightPhase(40)).toBe('dia')
    expect(lightPhase(3)).toBe('dorada')
    expect(lightPhase(-4)).toBe('crepusculo')
    expect(lightPhase(-20)).toBe('noche')
  })

  it('hora de Madrid: invierno +1, verano +2', () => {
    expect(madridOffset(new Date('2026-12-10T12:00:00Z'))).toBe(60)
    expect(madridOffset(new Date('2026-07-10T12:00:00Z'))).toBe(120)
  })

  it('?hora=21:30 fija esa hora de Almería, hoy', () => {
    const now = new Date('2026-12-10T10:00:00Z')
    expect(forcedDate('?hora=21:30', now).toISOString()).toBe('2026-12-10T20:30:00.000Z')
    expect(forcedDate('?hora=7', now).toISOString()).toBe('2026-12-10T06:00:00.000Z')
    expect(lightPhase(sunElevation(forcedDate('?hora=23:00', now)))).toBe('noche')
  })

  it('una hora mal escrita se ignora', () => {
    for (const q of ['', '?hora=25:00', '?hora=12:75', '?hora=tarde']) expect(forcedDate(q)).toBeNull()
  })
})
