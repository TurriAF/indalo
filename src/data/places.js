// Lugares con historia. Textos propios (borrador pendiente de revisión por David), con su fuente en Wikipedia.
// coords: [lon, lat] sacadas de OpenStreetMap. art: ilustración propia en /public/art/{art}.svg
// Los del resto de la provincia están en places-provincia.js y se añaden al final.
import { PROVINCE_PLACES } from './places-provincia.js'

export const CATEGORIES = {
  monumento: { es: 'Monumentos', en: 'Monuments' },
  historia: { es: 'Historia viva', en: 'Living history' },
  barrio: { es: 'Calles y barrios', en: 'Streets and quarters' },
  cultura: { es: 'Museos y cultura', en: 'Museums and culture' },
  naturaleza: { es: 'Naturaleza y costa', en: 'Nature and coast' },
  cine: { es: 'Cine y desierto', en: 'Film and desert' },
  pueblo: { es: 'Pueblos', en: 'Towns and villages' },
}

const wiki = (page) => `https://es.wikipedia.org/wiki/${page}`

const CITY_PLACES = [
  {
    id: 'alcazaba',
    art: 'alcazaba',
    category: 'monumento',
    coords: [-2.47197, 36.84106],
    name: { es: 'Alcazaba', en: 'The Alcazaba' },
    epoch: { es: 'Desde el año 955', en: 'Since 955' },
    text: {
      es: [
        'En el año 955, Abderramán III, califa de Córdoba, convirtió el puerto de Almería en ciudad y mandó levantar en lo alto del cerro una fortaleza para vigilar el mar. Fue el origen de la Alcazaba, uno de los conjuntos defensivos andalusíes más grandes que se conservan.',
        'Tiene tres recintos. Los dos primeros son musulmanes y guardaban jardines, aljibes y el palacio del rey de taifa Almotacín. El tercero lo construyeron los Reyes Católicos tras tomar la ciudad en 1489, ya pensado para la artillería.',
      ],
      en: [
        'In 955 Abd al-Rahman III, Caliph of Córdoba, made the port of Almería a city and ordered a fortress built on the hilltop to watch over the sea. That was the beginning of the Alcazaba, one of the largest Andalusí fortifications still standing.',
        'It has three enclosures. The first two are Islamic and once held gardens, cisterns and the palace of the taifa king Al-Mu\'tasim. The third was built by the Catholic Monarchs after they took the city in 1489, designed with artillery in mind.',
      ],
    },
    fact: {
      es: 'Dentro se visita la ermita de San Juan, una antigua mezquita que los Reyes Católicos convirtieron en capilla.',
      en: 'Inside you can visit the hermitage of San Juan, a former mosque turned into a chapel by the Catholic Monarchs.',
    },
    source: wiki('Alcazaba_y_Murallas_del_Cerro_de_San_Cristóbal'),
  },
  {
    id: 'muralla-jayran',
    art: 'muralla',
    category: 'monumento',
    coords: [-2.4703, 36.8422],
    name: { es: 'Muralla de Jayrán', en: 'Wall of Jayrán' },
    epoch: { es: 'Siglo XI', en: '11th century' },
    text: {
      es: [
        'Cuando el califato de Córdoba se rompió, Almería pasó a ser un reino de taifa independiente. Su primer rey, Jayrán, amplió la ciudad y la rodeó con una nueva muralla que baja de la Alcazaba, cruza el barranco de la Hoya y sube hasta el cerro de San Cristóbal.',
        'La muralla, con sus torreones, protegía los arrabales que habían crecido fuera de la medina. Hoy es una de las imágenes más reconocibles de la ciudad, sobre todo al atardecer.',
      ],
      en: [
        'When the Caliphate of Córdoba broke apart, Almería became an independent taifa kingdom. Its first king, Jayrán, enlarged the city and enclosed it with a new wall that runs down from the Alcazaba, across the Hoya ravine and up to San Cristóbal hill.',
        'With its towers, the wall protected the suburbs that had grown outside the old medina. Today it is one of the most recognisable views of the city, especially at sunset.',
      ],
    },
    fact: {
      es: 'Desde la Alcazaba se ve la muralla entera dibujando una «V» sobre el barranco.',
      en: 'From the Alcazaba you can see the whole wall drawing a "V" over the ravine.',
    },
    source: wiki('Alcazaba_y_Murallas_del_Cerro_de_San_Cristóbal'),
  },
  {
    id: 'san-cristobal',
    art: 'san-cristobal',
    category: 'monumento',
    coords: [-2.4692, 36.8438],
    name: { es: 'Cerro de San Cristóbal', en: 'San Cristóbal hill' },
    epoch: { es: 'Siglo XI · siglo XX', en: '11th century · 20th century' },
    text: {
      es: [
        'Al otro extremo de la muralla de Jayrán se alza el cerro de San Cristóbal, coronado por los torreones que cerraban la ciudad por el norte.',
        'En lo alto, una imagen del Sagrado Corazón levantada en 1928 mira hacia la ciudad. Es un mirador estupendo sobre el centro, el puerto y la Alcazaba.',
      ],
      en: [
        'At the far end of the Wall of Jayrán rises San Cristóbal hill, crowned by the towers that closed the city to the north.',
        'At the top, a statue of the Sacred Heart raised in 1928 faces the city. It is a wonderful viewpoint over the old town, the port and the Alcazaba.',
      ],
    },
    fact: {
      es: 'A los pies de la estatua se rodaron escenas de «Conan el Bárbaro» (1982).',
      en: 'Scenes from "Conan the Barbarian" (1982) were filmed at the foot of the statue.',
    },
    source: wiki('Alcazaba_y_Murallas_del_Cerro_de_San_Cristóbal'),
  },
  {
    id: 'catedral',
    art: 'catedral',
    category: 'monumento',
    coords: [-2.46736, 36.83812],
    name: { es: 'Catedral de la Encarnación', en: 'Cathedral of the Incarnation' },
    epoch: { es: 'Desde 1524', en: 'Since 1524' },
    text: {
      es: [
        'El terremoto de 1522 dejó en ruinas la antigua catedral, que ocupaba la mezquita mayor. El obispo fray Diego Fernández de Villalán ordenó levantar una nueva en 1524, en una costa castigada por los ataques de piratas berberiscos.',
        'Por eso parece un castillo: muros gruesos, almenas, torres y sitio para cañones. Es una de las pocas catedrales-fortaleza de España, y por dentro guarda un interior gótico y renacentista sorprendentemente luminoso.',
      ],
      en: [
        'The earthquake of 1522 left the old cathedral, which occupied the former great mosque, in ruins. Bishop Diego Fernández de Villalán ordered a new one in 1524, on a coast plagued by Barbary pirate raids.',
        'That is why it looks like a castle: thick walls, battlements, towers and room for cannons. It is one of the few fortress-cathedrals in Spain, with a surprisingly bright Gothic and Renaissance interior.',
      ],
    },
    fact: {
      es: 'En su fachada oriental hay un sol de piedra, el «Sol de Portocarrero», que se ha convertido en símbolo de la ciudad.',
      en: 'Its east wall bears a carved stone sun, the "Sol de Portocarrero", now a symbol of the city.',
    },
    source: wiki('Catedral_de_la_Encarnación_de_Almería'),
  },
  {
    id: 'plaza-vieja',
    art: 'plaza-vieja',
    category: 'historia',
    coords: [-2.46726, 36.84034],
    name: { es: 'Plaza Vieja', en: 'Plaza Vieja' },
    epoch: { es: 'Siglos XVI–XIX', en: '16th–19th century' },
    text: {
      es: [
        'Oficialmente se llama plaza de la Constitución, pero todo el mundo la conoce como Plaza Vieja. Es una plaza cerrada y porticada que ocupa parte del antiguo zoco de la ciudad musulmana, y el Ayuntamiento preside uno de sus lados.',
        'En el centro se levanta el «Pingurucho», un monumento a los Coloraos: liberales que se alzaron en 1824 contra el absolutismo de Fernando VII y fueron fusilados en Almería.',
      ],
      en: [
        'Its official name is Plaza de la Constitución, but everyone calls it the Plaza Vieja, the Old Square. It is an enclosed, arcaded square on part of the old Islamic market, with the City Hall on one side.',
        'In the middle stands the "Pingurucho", a monument to the Coloraos: liberals who rose up in 1824 against the absolutism of Ferdinand VII and were executed in Almería.',
      ],
    },
    fact: {
      es: 'El Pingurucho fue derribado en 1943 y volvió a levantarse en 1988.',
      en: 'The Pingurucho was pulled down in 1943 and rebuilt in 1988.',
    },
    source: wiki('Plaza_de_la_Constitución_(Almería)'),
  },
  {
    id: 'refugios',
    art: 'refugios',
    labelAbove: true, // está pegado a la Puerta de Purchena: su nombre va encima para no taparse
    category: 'historia',
    coords: [-2.46464, 36.84156],
    name: { es: 'Refugios de la Guerra Civil', en: 'Civil War shelters' },
    epoch: { es: '1937–1939', en: '1937–1939' },
    text: {
      es: [
        'Durante la Guerra Civil, Almería sufrió bombardeos desde el aire y desde el mar. Para proteger a la población se excavó bajo el centro una red de galerías de más de cuatro kilómetros, proyectada por el ingeniero Guillermo Langle.',
        'Los refugios se pensaron para dar cobijo a buena parte de la ciudad y tenían hasta un quirófano. Una parte se puede visitar hoy con guía, entrando muy cerca del Paseo.',
      ],
      en: [
        'During the Civil War, Almería was bombed from the air and from the sea. To protect its people, a network of tunnels more than four kilometres long was dug beneath the centre, designed by the engineer Guillermo Langle.',
        'The shelters were meant to protect a large part of the city and even had an operating theatre. Part of them can be visited today on a guided tour, entering close to the Paseo.',
      ],
    },
    fact: {
      es: 'En mayo de 1937 la ciudad fue bombardeada por un acorazado alemán.',
      en: 'In May 1937 the city was shelled by a German warship.',
    },
    source: wiki('Refugios_subterráneos_de_Almería'),
  },
  {
    id: 'puerta-purchena',
    art: 'purchena',
    category: 'barrio',
    coords: [-2.46389, 36.8415],
    name: { es: 'Puerta de Purchena', en: 'Puerta de Purchena' },
    epoch: { es: 'Edad Media · siglo XIX', en: 'Middle Ages · 19th century' },
    text: {
      es: [
        'Aquí se abría una puerta de la muralla, la entrada natural a la ciudad desde el interior. Con el tiempo, el cruce se convirtió en el centro comercial y social de Almería.',
        'La rodean edificios burgueses del siglo XIX, como la Casa de las Mariposas, que debe su nombre a las mariposas que la decoran.',
      ],
      en: [
        'A gate in the city wall once opened here, the natural way into the city from inland. Over time the crossroads became the commercial and social heart of Almería.',
        'It is surrounded by 19th-century bourgeois buildings such as the Casa de las Mariposas, named after the butterflies that decorate it.',
      ],
    },
    fact: {
      es: 'Muchos almerienses la usan como punto de encuentro: «nos vemos en la Puerta».',
      en: 'Many locals use it as their meeting point: "see you at the Puerta".',
    },
    source: wiki('Puerta_de_Purchena'),
  },
  {
    id: 'cable-ingles',
    art: 'cable-ingles',
    category: 'historia',
    coords: [-2.46367, 36.83173],
    name: { es: 'Cable Inglés', en: 'The English Cable' },
    epoch: { es: '1904', en: '1904' },
    text: {
      es: [
        'Este gran cargadero de hierro se inauguró en 1904. Lo construyó una compañía británica, The Alquife Mines and Railway Company, para llevar el mineral de hierro de las minas de Alquife, en Granada, directamente desde los trenes a las bodegas de los barcos.',
        'Funcionó durante buena parte del siglo XX. Hoy está protegido como Bien de Interés Cultural y es uno de los grandes símbolos del pasado minero e industrial de Almería.',
      ],
      en: [
        'This great iron loading pier opened in 1904. It was built by a British company, The Alquife Mines and Railway Company, to carry iron ore from the Alquife mines in Granada straight from the trains into the holds of ships.',
        'It worked for much of the 20th century. Today it is protected as a Site of Cultural Interest and is one of the great symbols of Almería\'s mining and industrial past.',
      ],
    },
    fact: {
      es: 'El mineral recorría más de cien kilómetros en tren antes de caer a los barcos.',
      en: 'The ore travelled more than a hundred kilometres by train before dropping into the ships.',
    },
    source: wiki('Cable_Inglés'),
  },
  {
    id: 'estacion',
    art: 'estacion',
    category: 'historia',
    coords: [-2.45615, 36.83465],
    name: { es: 'Estación antigua', en: 'Old railway station' },
    epoch: { es: '1895', en: '1895' },
    text: {
      es: [
        'La estación se inauguró en 1895, con la llegada del ferrocarril de Linares a Almería. Su edificio de hierro, cristal, ladrillo y cerámica es uno de los mejores ejemplos de la arquitectura del hierro en Andalucía.',
        'Los trenes paran hoy en la estación intermodal, justo al lado, y el viejo edificio se ha restaurado como espacio público.',
      ],
      en: [
        'The station opened in 1895, when the railway from Linares reached Almería. Its iron, glass, brick and ceramic building is one of the finest examples of iron architecture in Andalusia.',
        'Trains now stop at the intermodal station next door, and the old building has been restored as a public space.',
      ],
    },
    fact: {
      es: 'Su gran reloj central preside la fachada desde el siglo XIX.',
      en: 'Its large central clock has presided over the façade since the 19th century.',
    },
    source: wiki('Estación_de_Almería'),
  },
  {
    id: 'zapillo',
    art: 'zapillo',
    category: 'barrio',
    coords: [-2.44747, 36.82436],
    name: { es: 'Playa del Zapillo', en: 'Zapillo beach' },
    epoch: { es: 'Siglo XX', en: '20th century' },
    text: {
      es: [
        'El Zapillo empezó como un barrio humilde junto al mar, a las afueras de la ciudad. Con el siglo XX llegaron los baños de mar y las casas de verano, y poco a poco se convirtió en la playa urbana de Almería.',
        'Hoy un largo paseo marítimo con palmeras la recorre de punta a punta. Es el mejor sitio para ver amanecer sobre el Mediterráneo.',
      ],
      en: [
        'El Zapillo began as a modest neighbourhood by the sea on the edge of the city. The 20th century brought sea bathing and summer houses, and little by little it became Almería\'s city beach.',
        'Today a long palm-lined promenade runs along it from end to end. It is the best place to watch the sun rise over the Mediterranean.',
      ],
    },
    fact: {
      es: 'Almería suma más de 3.000 horas de sol al año.',
      en: 'Almería gets more than 3,000 hours of sunshine a year.',
    },
    source: wiki('El_Zapillo'),
  },
  {
    id: 'san-juan',
    category: 'monumento',
    coords: [-2.47164, 36.83845],
    name: { es: 'Iglesia de San Juan', en: 'Church of San Juan' },
    epoch: { es: 'Siglo X · siglo XVII', en: '10th century · 17th century' },
    text: {
      es: [
        'Esta iglesia del siglo XVII se levanta sobre la mezquita mayor de Almería, construida hacia el año 965, que tras la conquista cristiana fue la primera catedral de la ciudad.',
        'En su interior se conserva el muro de la quibla con su mihrab, uno de los pocos restos de la gran mezquita de la Almería andalusí.',
      ],
      en: [
        'This 17th-century church stands on the great mosque of Almería, built around 965, which became the city\'s first cathedral after the Christian conquest.',
        'Inside, the qibla wall and its mihrab survive, one of the few remains of the great mosque of Andalusí Almería.',
      ],
    },
    fact: {
      es: 'Estás en el corazón de la antigua medina.',
      en: 'You are standing in the heart of the old medina.',
    },
    source: wiki('Iglesia_de_San_Juan_Evangelista_(Almería)'),
  },
  {
    id: 'santiago',
    category: 'monumento',
    coords: [-2.46513, 36.84117],
    name: { es: 'Iglesia de Santiago', en: 'Church of Santiago' },
    epoch: { es: 'Siglo XVI', en: '16th century' },
    text: {
      es: [
        'En plena calle de las Tiendas, una de las más antiguas del centro, se levanta esta iglesia del siglo XVI con una robusta torre.',
        'Su portada renacentista muestra a Santiago a caballo y es una de las más bellas de la ciudad.',
      ],
      en: [
        'On Calle de las Tiendas, one of the oldest streets in the centre, stands this 16th-century church with its sturdy tower.',
        'Its Renaissance doorway shows Saint James on horseback and is one of the finest in the city.',
      ],
    },
    fact: {
      es: 'La calle de las Tiendas ya era una calle comercial en la Edad Media.',
      en: 'Calle de las Tiendas was already a shopping street in the Middle Ages.',
    },
    source: wiki('Iglesia_de_Santiago_(Almería)'),
  },
  {
    id: 'aljibes',
    category: 'historia',
    coords: [-2.46478, 36.84125],
    name: { es: 'Aljibes de Jayrán', en: 'Cisterns of Jayrán' },
    epoch: { es: 'Siglo XI', en: '11th century' },
    text: {
      es: [
        'El rey Jayrán mandó construir estos aljibes en el siglo XI para guardar el agua de la ciudad, en naves cubiertas con bóvedas de ladrillo.',
        'Desde 1968 son la sede de la peña flamenca El Taranto, así que el agua ha dejado paso al cante.',
      ],
      en: [
        'King Jayrán had these cisterns built in the 11th century to store the city\'s water, in halls covered with brick vaults.',
        'Since 1968 they have housed the El Taranto flamenco club, so the water has given way to song.',
      ],
    },
    fact: {
      es: 'Están a pocos pasos de la entrada de los refugios de la Guerra Civil.',
      en: 'They are just a few steps from the entrance to the Civil War shelters.',
    },
    source: wiki('Aljibes_árabes_de_Jairán'),
  },
  {
    id: 'mercado',
    category: 'barrio',
    coords: [-2.46255, 36.84037],
    name: { es: 'Mercado Central', en: 'Central Market' },
    epoch: { es: '1892', en: '1892' },
    text: {
      es: [
        'Inaugurado en 1892, el Mercado Central es otro ejemplo de la arquitectura del hierro que llegó con la prosperidad de la uva y la minería.',
        'Renovado en el siglo XXI, sigue siendo el sitio donde comprar pescado de la bahía, fruta y verdura de la tierra.',
      ],
      en: [
        'Opened in 1892, the Central Market is another example of the iron architecture that arrived with the wealth of grapes and mining.',
        'Renovated in the 21st century, it is still the place to buy fish from the bay and local fruit and vegetables.',
      ],
    },
    fact: {
      es: 'Almería exportaba su uva de mesa en barriles hasta Inglaterra y América.',
      en: 'Almería once shipped its table grapes in barrels as far as England and America.',
    },
    source: wiki('Mercado_Central_de_Almería'),
  },
  {
    id: 'museo-almeria',
    category: 'cultura',
    coords: [-2.45559, 36.83853],
    name: { es: 'Museo de Almería', en: 'Museum of Almería' },
    epoch: { es: 'Prehistoria', en: 'Prehistory' },
    text: {
      es: [
        'El museo arqueológico de la provincia cuenta la historia de Almería desde la prehistoria. Sus salas más famosas están dedicadas a dos culturas que nacieron aquí: Los Millares, de la Edad del Cobre, y El Argar, de la Edad del Bronce.',
        'También guarda piezas romanas y andalusíes, entre ellas lápidas de la Almería califal.',
      ],
      en: [
        'The provincial archaeology museum tells the story of Almería from prehistory onwards. Its best-known rooms are devoted to two cultures born here: Los Millares, from the Copper Age, and El Argar, from the Bronze Age.',
        'It also holds Roman and Andalusí pieces, including gravestones from caliphal Almería.',
      ],
    },
    fact: {
      es: 'Los Millares es uno de los poblados de la Edad del Cobre más importantes de Europa.',
      en: 'Los Millares is one of the most important Copper Age settlements in Europe.',
    },
    source: wiki('Museo_de_Almería'),
  },
  {
    id: 'chanca',
    category: 'barrio',
    coords: [-2.4766, 36.83894],
    name: { es: 'La Chanca', en: 'La Chanca' },
    epoch: { es: 'Barrio de pescadores', en: 'Fishermen\'s quarter' },
    text: {
      es: [
        'A los pies de la Alcazaba, mirando al puerto, está el barrio de pescadores de La Chanca, con sus casas cúbicas de colores y antiguas cuevas excavadas en la ladera.',
        'El escritor Juan Goytisolo lo retrató en su libro «La Chanca», publicado en París en 1962, que mostraba la dureza de la vida en el barrio.',
      ],
      en: [
        'At the foot of the Alcazaba, looking out over the port, lies the fishermen\'s quarter of La Chanca, with its colourful cube houses and old caves dug into the hillside.',
        'The writer Juan Goytisolo portrayed it in his book "La Chanca", published in Paris in 1962, which showed how hard life was in the neighbourhood.',
      ],
    },
    fact: {
      es: 'Sus fachadas de colores se ven desde lo alto de la Alcazaba.',
      en: 'Its colourful façades can be seen from the top of the Alcazaba.',
    },
    source: wiki('Pescadería-La_Chanca'),
  },
  {
    id: 'museo-guitarra',
    category: 'cultura',
    coords: [-2.46753, 36.83746],
    name: { es: 'Museo de la Guitarra', en: 'Guitar Museum' },
    epoch: { es: 'Siglo XIX', en: '19th century' },
    text: {
      es: [
        'Este museo está dedicado a Antonio de Torres, guitarrero nacido en La Cañada de San Urbano, en Almería. En el siglo XIX dio a la guitarra española la forma y el tamaño que tiene hoy.',
        'Por eso se le considera el padre de la guitarra moderna. El museo explica cómo se construye una guitarra y deja escuchar cómo suena.',
      ],
      en: [
        'This museum is devoted to Antonio de Torres, a guitar maker born in La Cañada de San Urbano, in Almería. In the 19th century he gave the Spanish guitar the shape and size it has today.',
        'That is why he is seen as the father of the modern guitar. The museum explains how a guitar is built and lets you hear how it sounds.',
      ],
    },
    fact: {
      es: 'Casi todas las guitarras clásicas actuales siguen el modelo de Torres.',
      en: 'Almost every classical guitar made today follows Torres\'s design.',
    },
    source: wiki('Museo_de_la_Guitarra'),
  },
  {
    id: 'paseo',
    category: 'barrio',
    coords: [-2.46311, 36.83671],
    name: { es: 'Paseo de Almería', en: 'Paseo de Almería' },
    epoch: { es: 'Siglo XIX', en: '19th century' },
    text: {
      es: [
        'El Paseo sigue la línea de la antigua muralla. Durante siglos fue el «paseo de la Muralla», y en el siglo XIX se llenó de edificios y se convirtió en la gran avenida de la ciudad, desde la Puerta de Purchena hacia el puerto.',
        'Lo flanquean edificios burgueses, cafés y comercios, y por él pasan las cabalgatas y los desfiles de la feria.',
      ],
      en: [
        'The Paseo follows the line of the old city wall. For centuries it was the "wall walk", and in the 19th century it filled with buildings and became the city\'s grand avenue, from the Puerta de Purchena towards the port.',
        'It is lined with bourgeois buildings, cafés and shops, and it is where the parades of the city\'s fiestas go by.',
      ],
    },
    fact: {
      es: 'Bajo el Paseo pasa parte de las galerías de los refugios.',
      en: 'Part of the shelter tunnels runs beneath the Paseo.',
    },
    source: wiki('Paseo_de_Almería'),
  },
  {
    id: 'rambla',
    category: 'barrio',
    coords: [-2.45876, 36.84139],
    name: { es: 'La Rambla', en: 'La Rambla' },
    epoch: { es: '1994–2000', en: '1994–2000' },
    text: {
      es: [
        'La rambla de Belén era un cauce seco que partía la ciudad en dos y que, con las lluvias fuertes, bajaba lleno de agua.',
        'Entre 1994 y 2000 se cubrió y se transformó en un gran bulevar con jardines, fuentes y paseos que atraviesa la ciudad hasta el mar.',
      ],
      en: [
        'The Rambla de Belén was a dry riverbed that split the city in two and, after heavy rain, came down full of water.',
        'Between 1994 and 2000 it was covered over and turned into a wide boulevard with gardens, fountains and walkways that crosses the city down to the sea.',
      ],
    },
    fact: {
      es: 'Una «rambla» es un cauce que solo lleva agua cuando llueve mucho.',
      en: 'A "rambla" is a riverbed that only carries water after heavy rain.',
    },
    source: wiki('Rambla_de_Belén'),
  },
  {
    id: 'plaza-toros',
    category: 'cultura',
    coords: [-2.46167, 36.84685],
    name: { es: 'Plaza de toros', en: 'Bullring' },
    epoch: { es: '1888', en: '1888' },
    text: {
      es: [
        'La plaza de toros se inauguró en 1888, en plena época de prosperidad minera y de la uva. Su fachada de ladrillo combina arcos y detalles de estilo neomudéjar.',
        'Además de corridas en la feria de agosto, ha acogido conciertos y otros espectáculos.',
      ],
      en: [
        'The bullring opened in 1888, at the height of the mining and grape boom. Its brick façade combines arches and Neo-Mudéjar details.',
        'Besides bullfights during the August fair, it has hosted concerts and other shows.',
      ],
    },
    fact: {
      es: 'Su barrio, la Plaza de Toros, toma el nombre del propio edificio.',
      en: 'The surrounding neighbourhood is named after the bullring itself.',
    },
    source: wiki('Plaza_de_toros_de_Almería'),
  },

  {
    id: 'estadio',
    art: 'estadio',
    category: 'cultura',
    coords: [-2.43551, 36.84],
    name: { es: 'Estadio de la UD Almería', en: 'UD Almería Stadium' },
    epoch: { es: '2004', en: '2004' },
    text: {
      es: [
        'Se construyó como Estadio de los Juegos Mediterráneos para los XV Juegos de 2005, que Almería celebró entre el 24 de junio y el 3 de julio. Costó 21 millones de euros y se inauguró el 31 de julio de 2004 con el Campeonato de España de Atletismo.',
        'Está en la Vega de Acá, junto al cauce del Andarax y cerca del aeropuerto. Es la casa de la UD Almería, que juega de rojiblanco, y ha cambiado de nombre varias veces por los patrocinios.',
      ],
      en: [
        'It was built as the Mediterranean Games Stadium for the 15th Games in 2005, which Almería hosted from 24 June to 3 July. It cost 21 million euros and opened on 31 July 2004 with the Spanish Athletics Championships.',
        'It stands in the Vega de Acá, next to the Andarax riverbed and close to the airport. It is the home of UD Almería, who play in red and white stripes, and its name has changed several times with sponsorship deals.',
      ],
    },
    fact: {
      es: 'Empezó con 15.000 asientos; tras varias reformas caben unos 18.000 espectadores.',
      en: 'It opened with 15,000 seats; after several refits it holds about 18,000 spectators.',
    },
    source: wiki('UD_Almería_Stadium'),
  },

  // ---------- Pueblos de alrededor ----------
  {
    id: 'santa-ana',
    art: 'santa-ana',
    category: 'pueblo',
    coords: [-2.60598, 36.75401],
    name: { es: 'Castillo de Santa Ana y faro', en: 'Santa Ana Castle and lighthouse' },
    epoch: { es: 'Siglos XVI–XVII · faro de 1863', en: '16th–17th century · lighthouse from 1863' },
    text: {
      es: [
        'Junto al puerto de Roquetas de Mar hubo ya una torre a principios del siglo XIV. En el siglo XVI se levantó aquí una fortaleza para proteger la sal de las salinas, que se cargaba en barcos, de los ataques de piratas que también secuestraban a vecinos para venderlos como esclavos.',
        'El terremoto de 1804 arruinó los edificios del interior y el castillo quedó abandonado. El Ayuntamiento lo reconstruyó entre 1997 y 2003 siguiendo los planos originales. A su lado está el faro, inaugurado a finales de 1863 y apagado en 1945; hoy es una sala de exposiciones.',
      ],
      en: [
        'There was already a tower by the port of Roquetas de Mar in the early 14th century. In the 16th century a fortress was built here to protect the salt from the salt pans, shipped from this coast, against pirates who also kidnapped locals to sell them as slaves.',
        'The 1804 earthquake wrecked the buildings inside and the castle was left in ruins. The town council rebuilt it between 1997 and 2003 following the original plans. Next to it stands the lighthouse, lit at the end of 1863 and switched off in 1945; today it is an exhibition hall.',
      ],
    },
    fact: {
      es: 'La primera luz del faro funcionaba con aceite de oliva.',
      en: 'The lighthouse’s first lamp burned olive oil.',
    },
    source: wiki('Castillo_de_Santa_Ana_(Roquetas_de_Mar)'),
  },
  {
    id: 'roquetas',
    category: 'pueblo',
    coords: [-2.61159, 36.76302],
    name: { es: 'Roquetas de Mar', en: 'Roquetas de Mar' },
    epoch: { es: 'Municipio desde 1776', en: 'Its own town since 1776' },
    text: {
      es: [
        'En época romana ya se sacaba sal en esta costa y, alrededor de las salinas, surgieron industrias de salazón de pescado. Muy cerca, el yacimiento de Turaniana tuvo habitantes desde la Edad del Bronce hasta época andalusí.',
        'Por miedo a los piratas berberiscos, el pueblo no se asentó de forma duradera hasta el siglo XVIII, con vecinos de Enix y Felix, en torno al castillo. En 1776 se separó de Felix y pasó a ser municipio, dedicado a la sal, la pesca y el campo.',
      ],
      en: [
        'Salt was already being extracted on this coast in Roman times, and fish-salting works grew up around the salt pans. Nearby, the site of Turaniana was inhabited from the Bronze Age until the Andalusí period.',
        'For fear of Barbary pirates, people did not settle here for good until the 18th century, when families from Enix and Felix moved in around the castle. In 1776 it split from Felix and became a town of its own, living off salt, fishing and farming.',
      ],
    },
    fact: {
      es: 'En sus factorías romanas se elaboraba garum, una salsa de pescado que se exportaba a Roma.',
      en: 'Its Roman factories made garum, a fish sauce exported to Rome.',
    },
    source: wiki('Roquetas_de_Mar'),
  },
  {
    id: 'aguadulce',
    art: 'aguadulce',
    category: 'pueblo',
    coords: [-2.57097, 36.81241],
    name: { es: 'Aguadulce', en: 'Aguadulce' },
    epoch: { es: 'Urbanización de 1964', en: 'Resort from 1964' },
    text: {
      es: [
        'Aguadulce debe su nombre a la fuente de agua dulce que abastecía al pueblo. Hasta 1927 dependía de Enix; ese año pasó a Roquetas de Mar y, tras idas y venidas entre los dos municipios, en 1932 quedó definitivamente en Roquetas.',
        'En 1950 tenía 27 casas y unos 300 habitantes. En 1964 se creó la urbanización turística junto a la playa, bajo los acantilados de la sierra de Enix, y hoy es uno de los núcleos más poblados de la provincia.',
      ],
      en: [
        'Aguadulce ("sweet water") is named after the freshwater spring that supplied the village. It belonged to Enix until 1927, when it passed to Roquetas de Mar; after going back and forth between the two, it settled in Roquetas for good in 1932.',
        'In 1950 it had 27 houses and about 300 people. In 1964 a holiday resort was built by the beach, below the cliffs of the Sierra de Enix, and today it is one of the most populated places in the province.',
      ],
    },
    fact: {
      es: 'La fuente que le dio nombre quedó tapada al construir el puerto deportivo; hoy solo la recuerda una placa.',
      en: 'The spring that gave it its name was covered over when the marina was built; only a plaque remains.',
    },
    source: wiki('Aguadulce_(Almería)'),
  },
  {
    id: 'enix',
    category: 'pueblo',
    coords: [-2.60194, 36.87695],
    name: { es: 'Enix', en: 'Enix' },
    epoch: { es: 'A 711 m de altura', en: '711 m above sea level' },
    text: {
      es: [
        'Enix es un pueblo pequeño colgado en la sierra que lleva su nombre, parte de la sierra de Gádor, a 711 metros de altura. Su término va desde la playa del Palmer, a nivel del mar, hasta los 1.499 metros del pico Molinero.',
        'Las calizas de la sierra guardan un gran acuífero, clave para regar los campos y los invernaderos del Poniente. Aguadulce y El Parador pertenecieron a Enix hasta 1927.',
      ],
      en: [
        'Enix is a small village perched on the sierra that shares its name, part of the Sierra de Gádor, 711 metres up. Its land runs from Palmer beach at sea level up to the 1,499 m of Pico Molinero.',
        'The limestone of the sierra holds a large aquifer, key to watering the fields and greenhouses of the Poniente. Aguadulce and El Parador belonged to Enix until 1927.',
      ],
    },
    fact: {
      es: 'Su nombre vendría del íbero «ain-ix», que significa «cima quemada».',
      en: 'Its name is said to come from the Iberian "ain-ix", meaning "burnt peak".',
    },
    source: wiki('Enix_(Almería)'),
  },
  {
    id: 'huercal',
    category: 'pueblo',
    coords: [-2.43986, 36.88361],
    name: { es: 'Huércal de Almería', en: 'Huércal de Almería' },
    epoch: { es: 'Arrabal de Almería desde 1501', en: 'Suburb of Almería since 1501' },
    text: {
      es: [
        'En las laderas bajas de la sierra de Gádor se han encontrado tumbas de tipo tholos que podrían ser de la Edad del Cobre, la época del poblado de Los Millares.',
        'Tras la conquista cristiana, Huércal recibió a muchos vecinos expulsados del interior de las murallas de Almería: estaba cerca, en tierra fértil y sin montañas de por medio. El 8 de diciembre de 1501 los Reyes Católicos lo nombraron arrabal de Almería.',
      ],
      en: [
        'Tholos-type tombs found on the lower slopes of the Sierra de Gádor may date from the Copper Age, the time of the Los Millares settlement.',
        'After the Christian conquest, Huércal took in many people expelled from inside Almería\'s walls: it was close, on fertile land and with no mountains in the way. On 8 December 1501 the Catholic Monarchs made it a suburb ("arrabal") of Almería.',
      ],
    },
    fact: {
      es: 'El decreto de 1501 decía que así Almería sería «ennoblecida y mejor poblada».',
      en: 'The 1501 decree said this would make Almería "ennobled and better populated".',
    },
    source: wiki('Huércal_de_Almería'),
  },
  {
    id: 'viator',
    category: 'pueblo',
    coords: [-2.42512, 36.88873],
    name: { es: 'Viator', en: 'Viator' },
    epoch: { es: 'Municipio desde 1835', en: 'Its own town since 1835' },
    text: {
      es: [
        'Por aquí pasaba probablemente la calzada romana de Cástulo a Málaga antes de cruzar el río Andarax. Tras la guerra de las Alpujarras (1568–1570) el lugar quedó despoblado y se volvió a poblar en 1587 con solo nueve vecinos.',
        'En 1835 se separó de Almería. A mediados del siglo XIX tenía unas 300 viviendas agrupadas junto a los cerros de la Cruz de Mayo y del Calvario. En 1924 se levantó aquí un campamento militar de paso para las tropas de la guerra del Rif.',
      ],
      en: [
        'The Roman road from Cástulo to Málaga probably ran through here before crossing the Andarax river. After the Alpujarras war (1568–1570) the village was left empty, and it was resettled in 1587 by just nine families.',
        'It split from Almería in 1835. By the mid-19th century it had about 300 homes clustered by the hills of Cruz de Mayo and El Calvario. In 1924 a transit army camp was built here for troops heading to the Rif War.',
      ],
    },
    fact: {
      es: 'La mitad de aquellas 300 viviendas eran cuevas, para protegerse de las crecidas del Andarax.',
      en: 'Half of those 300 homes were caves, a refuge from the Andarax floods.',
    },
    source: wiki('Viator_(Almería)'),
  },
  {
    id: 'pechina',
    category: 'pueblo',
    coords: [-2.44025, 36.91651],
    name: { es: 'Pechina', en: 'Pechina' },
    epoch: { es: 'Bayyana, siglo IX', en: 'Bayyana, 9th century' },
    text: {
      es: [
        'Pechina fue Bayyana, la ciudad andalusí que dio origen a Almería. En el año 884 llegaron marinos del norte de África que, junto a yemeníes, judíos y mozárabes, formaron una especie de «república marítima» y rodearon de murallas el barrio de la mezquita.',
        'Bayyana prosperó con la seda y sus telares, y llenó sus calles de artesanos y mercaderes. Su puerto en la costa acabó creciendo más que ella y se convirtió en la ciudad de Almería.',
      ],
      en: [
        'Pechina was Bayyana, the Andalusí city from which Almería was born. In 884 sailors from North Africa arrived and, together with Yemenis, Jews and Mozarabs, formed a kind of "maritime republic", walling in the quarter around the mosque.',
        'Bayyana thrived on silk and its looms, and its streets filled with craftsmen and merchants. Its port on the coast eventually outgrew it and became the city of Almería.',
      ],
    },
    fact: {
      es: 'El nombre árabe Bayyana está documentado al menos desde el año 820.',
      en: 'The Arabic name Bayyana is recorded from at least the year 820.',
    },
    source: wiki('Pechina_(Almería)'),
  },
  {
    id: 'benahadux',
    category: 'pueblo',
    coords: [-2.46021, 36.92515],
    name: { es: 'Benahadux', en: 'Benahadux' },
    epoch: { es: 'Desde el siglo VIII', en: 'Since the 8th century' },
    text: {
      es: [
        'En su barrio de El Chuche estuvo probablemente Urci, ciudad íbera y luego romana que llegó a ser sede de un obispado. El pueblo actual nació con la conquista musulmana: lo fundó un clan yemení, los Banu Abdus, que le dio nombre.',
        'En el siglo XIX vivió un auge gracias a la minería, con unas cien minas de plomo en 1850, y a la «uva de embarque», que se enviaba en barco a Inglaterra y Estados Unidos. Hoy su vega es sobre todo de cítricos, en especial mandarinas.',
      ],
      en: [
        'Its El Chuche quarter was probably the site of Urci, an Iberian and later Roman city that became a bishop\'s seat. The present village was born with the Muslim conquest, founded by a Yemeni clan, the Banu Abdus, who gave it their name.',
        'In the 19th century it boomed thanks to mining, with about a hundred lead mines in 1850, and to "shipping grapes" sent by sea to England and the United States. Today its farmland is mostly citrus, especially mandarins.',
      ],
    },
    fact: {
      es: 'El Chuche tiene el asentamiento más antiguo del municipio, de la misma época que Los Millares.',
      en: 'El Chuche holds the oldest settlement in the area, from the same age as Los Millares.',
    },
    source: wiki('Benahadux'),
  },
  {
    id: 'el-alquian',
    category: 'pueblo',
    coords: [-2.35413, 36.85357],
    name: { es: 'El Alquián', en: 'El Alquián' },
    epoch: { es: 'Aeropuerto desde 1968', en: 'Airport since 1968' },
    text: {
      es: [
        'El Alquián, a unos 11 kilómetros del centro, fue tradicionalmente un barrio de pescadores que faenaban con la jábega, una red que se recoge a mano desde la orilla. Después ganaron peso los invernaderos de hortalizas en la vega cercana.',
        'Junto al barrio está el aeropuerto de Almería, inaugurado el 6 de febrero de 1968. Es el cuarto de Andalucía y en 2017 volvió a superar el millón de pasajeros.',
      ],
      en: [
        'El Alquián, about 11 km from the centre, was traditionally a fishing quarter that worked with the "jábega", a net hauled in by hand from the beach. Later, vegetable greenhouses on the nearby plain took over.',
        'Next to it lies Almería airport, opened on 6 February 1968. It is the fourth busiest in Andalusia and passed one million passengers again in 2017.',
      ],
    },
    fact: {
      es: 'Su nombre viene del árabe «al-qī‘ān», «las zonas bajas».',
      en: 'Its name comes from the Arabic "al-qī‘ān", "the low lands".',
    },
    source: wiki('El_Alquián'),
  },
  {
    id: 'retamar',
    category: 'pueblo',
    coords: [-2.31272, 36.832],
    name: { es: 'Retamar y El Toyo', en: 'Retamar and El Toyo' },
    epoch: { es: 'Desde los años 60', en: 'Since the 1960s' },
    text: {
      es: [
        'Retamar empezó a construirse en los años 60, cuando llegaba el turismo a España. Es una franja estrecha de unos tres kilómetros de norte a sur, junto a la rambla del Agua, que termina en el mar.',
        'El Toyo se construyó al lado para los XV Juegos Mediterráneos de 2005, y los dos núcleos quedaron unidos. Desde aquí empieza el camino hacia el parque natural de Cabo de Gata-Níjar.',
      ],
      en: [
        'Retamar began to be built in the 1960s, as tourism arrived in Spain. It is a narrow strip about three kilometres long from north to south, alongside the Rambla del Agua, ending at the sea.',
        'El Toyo was built next door for the 15th Mediterranean Games in 2005, and the two merged. From here the road leads on to the Cabo de Gata-Níjar natural park.',
      ],
    },
    fact: {
      es: 'Es una pedanía de la ciudad de Almería, a unos 13 kilómetros del centro.',
      en: 'It belongs to the city of Almería, about 13 km from the centre.',
    },
    source: wiki('Retamar_(Almería)'),
  },
]

export const placeById = (id) => PLACES.find((p) => p.id === id)

export const PLACES = [...CITY_PLACES, ...PROVINCE_PLACES]
