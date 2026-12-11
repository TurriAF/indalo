// Rutas guiadas, parada a parada. Ids de places.js.
// - «almeria», a pie: el camino lo calcula scripts/build-live-data.mjs por calles reales (tourRoute.json)
// - las de la provincia, en coche: scripts/build-routes.mjs por carreteras reales (routes.json)
export const TOURS = [
  {
    id: 'almeria',
    mode: 'walk',
    stops: ['alcazaba', 'plaza-vieja', 'catedral', 'refugios', 'puerta-purchena', 'rambla', 'estacion', 'cable-ingles'],
    text: {
      es: { title: 'Almería en un paseo', intro: 'Ocho paradas desde la Alcazaba hasta el mar: mil años de historia en una mañana tranquila.' },
      en: { title: 'Almería in one walk', intro: 'Eight stops from the Alcazaba down to the sea: a thousand years of history in one easy morning.' },
    },
  },
  {
    id: 'cabo-gata',
    mode: 'car',
    stops: ['salinas', 'faro-cabo-gata', 'monsul', 'genoveses', 'san-jose', 'isleta-moro', 'rodalquilar'],
    text: {
      es: { title: 'La costa de Cabo de Gata', intro: 'De los flamencos de las salinas al pueblo minero de Rodalquilar, pasando por el faro, las calas volcánicas y los pueblos de pescadores. Un día entero, con bañador.' },
      en: { title: 'The Cabo de Gata coast', intro: 'From the flamingos of the salt flats to the mining village of Rodalquilar, by way of the lighthouse, the volcanic coves and the fishing villages. A full day; bring a swimsuit.' },
    },
  },
  {
    id: 'cine',
    mode: 'car',
    stops: ['minihollywood', 'desierto-tabernas', 'castillo-tabernas', 'plataforma-solar'],
    text: {
      es: { title: 'Tabernas, tierra de cine', intro: 'El desierto donde Sergio Leone rodó sus westerns: un poblado del Oeste, ramblas de película, el castillo de Tabernas y los espejos de la Plataforma Solar.' },
      en: { title: 'Tabernas, film country', intro: 'The desert where Sergio Leone shot his westerns: a Wild West town, film-set ravines, the castle of Tabernas and the mirrors of the Solar Platform.' },
    },
  },
  {
    id: 'levante',
    mode: 'car',
    stops: ['carboneras', 'mojacar', 'garrucha', 'vera', 'villaricos', 'castillo-cuevas', 'geoda-pulpi'],
    text: {
      es: { title: 'El Levante almeriense', intro: 'Pueblos blancos y puertos del Levante: de Carboneras a Mojácar, la antigua Baria y el castillo de Cuevas, para acabar dentro de la Geoda de Pulpí.' },
      en: { title: 'The Almería Levante', intro: 'White villages and harbours of the east: from Carboneras to Mojácar, ancient Baria and the castle of Cuevas, ending inside the Pulpí Geode.' },
    },
  },
]
export const tourById = (id) => TOURS.find((t) => t.id === id)

// Compatibilidad: el paseo de la capital
export const TOUR = TOURS[0].stops
export const TOUR_TEXT = TOURS[0].text

// Paso tranquilo de paseo: 4,5 km/h; en coche por la provincia, una media de 45 km/h con curvas y pueblos
export const WALK_M_PER_MIN = 75
export const CAR_M_PER_MIN = 750
export const walkMinutes = (metres) => Math.max(1, Math.round(metres / WALK_M_PER_MIN))
export const carMinutes = (metres) => Math.max(1, Math.round(metres / CAR_M_PER_MIN))
export const travelMinutes = (mode, metres) => (mode === 'car' ? carMinutes(metres) : walkMinutes(metres))
