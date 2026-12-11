import { useEffect, useRef, useState } from 'react'
import { getWeather, describe } from './weather.js'

// El cielo encima del mapa sigue al tiempo de verdad: sombras de nubes, lluvia, nieve, niebla y relámpagos.
// ?cielo=lluvia|tormenta|nieve|niebla|nubes|claro lo fuerza para probarlo.
const EFFECT = { sol: 'claro', solnube: 'algunas', variable: 'algunas', nube: 'nubes', niebla: 'niebla', lluvia: 'lluvia', chubascos: 'chubascos', tormenta: 'tormenta', nieve: 'nieve' }
const FORCED = new Set(['claro', 'algunas', 'nubes', 'niebla', 'lluvia', 'chubascos', 'tormenta', 'nieve'])

export function skyFromWeather(w) {
  return w ? EFFECT[describe(w.code).kind] ?? 'claro' : 'claro'
}

export function useSky(zone) {
  const forced = new URLSearchParams(location.search).get('cielo')
  const [sky, setSky] = useState(FORCED.has(forced) ? { effect: forced, wind: 15 } : null)
  useEffect(() => {
    if (FORCED.has(forced)) return
    let alive = true
    const load = () => getWeather(Date.now(), globalThis.localStorage, globalThis.fetch, zone).then((w) => alive && setSky({ effect: skyFromWeather(w), wind: w.wind })).catch(() => {})
    load()
    const id = setInterval(load, 10 * 60 * 1000)
    return () => { alive = false; clearInterval(id) }
  }, [zone]) // eslint-disable-line react-hooks/exhaustive-deps
  return sky ?? { effect: 'claro', wind: 0 }
}

const rand = (a, b) => a + Math.random() * (b - a)

export default function Sky({ effect, wind = 10 }) {
  const canvas = useRef(null)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const c = canvas.current
    if (!c || effect === 'claro') return
    const ctx = c.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, last = performance.now()
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = c.clientWidth; h = c.clientHeight
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const cloudy = { algunas: 4, nubes: 9, lluvia: 8, chubascos: 7, tormenta: 10, nieve: 8, niebla: 0 }[effect] ?? 0
    const clouds = Array.from({ length: cloudy }, () => ({ x: rand(-0.2, 1.2), y: rand(0, 1), r: rand(0.18, 0.34), k: rand(0.6, 1.2) }))
    const drops = { lluvia: 3.5, chubascos: 5, tormenta: 6 }[effect] ?? 0
    const flakes = effect === 'nieve'
    const n = Math.round(((w * h) / 9000) * (drops || (flakes ? 2 : 0)))
    const parts = Array.from({ length: n }, () => ({ x: rand(0, 1), y: rand(0, 1), v: rand(0.7, 1.3), s: rand(0.6, 1.4) }))
    const drift = 0.004 + Math.min(40, wind) / 4000 // nubes por segundo, en anchos de pantalla
    const slant = Math.min(0.45, wind / 80)

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      // Sombras de nubes: manchas suaves que pasan despacio sobre la ciudad
      for (const cl of clouds) {
        cl.x += drift * cl.k * dt
        if (cl.x - cl.r > 1.2) { cl.x = -0.3; cl.y = rand(0, 1) }
        const cx = cl.x * w, cy = cl.y * h, r = cl.r * Math.max(w, h)
        const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r)
        g.addColorStop(0, 'rgba(58, 45, 38, 0.13)')
        g.addColorStop(1, 'rgba(58, 45, 38, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(cx, cy, r, r * 0.62, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      // Lluvia: trazos de tinta azul inclinados con el viento
      if (drops) {
        ctx.strokeStyle = 'rgba(40, 88, 118, 0.55)'
        ctx.lineWidth = 1.4
        ctx.lineCap = 'round'
        ctx.beginPath()
        for (const p of parts) {
          p.y += p.v * 1.1 * dt * (effect === 'lluvia' ? 0.9 : 1.2)
          p.x += slant * p.v * 0.5 * dt
          if (p.y > 1.02) { p.y = -0.03; p.x = rand(-0.1, 1) }
          if (p.x > 1.02) p.x = -0.02
          const x = p.x * w, y = p.y * h, len = 15 * p.s
          ctx.moveTo(x, y)
          ctx.lineTo(x - slant * len, y - len)
        }
        ctx.stroke()
      }
      // Nieve: copos que caen despacio y bailan un poco
      if (flakes) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
        ctx.strokeStyle = 'rgba(58, 45, 38, 0.35)'
        for (const p of parts) {
          p.y += 0.08 * p.v * dt
          p.x += (Math.sin(now / 900 + p.s * 9) * 0.01 + slant * 0.02) * dt
          if (p.y > 1.02) { p.y = -0.02; p.x = rand(0, 1) }
          ctx.beginPath()
          ctx.arc(p.x * w, p.y * h, 2.2 * p.s, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      }
      if (!reduce && !document.hidden) raf = requestAnimationFrame(draw)
    }
    // Con «reducir movimiento» se pinta una sola vez, quieto
    raf = requestAnimationFrame(draw)
    const onVisible = () => { if (!document.hidden && !reduce) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) } }
    document.addEventListener('visibilitychange', onVisible)

    // Relámpagos: un destello suave cada 7–16 s (nunca más de uno seguido), y no con «reducir movimiento»
    let timer = 0
    if (effect === 'tormenta' && !reduce) {
      const strike = () => {
        setFlash(true)
        window.dispatchEvent(new Event('indalo:relampago'))
        setTimeout(() => setFlash(false), 140)
        timer = setTimeout(strike, rand(7000, 16000))
      }
      timer = setTimeout(strike, rand(2500, 6000))
    }
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [effect, wind])

  if (effect === 'claro') return null
  return (
    <div className={`cielo cielo-${effect}${flash ? ' relampago' : ''}`} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}
