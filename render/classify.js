// Etiquetas de OpenStreetMap → tipo de elemento del mapa ilustrado (null = no se dibuja)
const ROAD = {
  motorway: 'road-major', trunk: 'road-major', primary: 'road-major',
  motorway_link: 'road-major', trunk_link: 'road-major', primary_link: 'road-major',
  secondary: 'road-mid', tertiary: 'road-mid', secondary_link: 'road-mid', tertiary_link: 'road-mid',
  residential: 'road-minor', unclassified: 'road-minor', living_street: 'road-minor', service: 'road-service',
  pedestrian: 'road-ped',
  footway: 'path', path: 'path', steps: 'path', track: 'path',
}

const GREEN = new Set(['park', 'garden', 'grass', 'recreation_ground', 'meadow', 'village_green', 'cemetery', 'playground'])

export function classify(t) {
  // Escala de comarca: picos con nombre y espacios protegidos (parques naturales, parajes)
  if (t.natural === 'peak') return t.name ? 'peak' : null
  if ((t.boundary === 'protected_area' || t.boundary === 'national_park' || t.leisure === 'nature_reserve') && t.name) return 'protected'
  if (t.place && ['city', 'town', 'village'].includes(t.place) && t.name) return 'label-town'
  if (t.place && ['hamlet', 'suburb', 'neighbourhood', 'quarter'].includes(t.place) && t.name) return 'label-place'
  // El «mar de plástico»: invernaderos del Poniente y del Bajo Andarax
  if (t.building === 'greenhouse' || t.landuse === 'greenhouse_horticulture' || t.landuse === 'greenhouse') return 'greenhouse'
  if (t.historic === 'castle' || t.historic === 'citywalls' || t.historic === 'castle_wall' || t.barrier === 'city_wall') return 'wall'
  if (t.building) return 'building'
  if (t.railway === 'rail') return 'rail'
  if (t.historic === 'railway' || (t.railway === 'abandoned')) return 'rail-old'
  if (t.highway && ROAD[t.highway]) return t.area === 'yes' && t.highway === 'pedestrian' ? 'plaza' : ROAD[t.highway]
  if (t['area:highway']) return 'plaza'
  if (t.aeroway === 'runway' || t.aeroway === 'taxiway') return 'road-major'
  if (t.aeroway === 'apron') return 'yard'
  if (t.man_made === 'breakwater' || t.man_made === 'groyne' || t.man_made === 'pier') return 'pier'
  if (t.natural === 'beach' || t.natural === 'sand') return 'sand'
  if (t.natural === 'water' || t.waterway === 'canal' || t.waterway === 'dam' || t.landuse === 'basin' || t.landuse === 'reservoir') return 'water'
  if (t.waterway === 'wadi' || t.waterway === 'stream' || t.waterway === 'drain' || t.waterway === 'ditch' || t.waterway === 'river') return 'waterway'
  if (t.natural === 'heath' || t.natural === 'scrub' || t.natural === 'grassland' || t.natural === 'bare_rock' || t.natural === 'cliff') return 'scrub'
  if (t.natural === 'tree_row') return 'tree-row'
  if (t.natural === 'wood' || t.landuse === 'forest' || t.landuse === 'orchard') return 'trees'
  if (t.leisure === 'stadium') return 'stadium'
  if (t.leisure === 'pitch' || t.leisure === 'sports_centre') return 'pitch'
  if (GREEN.has(t.leisure) || GREEN.has(t.landuse)) return 'green'
  if (t.landuse === 'farmland' || t.landuse === 'vineyard') return 'farm'
  if (t.leisure === 'golf_course') return 'green'
  if (['industrial', 'port', 'railway', 'construction', 'brownfield', 'greenfield', 'quarry', 'landfill'].includes(t.landuse)) return 'yard'
  if (['residential', 'retail', 'commercial'].includes(t.landuse)) return 'urban'
  if (t.amenity === 'parking') return 'parking'
  if (['school', 'university', 'hospital'].includes(t.amenity)) return 'campus'
  return null
}
