// «Almería en un paseo»: de la Alcazaba al mar, en orden. Ids de places.js.
// El camino entre paradas lo calcula scripts/build-live-data.mjs por calles reales (tourRoute.json).
export const TOUR = ['alcazaba', 'plaza-vieja', 'catedral', 'refugios', 'puerta-purchena', 'rambla', 'estacion', 'cable-ingles']

export const TOUR_TEXT = {
  es: {
    title: 'Almería en un paseo',
    intro: 'Ocho paradas desde la Alcazaba hasta el mar: mil años de historia en una mañana tranquila.',
  },
  en: {
    title: 'Almería in one walk',
    intro: 'Eight stops from the Alcazaba down to the sea: a thousand years of history in one easy morning.',
  },
}

// Paso tranquilo de paseo: 4,5 km/h
export const WALK_M_PER_MIN = 75
export const walkMinutes = (metres) => Math.max(1, Math.round(metres / WALK_M_PER_MIN))
