import { describe, it, expect, vi } from 'vitest'
import { getWeather, describe as describeCode, TTL } from '../src/weather.js'
import { WEATHER_TEXT } from '../src/weatherText.js'

const memoryStore = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }
const FORECAST = { current: { temperature_2m: 21.4, weather_code: 1, is_day: 1, wind_speed_10m: 12.2 }, daily: { sunrise: ['2026-12-10T08:11'], sunset: ['2026-12-10T17:53'], uv_index_max: [3.1] } }
const MARINE = { current: { sea_surface_temperature: 17.04, wave_height: 0.14 } }
const reply = (body, ok = true, status = 200) => ({ ok, status, json: async () => body })
const okFetch = (marine = reply(MARINE)) => vi.fn(async (url) => (url.includes('marine') ? marine : reply(FORECAST)))

describe('tiempo, sol y mar', () => {
  it('junta tiempo, sol y mar', async () => {
    const w = await getWeather(1000, memoryStore(), okFetch())
    expect(w).toEqual({ temp: 21, code: 1, isDay: true, wind: 12, sun: { rise: '08:11', set: '17:53', uv: 3 }, sea: { temp: 17, waves: 0.1 } })
  })

  it('si falla el mar, el resto sigue', async () => {
    const w = await getWeather(0, memoryStore(), okFetch(reply(null, false, 500)))
    expect(w.temp).toBe(21)
    expect(w.sea).toBeNull()
  })

  it('usa la caché durante 10 minutos y luego vuelve a pedir', async () => {
    const store = memoryStore(), fetcher = okFetch()
    await getWeather(0, store, fetcher)
    await getWeather(TTL - 1, store, fetcher)
    expect(fetcher).toHaveBeenCalledTimes(2) // tiempo + mar, una sola vez
    await getWeather(TTL + 1, store, fetcher)
    expect(fetcher).toHaveBeenCalledTimes(4)
  })

  it('una caché antigua sin datos del sol se vuelve a pedir', async () => {
    const store = memoryStore()
    store.setItem('indalo:tiempo', JSON.stringify({ at: 0, data: { temp: 10 } }))
    const w = await getWeather(1, store, okFetch())
    expect(w.sun.set).toBe('17:53')
  })

  it('falla con un error claro si Open-Meteo no responde bien', async () => {
    const fetcher = async (url) => (url.includes('marine') ? reply(MARINE) : reply(null, false, 503))
    await expect(getWeather(0, memoryStore(), fetcher)).rejects.toThrow('503')
  })

  it('cada código tiene texto en los dos idiomas', () => {
    for (const code of [0, 1, 3, 45, 61, 73, 81, 95, 99, 20]) {
      const { kind } = describeCode(code)
      expect(WEATHER_TEXT[kind].es).toBeTruthy()
      expect(WEATHER_TEXT[kind].en).toBeTruthy()
    }
  })
})
