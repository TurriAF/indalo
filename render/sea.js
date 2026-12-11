// Utilidades de geometría para construir las capas: unir tramos y cerrar el mar a partir de la costa.
// Coordenadas en Mercator normalizado.
const same = (a, b) => a[0] === b[0] && a[1] === b[1]

// Une tramos de línea por sus extremos (costa, anillos de multipolígonos)
export function mergeLines(lines) {
  const pool = lines.map((l) => [...l])
  const out = []
  // Índice de extremos para no recorrer toda la lista en cada paso
  while (pool.length) {
    let cur = pool.shift()
    for (let grew = true; grew;) {
      grew = false
      for (let i = 0; i < pool.length; i++) {
        const l = pool[i]
        if (same(cur.at(-1), l[0])) cur = cur.concat(l.slice(1))
        else if (same(cur[0], l.at(-1))) cur = l.concat(cur.slice(1))
        else if (same(cur.at(-1), l.at(-1))) cur = cur.concat([...l].reverse().slice(1))
        else if (same(cur[0], l[0])) cur = [...l].reverse().concat(cur.slice(1))
        else continue
        pool.splice(i, 1)
        grew = true
        break
      }
    }
    out.push(cur)
  }
  return out
}

export function inRing(ring, [x, y]) {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

// Mar: el tramo de costa más largo dentro de la caja [x0, y0, x1, y1] se cierra por el borde de la caja,
// por el lado que deja dentro el punto de mar `seaPoint`.
export function closeSea(coastLines, [qx0, qy0, qx1, qy1], seaPoint) {
  const r8 = (v) => Math.round(v * 1e8) / 1e8
  const inBox = ([x, y]) => x > qx0 && x < qx1 && y > qy0 && y < qy1
  const exitPoint = (a, b) => {
    let t = 1
    for (const [d, lo, hi] of [[0, qx0, qx1], [1, qy0, qy1]]) {
      const delta = b[d] - a[d]
      if (delta > 0 && b[d] > hi) t = Math.min(t, (hi - a[d]) / delta)
      if (delta < 0 && b[d] < lo) t = Math.min(t, (lo - a[d]) / delta)
    }
    return [r8(a[0] + (b[0] - a[0]) * t), r8(a[1] + (b[1] - a[1]) * t)]
  }
  let best = null
  for (const line of coastLines) {
    let run = []
    const flush = () => { if (!best || run.length > best.length) best = run; run = [] }
    line.forEach((p, i) => {
      if (inBox(p)) {
        if (!run.length && i > 0) run.push(exitPoint(p, line[i - 1]))
        run.push(p)
      } else if (run.length) {
        run.push(exitPoint(line[i - 1], p))
        flush()
      }
    })
    if (run.length) flush()
  }
  const main = best
  const W = qx1 - qx0, H = qy1 - qy0, total = 2 * W + 2 * H
  const perim = ([x, y]) => {
    const e = 1e-7
    if (Math.abs(y - qy0) < e) return x - qx0
    if (Math.abs(x - qx1) < e) return W + (y - qy0)
    if (Math.abs(y - qy1) < e) return W + H + (qx1 - x)
    return 2 * W + H + (qy1 - y)
  }
  const corners = [[W, [qx1, qy0]], [W + H, [qx1, qy1]], [2 * W + H, [qx0, qy1]], [total, [qx0, qy0]]]
  const close = (dir) => {
    const from = perim(main.at(-1)), to = perim(main[0])
    const span = dir > 0 ? (to - from + total) % total : (from - to + total) % total
    const cs = corners.flatMap(([t, p]) => [[t, p], [t - total, p], [t + total, p]])
      .map(([t, p]) => [dir > 0 ? (t - from + total * 2) % total : (from - t + total * 2) % total, p])
      .filter(([d]) => d > 0 && d < span)
      .sort((a, b) => a[0] - b[0])
    const seen = new Set(), path = []
    for (const [, p] of cs) { const k = p.join(); if (!seen.has(k)) { seen.add(k); path.push(p) } }
    return [...main, ...path, main[0]]
  }
  const ring = [1, -1].map(close).find((r) => inRing(r, seaPoint))
  if (!ring) throw new Error('No se pudo cerrar el mar')
  return { ring, coast: main }
}

export function bboxOf(f) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  const pts = f.area ? f.geom.flat() : f.geom
  for (const [x, y] of pts) {
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }
  return [minX, minY, maxX, maxY]
}
