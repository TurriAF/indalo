// Sonido de Almería, sintetizado en el navegador (sin grabaciones de nadie): el mar cerca de la costa,
// el viento y la lluvia de verdad, gaviotas de día junto al agua, grillos de noche
// y la afición si juega la UD Almería y el mapa mira al estadio.

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const rand = (a, b) => a + Math.random() * (b - a)

// Distancia en metros de un punto a una polilínea (aprox. equirectangular, de sobra a esta escala)
export function distanceToLines([lon, lat], lines) {
  const kx = 111320 * Math.cos((lat * Math.PI) / 180), ky = 110540
  let best = Infinity
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const ax = (line[i - 1][0] - lon) * kx, ay = (line[i - 1][1] - lat) * ky
      const bx = (line[i][0] - lon) * kx, by = (line[i][1] - lat) * ky
      const dx = bx - ax, dy = by - ay
      const t = clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy))
    }
  }
  return best
}
export const metresBetween = ([a, b], [c, d]) => Math.hypot((a - c) * 111320 * Math.cos((b * Math.PI) / 180), (b - d) * 110540)

// Cuánto suena cada capa (0–1) según dónde mira el mapa, la hora y el tiempo. Pura, para poder probarla
export function mix({ seaDistance, zoom, phase, wind = 0, sky = 'claro', match = false, stadiumDistance = Infinity }) {
  const closeness = clamp((zoom - 11.5) / 4) // de lejos todo suena más suave y difuso
  const sea = clamp(1 - seaDistance / 1800) * (0.35 + 0.65 * closeness)
  const rainy = { lluvia: 0.7, chubascos: 0.9, tormenta: 1 }[sky] ?? 0
  return {
    sea,
    wind: clamp(0.12 + wind / 45) * (sky === 'niebla' ? 0.5 : 1),
    rain: rainy,
    gulls: phase === 'noche' || rainy ? 0 : sea > 0.35 ? sea : 0,
    crickets: phase === 'noche' && !rainy ? clamp(1 - sea) * 0.8 : 0,
    crowd: match ? clamp(1 - stadiumDistance / 2500) : 0,
  }
}

export function createSoundscape() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  const ctx = new AC()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Ruido blanco compartido (4 s en bucle)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const noiseSource = () => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = rand(0, 3); s.start(0, rand(0, 3.5)); return s }

  const layer = (build) => { const g = ctx.createGain(); g.gain.value = 0; build(g); g.connect(master); return g }
  const lfo = (freq, depth, target, offset = 0) => {
    const o = ctx.createOscillator(); o.frequency.value = freq
    const d = ctx.createGain(); d.gain.value = depth
    o.connect(d).connect(target); o.start(ctx.currentTime + offset)
  }

  // Mar: ruido grave que sube y baja como las olas, con dos ritmos para que no suene a metrónomo
  const sea = layer((out) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 0.4
    const swell = ctx.createGain(); swell.gain.value = 0.55
    noiseSource().connect(f).connect(swell).connect(out)
    lfo(0.09, 0.32, swell.gain)
    lfo(0.137, 0.16, swell.gain, 1.3)
    lfo(0.09, 260, f.frequency)
  })
  // Viento: ruido medio que silba y cambia
  const wind = layer((out) => {
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.8
    const g = ctx.createGain(); g.gain.value = 0.45
    noiseSource().connect(f).connect(g).connect(out)
    lfo(0.05, 300, f.frequency)
    lfo(0.11, 0.18, g.gain, 0.7)
  })
  // Lluvia: ruido agudo y constante
  const rain = layer((out) => {
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800
    const g = ctx.createGain(); g.gain.value = 0.38
    noiseSource().connect(f).connect(g).connect(out)
  })
  // Afición: un murmullo de muchas voces que crece y baja
  const crowd = layer((out) => {
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.1
    const g = ctx.createGain(); g.gain.value = 0.5
    noiseSource().connect(f).connect(g).connect(out)
    lfo(0.06, 0.25, g.gain)
    lfo(0.23, 120, f.frequency)
  })
  const sporadic = { gulls: ctx.createGain(), crickets: ctx.createGain() }
  for (const g of Object.values(sporadic)) { g.gain.value = 0; g.connect(master) }

  // Gaviota: tres o cuatro gritos que caen de tono
  const gull = () => {
    const t0 = ctx.currentTime + 0.05
    const pan = ctx.createStereoPanner(); pan.pan.value = rand(-0.8, 0.8)
    pan.connect(sporadic.gulls)
    const calls = Math.round(rand(2, 4)), base = rand(1100, 1500)
    for (let i = 0; i < calls; i++) {
      const t = t0 + i * rand(0.28, 0.4)
      const o = ctx.createOscillator(); o.type = 'sawtooth'
      o.frequency.setValueAtTime(base * 1.25, t)
      o.frequency.exponentialRampToValueAtTime(base * 0.8, t + 0.22)
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = base * 1.6; f.Q.value = 3
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.09, t + 0.03)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
      o.connect(f).connect(g).connect(pan)
      o.start(t); o.stop(t + 0.3)
    }
  }
  // Grillo: trinos cortos y agudos
  const cricket = () => {
    const t0 = ctx.currentTime + 0.05
    const pan = ctx.createStereoPanner(); pan.pan.value = rand(-0.9, 0.9)
    pan.connect(sporadic.crickets)
    const freq = rand(4200, 4800)
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.09
      const o = ctx.createOscillator(); o.frequency.value = freq
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.025, t + 0.01)
      g.gain.linearRampToValueAtTime(0, t + 0.05)
      o.connect(g).connect(pan)
      o.start(t); o.stop(t + 0.06)
    }
  }
  // Trueno: retumbo grave tras el relámpago
  const thunder = () => {
    const t = ctx.currentTime + rand(0.8, 2.5)
    const s = noiseSource()
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(90, t + 3)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.9 * levels.rain, t + 0.15)
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.5)
    s.connect(f).connect(g).connect(master)
    s.stop(t + 3.6)
  }

  let levels = { sea: 0, wind: 0, rain: 0, gulls: 0, crickets: 0, crowd: 0 }
  const gains = { sea, wind, rain, crowd, gulls: sporadic.gulls, crickets: sporadic.crickets }
  const VOLUME = { sea: 0.9, wind: 0.32, rain: 0.55, crowd: 0.55, gulls: 1, crickets: 1 }
  const timers = {}
  const every = (fn, min, max, key) => {
    const tick = () => { if (levels[key] > 0.05 && Math.random() < levels[key]) fn(); timers[key] = setTimeout(tick, rand(min, max)) }
    timers[key] = setTimeout(tick, rand(min / 2, max / 2))
  }
  every(gull, 6000, 16000, 'gulls')
  every(cricket, 400, 1400, 'crickets')
  const onLightning = () => levels.rain > 0 && thunder()
  window.addEventListener('indalo:relampago', onLightning)

  return {
    async start() {
      await ctx.resume()
      master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.8)
    },
    stop() { master.gain.setTargetAtTime(0, ctx.currentTime, 0.3) },
    set(next) {
      levels = next
      for (const [k, g] of Object.entries(gains)) g.gain.setTargetAtTime((next[k] ?? 0) * VOLUME[k], ctx.currentTime, 1.2)
    },
    suspend: () => ctx.suspend(),
    resume: () => ctx.resume(),
    close() { Object.values(timers).forEach(clearTimeout); window.removeEventListener('indalo:relampago', onLightning); ctx.close() },
  }
}
