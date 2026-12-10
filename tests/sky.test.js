import { describe, it, expect } from 'vitest'
import { skyFromWeather } from '../src/Sky.jsx'

describe('cielo según el tiempo', () => {
  it('sin datos, cielo despejado', () => expect(skyFromWeather(null)).toBe('claro'))
  it('traduce los códigos de Open-Meteo', () => {
    expect(skyFromWeather({ code: 0 })).toBe('claro')
    expect(skyFromWeather({ code: 3 })).toBe('nubes')
    expect(skyFromWeather({ code: 45 })).toBe('niebla')
    expect(skyFromWeather({ code: 61 })).toBe('lluvia')
    expect(skyFromWeather({ code: 81 })).toBe('chubascos')
    expect(skyFromWeather({ code: 95 })).toBe('tormenta')
    expect(skyFromWeather({ code: 73 })).toBe('nieve')
  })
})
