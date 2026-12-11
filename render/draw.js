// Dibuja una tesela del mapa ilustrado de Almería en un canvas.
// Todo se calcula en coordenadas globales (píxeles del mundo en ese zoom) con semillas fijas por elemento:
// la misma calle se dibuja igual en las dos teselas que la comparten, así que no hay costuras.
import { fbm, hash2, noise2 } from './noise.js'
import { PALETTE as P } from './palette.js'

const TILE = 512
const M_PER_PX_17 = 0.4785 // metros por píxel en zoom 17 a la latitud de Almería

// Ancho en píxeles a partir de metros reales, con un mínimo para que se vea en zooms lejanos
const widthPx = (meters, z, min) => Math.max(min, meters / (M_PER_PX_17 * 2 ** (17 - z)))

const ROADS = {
  'road-major': { m: 18, min: 2.2, fill: P.roadMajor },
  'road-mid': { m: 12, min: 1.6, fill: P.roadMid },
  'road-minor': { m: 7.5, min: 0.9, fill: P.road },
  'road-service': { m: 4.5, min: 0.6, fill: P.road },
  'road-ped': { m: 6, min: 0.8, fill: P.ped },
}
const ROAD_MIN_ZOOM = { 'road-major': 9, 'road-mid': 11, 'road-minor': 14, 'road-service': 15, 'road-ped': 14 }
// Nombres de pueblos a escala de comarca (los zooms en que cabe cada uno vienen calculados en f.zs)
const TOWN_SIZE = { 9: 15, 10: 17, 11: 19, 12: 22, 13: 26, 14: 30, 15: 34 }

export function drawTile(canvas, { z, x, y, features, rough, seaRing, terrain, terrainP, border }) {
  const ctx = canvas.getContext('2d')
  const scale = TILE * 2 ** z
  const ox = x * TILE, oy = y * TILE
  const pad = 48 / scale // margen: elementos que asoman desde la tesela vecina
  const tb = [x / 2 ** z - pad, y / 2 ** z - pad, (x + 1) / 2 ** z + pad, (y + 1) / 2 ** z + pad]
  const visible = features.filter((f) => f.bbox[0] <= tb[2] && f.bbox[2] >= tb[0] && f.bbox[1] <= tb[3] && f.bbox[3] >= tb[1])
  const sizePx = (f) => Math.max(f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]) * scale
  const px = ([mx, my]) => [mx * scale - ox, my * scale - oy]
  const rc = rough.canvas(canvas)
  const byKind = (...kinds) => visible.filter((f) => kinds.includes(f.kind))
  // Los nombres son más anchos que el margen normal: se buscan más lejos para que no se corten entre teselas
  const lpad = 260 / scale
  const labels = (kind) => features.filter((f) => f.kind === kind && f.bbox[0] <= tb[2] - pad + lpad && f.bbox[2] >= tb[0] + pad - lpad && f.bbox[1] <= tb[3] - pad + lpad && f.bbox[3] >= tb[1] + pad - lpad)
  const detail = z >= 16 ? 2 : z >= 15 ? 1 : 0

  // Desplaza cada vértice un poco según el ruido del sitio: bordes de acuarela irregulares
  const wobble = (pts, amp, seed) =>
    pts.map(([mx, my]) => {
      const gx = mx * scale, gy = my * scale
      return [gx - ox + (noise2(gx / 23, gy / 23, seed) - 0.5) * amp, gy - oy + (noise2(gx / 23, gy / 23, seed + 9) - 0.5) * amp]
    })

  const ringPath = (rings, amp = 0, seed = 0) => {
    const p = new Path2D()
    for (const ring of rings) {
      const pts = amp ? wobble(ring, amp, seed) : ring.map(px)
      pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)))
      p.closePath()
    }
    return p
  }

  // Aguada: dos pasadas transparentes con bordes distintos y el pigmento acumulado en el borde
  function wash(f, color, { alpha = 0.55, edge = 0.22, amp = 3 } = {}) {
    if (!f.area) return
    const a = ringPath(f.geom, amp, f.id)
    const b = ringPath(f.geom, amp * 0.7, f.id + 101)
    ctx.save()
    ctx.fillStyle = color
    ctx.globalAlpha = alpha
    ctx.fill(a, 'evenodd')
    ctx.globalAlpha = alpha * 0.6
    ctx.fill(b, 'evenodd')
    if (edge) {
      ctx.globalAlpha = edge
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.stroke(a)
    }
    ctx.restore()
  }

  const opts = (f, o = {}) => ({ seed: (f.id % 2147483646) + 1, roughness: 0.9, bowing: 0.6, stroke: P.ink, strokeWidth: 1, ...o })

  // 1. Papel
  ctx.fillStyle = P.paper
  ctx.fillRect(0, 0, TILE, TILE)

  // 2. Usos del suelo
  for (const f of byKind('urban')) wash(f, P.urban, { alpha: 0.45, edge: 0.1, amp: 6 })
  for (const f of byKind('yard', 'parking', 'campus')) wash(f, f.kind === 'campus' ? P.campus : P.yard, { alpha: 0.5, edge: 0.15, amp: 4 })
  for (const f of byKind('farm')) wash(f, P.farm, { alpha: 0.5, amp: 4 })
  // Invernaderos: plástico blanquecino y, de cerca, las líneas de las naves
  const greenhouses = byKind('greenhouse').filter((f) => f.area && sizePx(f) > 1.2)
  for (const f of greenhouses) wash(f, P.greenhouse, { alpha: 0.9, edge: z >= 15 ? 0.55 : 0.3, amp: 1.2 })
  if (z >= 15 && greenhouses.length) {
    ctx.save()
    const clip = new Path2D()
    for (const f of greenhouses) clip.addPath(ringPath(f.geom, 0))
    ctx.clip(clip, 'evenodd')
    ctx.strokeStyle = P.greenhouseLine
    ctx.globalAlpha = z >= 16 ? 0.45 : 0.3
    ctx.lineWidth = z >= 16 ? 0.8 : 0.6
    const gap = z >= 17 ? 7 : z >= 16 ? 5 : 4
    ctx.beginPath()
    for (let gx = -((ox) % gap); gx < TILE; gx += gap) { ctx.moveTo(gx, 0); ctx.lineTo(gx, TILE) }
    ctx.stroke()
    ctx.restore()
  }
  for (const f of byKind('scrub')) wash(f, P.scrub, { alpha: 0.5, amp: 6 })
  for (const f of byKind('sand')) wash(f, P.sand, { alpha: 0.8, edge: 0.3, amp: 5 })
  for (const f of byKind('green', 'trees')) wash(f, P.green, { alpha: 0.6, edge: 0.35, amp: 4 })
  // Estadios: gradas de hormigón con su borde de tinta; el césped se pinta encima
  for (const f of byKind('stadium')) {
    wash(f, P.stands, { alpha: 0.95, edge: 0.4, amp: 2 })
    if (f.area && sizePx(f) > 12) rc.path(pathData(f.geom[0].map(px)), opts(f, { stroke: '#3a2d26', strokeWidth: 1.6, roughness: 0.8 }))
  }
  for (const f of byKind('pitch')) {
    wash(f, P.pitch, { alpha: 0.6, edge: 0.3, amp: 2 })
    if (detail >= 1 && f.area && sizePx(f) > 30) rc.path(pathData(f.geom[0].map(px)), opts(f, { stroke: '#ffffffcc', roughness: 0.6 }))
  }
  for (const f of byKind('water')) wash(f, P.water, { alpha: 0.75, edge: 0.4, amp: 2 })

  // 2b. Curvas de nivel a mano. Zona de Almería: cada 20 m (las de 100 m, más marcadas), dentro de su rejilla fina.
  // Resto de la provincia: cada 100 m (las de 500 m, más marcadas), fuera de esa rejilla.
  const cityRect = terrain && new Path2D()
  if (terrain) {
    const [ax, ay] = px(mercatorXY(terrain.west, terrain.north))
    const [bx, by] = px(mercatorXY(terrain.west + (terrain.cols - 1) * terrain.step, terrain.north - (terrain.rows - 1) * terrain.step))
    cityRect.rect(ax, ay, bx - ax, by - ay)
  }
  const drawContours = (t, levelOf, clip) => {
    ctx.save()
    if (clip) ctx.clip(clip, 'evenodd')
    ctx.strokeStyle = P.contour
    ctx.lineCap = ctx.lineJoin = 'round'
    for (const c of t.contours) {
      if (c.bbox[0] > tb[2] || c.bbox[2] < tb[0] || c.bbox[1] > tb[3] || c.bbox[3] < tb[1]) continue
      const level = levelOf(c.e)
      if (!level) continue
      ctx.globalAlpha = (level === 2 ? 0.55 : 0.3) * (z >= 17 ? 0.6 : 1)
      ctx.lineWidth = (level === 2 ? 1.3 : 0.8) * (z <= 10 ? 0.8 : 1)
      const p = new Path2D()
      wobble(c.pts, z <= 11 ? 1.2 : 2, c.e).forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)))
      ctx.stroke(p)
    }
    ctx.restore()
  }
  if (terrain && z >= 12) drawContours(terrain, (e) => (e % 100 === 0 ? 2 : z <= 12 ? 0 : z === 13 && e % 40 ? 0 : 1), cityRect)
  if (terrainP) {
    let outside = null
    if (terrain && z >= 12) {
      outside = new Path2D()
      outside.rect(-10, -10, TILE + 20, TILE + 20)
      outside.addPath(cityRect)
    }
    drawContours(terrainP, (e) => (e % 500 === 0 ? 2 : z <= 10 && e % 200 ? 0 : 1), outside)
  }

  // 2c. Espacios protegidos: borde verde punteado
  if (z >= 10 && z <= 14) for (const f of byKind('protected')) if (f.area) {
    ctx.save()
    ctx.strokeStyle = P.protected
    ctx.globalAlpha = 0.75
    ctx.lineWidth = z >= 13 ? 2.2 : 1.6
    ctx.setLineDash([2, 5])
    ctx.lineCap = 'round'
    ctx.stroke(ringPath(f.geom, 2, f.id))
    ctx.restore()
  }

  // 3. Mar: aguada, líneas de costa paralelas, olas y la línea de costa en tinta
  const sea = visible.find((f) => f.kind === 'sea')
  if (sea) {
    const p = ringPath(sea.geom, 4, 7)
    ctx.save()
    ctx.fillStyle = P.sea
    ctx.globalAlpha = 0.9
    ctx.fill(p)
    ctx.clip(p)
    for (const coast of byKind('coastline')) {
      const base = coast.geom.map(px)
      ;[5, 11, 19, 30].forEach((d, i) => {
        if (z <= 10 && i > 1) return
        ctx.strokeStyle = P.seaLine
        ctx.globalAlpha = 0.55 - i * 0.12
        ctx.lineWidth = z <= 10 ? 1 : 1.2
        ctx.stroke(offsetPath(base, d * (z >= 15 ? 1 : z >= 12 ? 0.6 : 0.4)))
      })
    }
    ctx.restore()
    drawWaves(ctx, { scale, ox, oy, z, ring: seaRing, P })
  }
  for (const coast of byKind('coastline')) rc.linearPath(coast.geom.map(px), opts(coast, { strokeWidth: z >= 15 ? 1.8 : z >= 12 ? 1.3 : 1.1, roughness: z >= 12 ? 0.7 : 0.4 }))

  // 4. Cauces y espigones
  // Ríos desde lejos; ramblas y arroyos al acercarse
  for (const f of byKind('waterway')) if (!f.area && (z >= 14 || (f.river && z >= 10) || z >= 12)) {
    ctx.save()
    ctx.strokeStyle = P.water
    ctx.globalAlpha = z >= 14 || f.river ? 1 : 0.6
    ctx.lineWidth = z >= 16 ? 3 : z >= 14 ? 1.5 : f.river ? 1.4 : 0.8
    ctx.lineCap = 'round'
    ctx.stroke(linePath(f.geom.map(px)))
    ctx.restore()
  }
  for (const f of byKind('pier')) {
    if (f.area) {
      wash(f, P.stone, { alpha: 0.95, edge: 0, amp: 1 })
      rc.path(pathData(f.geom[0].map(px)), opts(f, { roughness: 0.6 }))
    } else {
      const w = widthPx(8, z, 1.5)
      rc.linearPath(f.geom.map(px), opts(f, { strokeWidth: w + 2, roughness: 0.5 }))
      ctx.save()
      ctx.strokeStyle = P.stone
      ctx.lineWidth = w
      ctx.lineCap = 'round'
      ctx.stroke(linePath(f.geom.map(px)))
      ctx.restore()
    }
  }

  // 5. Plazas peatonales
  for (const f of byKind('plaza')) if (f.area && z >= 15) wash(f, P.ped, { alpha: 0.95, edge: 0.25, amp: 1.5 })

  // 6. Calles: primero el borde en tinta de todas, luego el relleno (así se unen limpias en los cruces)
  const roadKinds = ['road-service', 'road-minor', 'road-ped', 'road-mid', 'road-major'].filter((k) => z >= ROAD_MIN_ZOOM[k])
  const roads = roadKinds.flatMap((k) => byKind(k).filter((f) => !f.area))
  // De lejos: las carreteras principales con borde y relleno; las secundarias, una línea fina
  const thin = z <= 11 ? 1.6 : 2.2
  const rw = (f) => widthPx(ROADS[f.kind].m, z, z <= 11 ? { 'road-major': 1.8, 'road-mid': 1 }[f.kind] ?? ROADS[f.kind].min : ROADS[f.kind].min)
  for (const f of roads) {
    const w = rw(f)
    if (w < thin) continue
    const pts = f.geom.map(px)
    if (detail >= 1) rc.linearPath(pts, opts(f, { strokeWidth: w + 1.8, roughness: 0.45, bowing: 0.3, disableMultiStroke: detail < 2 }))
    else {
      ctx.save()
      ctx.strokeStyle = P.ink
      ctx.lineWidth = w + 1.4
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.stroke(linePath(pts))
      ctx.restore()
    }
  }
  for (const f of roads) {
    const w = rw(f)
    ctx.save()
    ctx.strokeStyle = w < thin ? P.inkSoft : ROADS[f.kind].fill
    ctx.lineWidth = w
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.stroke(linePath(f.geom.map(px)))
    ctx.restore()
  }

  // 7. Caminos (punteados) y vías del tren con traviesas
  if (z >= 16) for (const f of byKind('path')) if (!f.area) {
    ctx.save()
    ctx.strokeStyle = P.path
    ctx.lineWidth = 1.3
    ctx.setLineDash([3, 3])
    ctx.stroke(linePath(f.geom.map(px)))
    ctx.restore()
  }
  for (const f of byKind('rail', 'rail-old')) if (!f.area) {
    const pts = f.geom.map(px)
    rc.linearPath(pts, opts(f, { strokeWidth: z >= 15 ? 1.6 : 1, roughness: 0.4 }))
    if (z >= 15) ties(ctx, pts, z >= 16 ? 7 : 5, z >= 16 ? 4 : 2.5, f.kind === 'rail-old' ? P.wall : P.ink)
  }

  // 8. Edificios: sombra ocre desplazada, relleno de cal y contorno a mano
  const buildings = byKind('building').filter((f) => f.area && sizePx(f) > (z >= 15 ? 1.5 : 2.5))
  if (z >= 14) {
    const sh = z >= 16 ? 2.2 : z >= 15 ? 1.4 : 0.8
    ctx.save()
    ctx.fillStyle = P.shadow
    ctx.globalAlpha = 0.65
    ctx.translate(sh, sh)
    for (const f of buildings) ctx.fill(ringPath(f.geom, 0), 'evenodd')
    ctx.restore()
    ctx.save()
    for (const f of buildings) {
      const tone = hash2(f.id, 3) // algunas fachadas con un toque de color
      ctx.fillStyle = tone > 0.86 ? P.buildingWarm : tone > 0.75 ? P.buildingRose : P.building
      ctx.fill(ringPath(f.geom, 0), 'evenodd')
    }
    ctx.restore()
    for (const f of buildings) {
      if (detail >= 2 || (detail === 1 && sizePx(f) > 14)) {
        for (const ring of f.geom) rc.path(pathData(ring.map(px)), opts(f, { roughness: 0.55, bowing: 0.2, strokeWidth: detail >= 2 ? 0.9 : 0.6, disableMultiStroke: detail < 2 }))
      } else {
        ctx.save()
        ctx.strokeStyle = P.inkSoft
        ctx.lineWidth = 0.5
        ctx.stroke(ringPath(f.geom, 0))
        ctx.restore()
      }
    }
  } else {
    // Zoom lejano: el casco urbano como manchas de cal
    ctx.save()
    ctx.fillStyle = P.buildingFar
    ctx.globalAlpha = 0.9
    for (const f of buildings) ctx.fill(ringPath(f.geom, 0), 'evenodd')
    ctx.restore()
  }

  // 9. Murallas y castillo (Alcazaba, muralla de Jayrán)
  for (const f of byKind('wall')) {
    const pts = f.area ? f.geom[0].map(px) : f.geom.map(px)
    const w = widthPx(4, z, 1.6)
    if (f.area && sizePx(f) > 40) wash(f, P.wallWash, { alpha: 0.35, edge: 0.3, amp: 3 })
    ctx.save()
    ctx.strokeStyle = P.wall
    ctx.lineWidth = w + 1
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.stroke(linePath(pts, f.area))
    ctx.restore()
    rc.linearPath(pts, opts(f, { strokeWidth: 1.2, roughness: 0.6 }))
    if (z >= 15) crenels(ctx, pts, z >= 16 ? 9 : 6, P.ink)
  }

  // 10. Árboles: hileras y bosquecillos dentro de parques
  if (z >= 15) {
    const r = z >= 17 ? 5 : z >= 16 ? 3.6 : 2.3
    for (const f of byKind('tree-row')) if (!f.area) along(f.geom.map(px), r * 3, (a, b, i) => tree(ctx, a, b, r, hash2(f.id, i)))
    const step = z >= 17 ? 26 : z >= 16 ? 20 : 15
    for (const f of byKind('green', 'trees')) {
      if (!f.area || sizePx(f) < step * 1.5) continue
      const path = ringPath(f.geom, 0)
      const [x0, y0] = px([f.bbox[0], f.bbox[1]])
      const [x1, y1] = px([f.bbox[2], f.bbox[3]])
      // Rejilla global (no local a la tesela) con un pequeño desorden
      const gx0 = Math.floor((x0 + ox) / step), gx1 = Math.ceil((x1 + ox) / step)
      const gy0 = Math.floor((y0 + oy) / step), gy1 = Math.ceil((y1 + oy) / step)
      for (let gx = gx0; gx <= gx1; gx++) for (let gy = gy0; gy <= gy1; gy++) {
        const h = hash2(gx, gy, 5)
        if (h < 0.45) continue
        const tx = gx * step + (hash2(gx, gy, 6) - 0.5) * step * 0.8 - ox
        const ty = gy * step + (hash2(gx, gy, 7) - 0.5) * step * 0.8 - oy
        if (tx < -20 || ty < -20 || tx > TILE + 20 || ty > TILE + 20) continue
        if (ctx.isPointInPath(path, tx, ty)) tree(ctx, tx, ty, r * (0.8 + h * 0.5), h)
      }
    }
  }

  // 10b. Fuera de la provincia (antes de los nombres, que quedan encima): velo de papel sobre la tierra vecina y el límite en raya y punto
  if (border) {
    ctx.save()
    const outside = new Path2D()
    outside.rect(-10, -10, TILE + 20, TILE + 20)
    outside.addPath(ringPath([border.outline], 0))
    ctx.clip(outside, 'evenodd')
    const sea = visible.find((f) => f.kind === 'sea')
    if (sea) {
      const land = new Path2D()
      land.rect(-10, -10, TILE + 20, TILE + 20)
      land.addPath(ringPath(sea.geom, 0))
      ctx.clip(land, 'evenodd')
    }
    ctx.fillStyle = P.paper
    ctx.globalAlpha = 0.62
    ctx.fillRect(0, 0, TILE, TILE)
    ctx.restore()
    ctx.save()
    ctx.strokeStyle = P.border
    ctx.globalAlpha = 0.7
    ctx.lineWidth = z >= 13 ? 2.4 : 1.8
    ctx.setLineDash([12, 4, 2, 4])
    ctx.lineCap = 'round'
    for (const l of border.border) {
      const p = new Path2D()
      wobble(l, 1.5, 77).forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)))
      ctx.stroke(p)
    }
    ctx.restore()
  }

  // 11. Nombres de barrios con letra manuscrita
  if (z >= 14 && z <= 16) {
    const size = z === 14 ? 15 : z === 15 ? 19 : 24
    ctx.save()
    ctx.font = `700 ${size}px Caveat`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const f of labels('label-place')) {
      if (z === 14 && f.name.length > 18) continue
      const [a, b] = px(f.geom[0])
      ctx.save()
      ctx.translate(a, b)
      ctx.rotate((hash2(f.id, 11) - 0.5) * 0.12)
      ctx.lineWidth = 4
      ctx.strokeStyle = P.paper
      ctx.globalAlpha = 0.85
      ctx.strokeText(f.name, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = P.label
      ctx.fillText(f.name, 0, 0)
      ctx.restore()
    }
    ctx.restore()
  }

  // 11a. Picos: triángulo de tinta, nombre y altura
  if (z >= 11 && z <= 15) {
    ctx.save()
    ctx.textAlign = 'center'
    for (const f of labels('peak')) {
      // De lejos, solo los picos altos: así no se llenan de nombres las sierras
      // (los que caben en cada zoom los decide scripts/build-province.mjs)
      if (z <= 14 && !f.zs?.includes(z)) continue
      const [a, b] = px(f.geom[0])
      ctx.fillStyle = P.ink
      ctx.beginPath()
      ctx.moveTo(a, b - 6); ctx.lineTo(a + 5, b + 3); ctx.lineTo(a - 5, b + 3)
      ctx.closePath()
      ctx.fill()
      ctx.font = `700 ${z >= 13 ? 17 : 14}px Caveat`
      ctx.textBaseline = 'top'
      const text = f.ele ? `${f.name} · ${f.ele} m` : f.name
      ctx.lineWidth = 3.5
      ctx.strokeStyle = P.paper
      ctx.strokeText(text, a, b + 5)
      ctx.fillStyle = P.label
      ctx.fillText(text, a, b + 5)
    }
    ctx.restore()
  }

  // 11a2. Nombres de los espacios protegidos, en verde y en cursiva
  if (z >= 10 && z <= 12) {
    ctx.save()
    ctx.font = `italic 700 ${z === 10 ? 15 : 18}px Caveat`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const f of labels('protected')) {
      if (!f.lp) continue
      const size = Math.max(f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]) * scale
      if (size < 160) continue
      const [a, b] = px(f.lp)
      ctx.lineWidth = 4
      ctx.strokeStyle = P.paper
      ctx.globalAlpha = 0.8
      ctx.strokeText(f.name, a, b)
      ctx.globalAlpha = 1
      ctx.fillStyle = P.protected
      ctx.fillText(f.name, a, b)
    }
    ctx.restore()
  }

  // 11b. Nombres de los pueblos, más grandes y desde lejos (de lejos, solo los que caben sin pisarse)
  if (z <= 15) {
    const size = TOWN_SIZE[z]
    ctx.save()
    ctx.font = `700 ${size}px Caveat`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const f of labels('label-town')) {
      if (z <= 13 && f.zs && !f.zs.includes(z)) continue
      if (z <= 13 && !f.zs) continue
      const [a, b] = px(f.geom[0])
      ctx.save()
      ctx.translate(a, b)
      ctx.rotate((hash2(f.id, 11) - 0.5) * 0.08)
      ctx.lineWidth = 6
      ctx.strokeStyle = P.paper
      ctx.globalAlpha = 0.9
      ctx.strokeText(f.name, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = '#7a3418'
      ctx.fillText(f.name, 0, 0)
      ctx.restore()
    }
    ctx.restore()
  }

  // Máscara de lo que queda fuera de la provincia: ahí el relieve se suaviza, como el resto del dibujo
  let outsideMask = null
  if (border) {
    const m = new OffscreenCanvas(TILE, TILE).getContext('2d', { willReadFrequently: true })
    const p = new Path2D()
    p.rect(-10, -10, TILE + 20, TILE + 20)
    p.addPath(ringPath([border.outline], 0))
    m.fill(p, 'evenodd')
    outsideMask = m.getImageData(0, 0, TILE, TILE).data
  }

  // 12. Grano de papel y manchas suaves de acuarela, también en coordenadas globales
  paperGrain(ctx, ox, oy, z, scale, terrain, terrainP, outsideMask)
}

const mercatorXY = (lon, lat) => {
  const s = Math.sin((lat * Math.PI) / 180)
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]
}

// Sombreado de laderas: la rejilla fina de Almería donde la hay; si no, la de la provincia
function paperGrain(ctx, ox, oy, z, scale, fine, coarse, outsideMask) {
  const img = ctx.getImageData(0, 0, TILE, TILE)
  const d = img.data
  const k = 2 ** (z - 15)
  // Para cada rejilla de alturas: columna y fila de cada píxel (la longitud depende de x; la latitud, de y)
  const lon = new Float64Array(TILE), lat = new Float64Array(TILE)
  for (let i = 0; i < TILE; i++) lon[i] = ((ox + i) / scale) * 360 - 180
  for (let j = 0; j < TILE; j++) {
    const n = Math.PI - 2 * Math.PI * ((oy + j) / scale)
    lat[j] = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
  }
  const grids = [fine, coarse].filter(Boolean).map((t) => ({
    t,
    col: lon.map((v) => (v - t.west) / t.step),
    row: lat.map((v) => (t.north - v) / t.step),
  }))
  const sample = ({ t, col, row }, i, j) => {
    const c = col[i], r = row[j]
    if (c < 0 || r < 0 || c >= t.cols - 1 || r >= t.rows - 1) return null
    const c0 = c | 0, r0 = r | 0, fc = c - c0, fr = r - r0
    const ix = r0 * t.cols + c0, sh = t.shade
    return (sh[ix] * (1 - fc) + sh[ix + 1] * fc) * (1 - fr) + (sh[ix + t.cols] * (1 - fc) + sh[ix + t.cols + 1] * fc) * fr
  }
  // De lejos el relieve se marca un poco más, para que se lean las sierras
  const relief = z <= 10 ? 1.35 : z <= 12 ? 1.15 : 1
  for (let j = 0; j < TILE; j++) {
    for (let i = 0; i < TILE; i++) {
      const gx = ox + i, gy = oy + j
      const blot = fbm(gx / (180 * k), gy / (180 * k), 3, 2) - 0.5 // manchas grandes
      const grain = hash2(gx, gy, 1) - 0.5 // fibra del papel
      const f = 1 + blot * 0.09 + grain * 0.045
      // Sombra de ladera cálida (más en el azul que en el rojo) y un poco de luz en las caras al noroeste
      // La rejilla fina se funde con la de la provincia en sus últimas 40 celdas, para que no se note el corte
      let v = null
      const g0 = grids[0], g1 = grids[1]
      const a = g0 && sample(g0, i, j)
      if (a != null && g1) {
        const edge = Math.min(g0.col[i], g0.t.cols - 1 - g0.col[i], g0.row[j], g0.t.rows - 1 - g0.row[j])
        const w = Math.min(1, edge / 40)
        const b = sample(g1, i, j)
        v = b == null || w >= 1 ? a : a * w + b * (1 - w)
      } else v = a ?? (g1 ? sample(g1, i, j) : null)
      const o = (j * TILE + i) * 4
      const sh = v == null ? 0 : (v / 255 - 0.707) * relief * (outsideMask && outsideMask[o + 3] > 127 ? 0.35 : 1)
      const kr = sh < 0 ? 1 + sh * 0.55 : 1 + sh * 0.12
      const kg = sh < 0 ? 1 + sh * 0.7 : 1 + sh * 0.12
      const kb = sh < 0 ? 1 + sh * 0.95 : 1 + sh * 0.1
      d[o] = Math.min(255, d[o] * f * kr)
      d[o + 1] = Math.min(255, d[o + 1] * f * kg)
      d[o + 2] = Math.min(255, d[o + 2] * f * kb)
    }
  }
  ctx.putImageData(img, 0, 0)
}

// Olas en forma de «‿‿» repartidas en una rejilla global, solo mar adentro
function drawWaves(ctx, { scale, ox, oy, z, ring, P }) {
  const step = z >= 16 ? 64 : 48
  const s = z >= 16 ? 7 : 5
  ctx.save()
  ctx.strokeStyle = P.wave
  ctx.lineWidth = 1.3
  ctx.lineCap = 'round'
  const gx0 = Math.floor((ox - 20) / step), gx1 = Math.ceil((ox + TILE + 20) / step)
  const gy0 = Math.floor((oy - 20) / step), gy1 = Math.ceil((oy + TILE + 20) / step)
  for (let gx = gx0; gx <= gx1; gx++) for (let gy = gy0; gy <= gy1; gy++) {
    if (hash2(gx, gy, 21) < 0.35) continue
    const wx = gx * step + (hash2(gx, gy, 22) - 0.5) * step * 0.7
    const wy = gy * step + (hash2(gx, gy, 23) - 0.5) * step * 0.7
    // Lejos de la costa: comprueba un punto 18 px al norte (la costa queda al norte)
    if (!inRing(ring, wx / scale, wy / scale) || !inRing(ring, wx / scale, (wy - 26) / scale)) continue
    const x = wx - ox, y = wy - oy
    ctx.beginPath()
    ctx.moveTo(x - s * 1.5, y)
    ctx.quadraticCurveTo(x - s * 0.75, y + s * 0.6, x, y)
    ctx.quadraticCurveTo(x + s * 0.75, y + s * 0.6, x + s * 1.5, y)
    ctx.stroke()
  }
  ctx.restore()
}

function inRing(ring, x, y) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function tree(ctx, x, y, r, h) {
  ctx.save()
  ctx.fillStyle = 'rgba(70, 60, 30, 0.25)'
  ctx.beginPath()
  ctx.ellipse(x + r * 0.35, y + r * 0.45, r, r * 0.8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = h > 0.7 ? '#7fa05a' : h > 0.4 ? '#8fb066' : '#6f9450'
  ctx.strokeStyle = '#3f4a2c'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  // Copa irregular: círculo con bultos
  const n = 7
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const rr = r * (0.85 + hash2(i, Math.floor(h * 1e6), 4) * 0.3)
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

// Recorre una polilínea dejando una marca cada `gap` píxeles
function along(pts, gap, fn) {
  let acc = gap / 2, i = 0
  for (let k = 1; k < pts.length; k++) {
    const [ax, ay] = pts[k - 1], [bx, by] = pts[k]
    const len = Math.hypot(bx - ax, by - ay)
    while (acc <= len) {
      const t = acc / len
      fn(ax + (bx - ax) * t, ay + (by - ay) * t, i++, Math.atan2(by - ay, bx - ax))
      acc += gap
    }
    acc -= len
  }
}

function ties(ctx, pts, gap, half, color) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  along(pts, gap, (x, y, _i, ang) => {
    const nx = -Math.sin(ang) * half, ny = Math.cos(ang) * half
    ctx.beginPath()
    ctx.moveTo(x - nx, y - ny)
    ctx.lineTo(x + nx, y + ny)
    ctx.stroke()
  })
  ctx.restore()
}

// Almenas: pequeños cuadrados alternos a lo largo de la muralla
function crenels(ctx, pts, gap, color) {
  ctx.save()
  ctx.fillStyle = color
  along(pts, gap, (x, y, i, ang) => {
    if (i % 2) return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(ang)
    ctx.fillRect(-1.5, -3.2, 3, 2.2)
    ctx.restore()
  })
  ctx.restore()
}

function linePath(pts, close = false) {
  const p = new Path2D()
  pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)))
  if (close) p.closePath()
  return p
}

function pathData(pts) {
  return 'M' + pts.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L') + 'Z'
}

// Línea paralela desplazada a la derecha (lado del mar en la costa de OSM)
function offsetPath(pts, d) {
  const p = new Path2D()
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const x = pts[i][0] - (dy / len) * d, y = pts[i][1] + (dx / len) * d
    i ? p.lineTo(x, y) : p.moveTo(x, y)
  }
  return p
}
