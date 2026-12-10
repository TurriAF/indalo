// Ruido determinista en función de coordenadas globales: así dos teselas vecinas
// dibujan exactamente lo mismo en su borde y no se notan las costuras.

export function hash2(x, y, seed = 0) {
  let h = (x | 0) * 374761393 + (y | 0) * 668265263 + seed * 2147483647
  h = (h ^ (h >>> 13)) * 1274126177
  h ^= h >>> 16
  return (h >>> 0) / 4294967295
}

const smooth = (t) => t * t * (3 - 2 * t)

// Ruido de valor suave en [0,1]
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = smooth(x - xi), yf = smooth(y - yi)
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed)
  const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed)
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
}

// Ruido fractal (varias octavas), útil para manchas de acuarela
export function fbm(x, y, seed = 0, octaves = 3) {
  let v = 0, amp = 0.5, f = 1, norm = 0
  for (let i = 0; i < octaves; i++) {
    v += noise2(x * f, y * f, seed + i * 17) * amp
    norm += amp
    amp *= 0.5
    f *= 2
  }
  return v / norm
}
