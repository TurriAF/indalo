// Zonas del mapa.
// BBOX: Almería y su área (de Roquetas y Aguadulce a Retamar, y de la costa a Benahadux y Pechina), con detalle completo
// de calles y edificios en todos los zooms. PROVINCE: toda la provincia (sin Alborán), dibujada a escala de comarca,
// con detalle solo en los cascos urbanos de render/zones.js.
export const BBOX = { south: 36.725, west: -2.64, north: 36.945, east: -2.30 }
export const PROVINCE = { south: 36.66, west: -3.16, north: 37.93, east: -1.61 }
// La ciudad de Almería: centro del mapa al abrir y punto del tiempo
export const CENTER = { lat: 36.8395, lon: -2.4645 }
export const MIN_ZOOM = 9 // la provincia entera
export const CITY_MIN_ZOOM = 12 // desde aquí, la zona de Almería tiene sus propias teselas
export const COMARCA_MAX_ZOOM = 14 // hasta aquí, toda la provincia; más cerca, solo las zonas de detalle
export const MAX_TILE_ZOOM = 17
export const TILE = 512
