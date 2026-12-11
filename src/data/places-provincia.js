// Lugares del resto de la provincia. Textos propios (borrador pendiente de revisión por David), comprobados con el
// artículo de Wikipedia que se cita en cada uno. coords: [lon, lat] de Wikipedia o de OpenStreetMap.
const wiki = (page) => `https://es.wikipedia.org/wiki/${page}`

export const PROVINCE_PLACES = [
  // ── Cabo de Gata-Níjar ─────────────────────────────────────────────
  {
    id: 'faro-cabo-gata',
    art: 'faro',
    category: 'naturaleza',
    coords: [-2.19292, 36.72164],
    name: { es: 'Faro de Cabo de Gata', en: 'Cabo de Gata lighthouse' },
    epoch: { es: 'Desde 1863', en: 'Since 1863' },
    text: {
      es: [
        'En la punta más al sur del cabo, donde la sierra volcánica cae al mar, se levanta desde 1863 un faro blanco de 18 metros. Su luz, a más de 50 metros sobre el agua, se ve desde unas 30 millas.',
        'Se construyó sobre un fuerte anterior, el castillo de San Francisco de Paula (1738). Durante la guerra civil, en 1937, lo pintaron con colores de camuflaje.',
      ],
      en: [
        'At the southern tip of the cape, where the volcanic range drops into the sea, a white 18-metre lighthouse has stood since 1863. Its light, more than 50 metres above the water, can be seen from about 30 miles away.',
        'It was built on top of an earlier fort, the castle of San Francisco de Paula (1738). During the Civil War, in 1937, it was painted in camouflage colours.',
      ],
    },
    fact: {
      es: 'Delante asoman las rocas del arrecife de las Sirenas. En estas costas se vieron algunas de las últimas focas monje de la península, hasta los años sesenta.',
      en: 'In front of it rise the rocks of the Mermaids\' Reef. Some of the last monk seals in mainland Spain were seen on this coast, until the 1960s.',
    },
    source: wiki('Faro_del_Cabo_de_Gata'),
  },
  {
    id: 'salinas',
    art: 'salinas',
    category: 'naturaleza',
    coords: [-2.2238, 36.7679],
    name: { es: 'Salinas de Cabo de Gata', en: 'Cabo de Gata salt flats' },
    epoch: { es: 'Explotadas desde el siglo XV', en: 'Worked since the 15th century' },
    text: {
      es: [
        'Detrás de una barrera de dunas de 200 a 400 metros hay una antigua albufera convertida en salinas. Ya en época romana había aquí una industria de salazones, y hay documentos de la explotación de la sal desde el siglo XV.',
        'A principios del siglo XX llegaron a dar unas 30 000 toneladas de sal al año; buena parte iba a Islandia para conservar el bacalao. En 1907 se levantó un pequeño barrio para los trabajadores, con su iglesia.',
      ],
      en: [
        'Behind a barrier of dunes 200 to 400 metres wide lies an old lagoon turned into salt pans. In Roman times there was already a fish-salting industry here, and salt production is documented from the 15th century.',
        'In the 20th century they produced around 30,000 tonnes of salt a year, much of it sent to Iceland to preserve cod. In 1907 a small village with its own church was built for the workers.',
      ],
    },
    fact: {
      es: 'Es un humedal protegido por el convenio Ramsar desde 1990 y una parada de descanso para muchas aves migratorias.',
      en: 'It has been a Ramsar-protected wetland since 1990 and a resting stop for many migrating birds.',
    },
    source: wiki('Salinas_de_Cabo_de_Gata'),
  },
  {
    id: 'monsul',
    art: 'monsul',
    category: 'naturaleza',
    coords: [-2.14552, 36.73086],
    name: { es: 'Playa de Mónsul', en: 'Mónsul beach' },
    epoch: { es: 'Paisaje volcánico', en: 'Volcanic landscape' },
    text: {
      es: [
        'A unos 4 km de San José, Mónsul es una de las playas más queridas de Almería. Su gran duna de arena y la «Peineta», una roca volcánica con forma de ola a punto de romper, la hacen inconfundible.',
        'Aquí se han rodado muchas películas. La escena más famosa es la de «Indiana Jones y la última cruzada», en la que Sean Connery espanta a las gaviotas con un paraguas para derribar un avión.',
      ],
      en: [
        'About 4 km from San José, Mónsul is one of Almería\'s best-loved beaches. Its large sand dune and the "Peineta", a volcanic rock shaped like a breaking wave, make it unmistakable.',
        'Many films have been shot here. The most famous scene is from "Indiana Jones and the Last Crusade", where Sean Connery scares the seagulls with an umbrella to bring down a plane.',
      ],
    },
    fact: {
      es: 'En julio y agosto el acceso en coche se limita: se puede llegar en autobús desde San José, a pie o en bici.',
      en: 'In July and August car access is limited: you can get there by bus from San José, on foot or by bike.',
    },
    source: wiki('Ensenada_de_Mónsul'),
  },
  {
    id: 'genoveses',
    art: 'genoveses',
    category: 'naturaleza',
    coords: [-2.11972, 36.74389],
    name: { es: 'Playa de los Genoveses', en: 'Los Genoveses beach' },
    epoch: { es: 'Desembarco de 1147', en: 'Landing of 1147' },
    text: {
      es: [
        'Una bahía amplia, sin edificios ni carreteras asfaltadas, con arena dorada y pequeñas dunas entre pitas y chumberas. Está a unos 3 km de San José, dentro del parque natural.',
        'Su nombre recuerda a la flota genovesa que fondeó aquí en 1147 para ayudar a Alfonso VII a conquistar Almería. Siglos después, en 1571, se reunió en esta costa parte de la armada que lucharía en Lepanto.',
      ],
      en: [
        'A wide bay with no buildings or tarmac roads, golden sand and small dunes among agaves and prickly pears. It lies about 3 km from San José, inside the natural park.',
        'Its name recalls the Genoese fleet that anchored here in 1147 to help Alfonso VII conquer Almería. Centuries later, in 1571, part of the fleet that would fight at Lepanto gathered on this coast.',
      ],
    },
    fact: {
      es: 'Un sendero recorre la playa de punta a punta, del cerro Ave María al Morrón de los Genoveses, con vistas de toda la costa.',
      en: 'A footpath runs the length of the beach, from Ave María hill to the Morrón de los Genoveses, with views of the whole coast.',
    },
    source: wiki('Playa_de_los_Genoveses'),
  },
  {
    id: 'rodalquilar',
    art: 'rodalquilar',
    category: 'historia',
    coords: [-2.04167, 36.84667],
    name: { es: 'Rodalquilar y sus minas de oro', en: 'Rodalquilar and its gold mines' },
    epoch: { es: 'Fiebre del oro, 1880–1990', en: 'Gold rush, 1880–1990' },
    text: {
      es: [
        'En este valle volcánico hubo una fiebre del oro que duró más de un siglo, desde la década de 1880 hasta la de 1990. En total se sacaron unos 5000 kilos de oro; solo el «filón 340» dio 1000 kilos en poco más de dos años.',
        'Hoy el pueblo, de menos de 200 habitantes, conserva las ruinas de la planta de tratamiento, un anfiteatro levantado en 2005 sobre los restos de la planta de los ingleses y el jardín botánico El Albardinar.',
      ],
      en: [
        'This volcanic valley had a gold rush that lasted over a century, from the 1880s to the 1990s. In all, around 5,000 kg of gold were mined; the "Lode 340" alone yielded 1,000 kg in just over two years.',
        'Today the village, with fewer than 200 people, keeps the ruins of the processing plant, an amphitheatre built in 2005 on the remains of the English plant, and the El Albardinar botanical garden.',
      ],
    },
    fact: {
      es: 'Aquí se descubrió un mineral que lleva el nombre del pueblo: la rodalquilarita.',
      en: 'A mineral named after the village was discovered here: rodalquilarite.',
    },
    source: wiki('Rodalquilar'),
  },
  {
    id: 'isleta-moro',
    art: 'isleta-moro',
    category: 'pueblo',
    coords: [-2.05233, 36.81436],
    name: { es: 'La Isleta del Moro', en: 'La Isleta del Moro' },
    epoch: { es: 'Pueblo de pescadores', en: 'Fishing village' },
    text: {
      es: [
        'Un pueblecito blanco de unos 200 vecinos junto a un islote, dentro del parque natural. Su nombre viene de un antiguo refugio de piratas berberiscos: se dice que el caudillo Mohamed Arráez bautizó así el islote de enfrente.',
        'Vive sobre todo del turismo, el buceo y el senderismo, y todavía de un poco de pesca. Hacia Rodalquilar está el mirador de la Amatista, sobre un acantilado.',
      ],
      en: [
        'A small white village of about 200 people beside an islet, inside the natural park. Its name comes from an old Barbary pirate hideout: the chieftain Mohamed Arráez is said to have named the islet opposite.',
        'It lives mainly from tourism, diving and hiking, and still a little fishing. On the way to Rodalquilar is the Amatista viewpoint, on top of a cliff.',
      ],
    },
    fact: {
      es: 'Aquí se rodaron escenas de «Terminator: Destino oscuro» (2018) y de la serie «Veneno» (2020).',
      en: 'Scenes from "Terminator: Dark Fate" (2018) and the series "Veneno" (2020) were filmed here.',
    },
    source: wiki('La_Isleta_del_Moro'),
  },
  {
    id: 'cala-san-pedro',
    art: 'cala-san-pedro',
    category: 'naturaleza',
    coords: [-1.97861, 36.90444],
    name: { es: 'Cala de San Pedro', en: 'San Pedro cove' },
    epoch: { es: 'Solo a pie o en barco', en: 'Only on foot or by boat' },
    text: {
      es: [
        'Una cala escondida a unos 4 km de Las Negras, sin carretera. Se llega andando por un sendero de unos 40 minutos entre cerros volcánicos, o en barca desde Las Negras.',
        'Su vegetación es casi subtropical, algo raro en una costa tan seca como esta.',
      ],
      en: [
        'A hidden cove about 4 km from Las Negras, with no road. You reach it on a footpath of about 40 minutes through volcanic hills, or by boat from Las Negras.',
        'It has almost subtropical vegetation, something rare on such a dry coast.',
      ],
    },
    fact: {
      es: 'Es una de las pocas playas de Almería a las que no se puede llegar en coche.',
      en: 'It is one of the few beaches in Almería that cannot be reached by car.',
    },
    source: wiki('Cala_de_San_Pedro_(Níjar)'),
  },
  {
    id: 'nijar',
    art: 'nijar',
    category: 'pueblo',
    coords: [-2.20667, 36.96583],
    name: { es: 'Níjar', en: 'Níjar' },
    epoch: { es: 'Tomado en 1489', en: 'Taken in 1489' },
    text: {
      es: [
        'Un pueblo blanco colgado de la sierra Alhamilla, cabeza de un municipio enorme que llega hasta el mar en Cabo de Gata. Pasó a Castilla en 1489, en la campaña de los Reyes Católicos para tomar Almería.',
        'Es el municipio más artesano de la provincia: sus talleres de alfarería y sus jarapas, las alfombras tejidas con tiras de tela, son famosos. Juan Goytisolo lo retrató en su libro de viajes «Campos de Níjar».',
      ],
      en: [
        'A white village hanging from the Sierra Alhamilla, the seat of a huge municipality that reaches the sea at Cabo de Gata. It passed to Castile in 1489, in the Catholic Monarchs\' campaign to take Almería.',
        'It is the province\'s great craft town: its pottery workshops and its "jarapas", rugs woven from strips of cloth, are famous. Juan Goytisolo portrayed it in his travel book "Campos de Níjar".',
      ],
    },
    fact: {
      es: 'Un crimen de 1928 en el Cortijo del Fraile, en este municipio, inspiró «Bodas de sangre» de Federico García Lorca.',
      en: 'A 1928 crime at the Cortijo del Fraile, in this municipality, inspired Federico García Lorca\'s "Blood Wedding".',
    },
    source: wiki('Níjar'),
  },
  {
    id: 'san-jose',
    category: 'pueblo',
    coords: [-2.1105, 36.7602],
    name: { es: 'San José', en: 'San José' },
    epoch: { es: 'Fuerte de 1733', en: 'Fort of 1733' },
    text: {
      es: [
        'El pueblo toma su nombre de un fuerte construido entre 1733 y 1735 para defender la ensenada, con tres baterías de cañones. Lo desartillaron en la guerra de la Independencia, y sobre sus restos se levantó en los años sesenta un cuartel de la Guardia Civil.',
        'Antiguo pueblo de pescadores, hoy vive del turismo y tiene puerto deportivo. Es la puerta de entrada a las playas vírgenes del parque, como Los Genoveses y Mónsul, a unos 3 km por camino.',
      ],
      en: [
        'The village takes its name from a fort built between 1733 and 1735 to guard the bay, with three gun batteries. It was disarmed in the Peninsular War, and a Civil Guard barracks was built on its remains in the 1960s.',
        'Once a fishing village, it now lives from tourism and has a marina. It is the gateway to the park\'s unspoilt beaches, such as Los Genoveses and Mónsul, about 3 km away by track.',
      ],
    },
    fact: {
      es: 'Tiene vecinos de muchos países: después de los españoles, el grupo más grande es el de los italianos.',
      en: 'Its residents come from many countries: after the Spanish, the largest group is Italian.',
    },
    source: wiki('San_José_(Almería)'),
  },
  {
    id: 'vela-blanca',
    art: 'vela-blanca',
    category: 'monumento',
    coords: [-2.17, 36.7246],
    name: { es: 'Torre de la Vela Blanca', en: 'Vela Blanca tower' },
    epoch: { es: 'Siglo XVI', en: '16th century' },
    text: {
      es: [
        'Sobre un domo volcánico frente al mar se alza esta almenara, una torre para hacer señales de fuego y avisar de la llegada de barcos enemigos. En el mismo lugar ya hubo una torre árabe al menos desde el siglo XII.',
        'En 1544 se propuso una torre nueva, pero los piratas berberiscos la destruyeron poco después. Se rehízo en 1593 y se reparó en 1764 como torre de señales. Es bien de interés cultural desde 1993.',
      ],
      en: [
        'On a volcanic dome facing the sea stands this watchtower, used to light signal fires and warn of approaching enemy ships. There was already an Arab tower on the same spot at least from the 12th century.',
        'A new tower was proposed in 1544, but Barbary pirates destroyed it soon after. It was rebuilt in 1593 and repaired in 1764 as a signal tower. It has been a protected monument since 1993.',
      ],
    },
    fact: {
      es: 'Es maciza hasta la mitad: su única sala está arriba y se entra por una puerta pequeña a bastante altura.',
      en: 'It is solid up to half its height: its only room is at the top, reached through a small door set high up.',
    },
    source: wiki('Torre_de_la_Vela_Blanca'),
  },

  // ── Levante ─────────────────────────────────────────────
  {
    id: 'mojacar',
    art: 'mojacar',
    category: 'pueblo',
    coords: [-1.8506, 37.1406],
    name: { es: 'Mojácar', en: 'Mojácar' },
    epoch: { es: 'Entregada en 1488', en: 'Surrendered in 1488' },
    text: {
      es: [
        'Un pueblo de casas blancas escalonadas en lo alto de un cerro, mirando al mar. Fue frontera del reino nazarí de Granada y se entregó a los Reyes Católicos el 13 de junio de 1488; cada año unas fiestas de Moros y Cristianos recuerdan aquel pacto.',
        'A mediados del siglo XX el pintor Jesús de Perceval unió el indalo a Mojácar, y desde entonces la figura es símbolo de toda Almería. En 1966 se inauguró el Parador en la playa y el pueblo se fue volcando en el turismo.',
      ],
      en: [
        'A village of white houses stepped up a hilltop, looking out to sea. It was on the frontier of the Nasrid kingdom of Granada and surrendered to the Catholic Monarchs on 13 June 1488; every year a Moors and Christians festival recalls that pact.',
        'In the mid-20th century the painter Jesús de Perceval linked the indalo to Mojácar, and since then the figure has been a symbol of all Almería. In 1966 the Parador opened on the beach and the village turned towards tourism.',
      ],
    },
    fact: {
      es: 'Forma parte de la red de «Los pueblos más bonitos de España» desde 2013.',
      en: 'It has been part of the "Most Beautiful Villages in Spain" network since 2013.',
    },
    source: wiki('Mojácar'),
  },
  {
    id: 'vera',
    category: 'pueblo',
    coords: [-1.8678, 37.2475],
    name: { es: 'Vera', en: 'Vera' },
    epoch: { es: 'Reconstruida tras 1518', en: 'Rebuilt after 1518' },
    text: {
      es: [
        'La Vera musulmana estaba en lo alto del cerro del Espíritu Santo, amurallada y con mezquita mayor. Se rindió a Fernando el Católico el 10 de junio de 1488, durante la guerra de Granada.',
        'La noche del 9 de noviembre de 1518 un terremoto muy violento mató a unas 150 personas y arrasó el pueblo. Se volvió a levantar en el llano, y el cerro pasó a llamarse Vera la Vieja.',
      ],
      en: [
        'Muslim Vera stood on top of Espíritu Santo hill, walled and with a great mosque. It surrendered to Ferdinand the Catholic on 10 June 1488, during the Granada War.',
        'On the night of 9 November 1518 a very violent earthquake killed about 150 people and destroyed the town. It was rebuilt on the plain, and the hill became known as Vera la Vieja ("Old Vera").',
      ],
    },
    fact: {
      es: 'En su costa están los humedales de la laguna de Puerto Rey y el salar de los Canos.',
      en: 'Its coast has the wetlands of the Puerto Rey lagoon and the Los Canos salt marsh.',
    },
    source: wiki('Vera_(Almería)'),
  },
  {
    id: 'geoda-pulpi',
    art: 'geoda',
    category: 'naturaleza',
    coords: [-1.702, 37.3817],
    name: { es: 'Geoda de Pulpí', en: 'Pulpí geode' },
    epoch: { es: 'Descubierta en 1999', en: 'Discovered in 1999' },
    text: {
      es: [
        'Dentro de Mina Rica, una antigua mina de hierro, plomo y plata, a 60 metros bajo tierra, hay un hueco de 8 metros de largo forrado por completo de cristales de yeso transparentes de hasta 2 metros. Es la geoda más grande descubierta en el mundo.',
        'La encontraron miembros del Grupo Mineralogista de Madrid en diciembre de 1999. Se formó en dos fases: primero el agua disolvió la roca y abrió la cavidad; después, aguas calientes ligadas al antiguo volcanismo de Cabo de Gata hicieron crecer los cristales.',
      ],
      en: [
        'Inside Mina Rica, an old iron, lead and silver mine, 60 metres underground, there is an 8-metre hollow completely lined with transparent gypsum crystals up to 2 metres long. It is the largest geode ever discovered.',
        'Members of the Madrid Mineralogist Group found it in December 1999. It formed in two stages: first water dissolved the rock and opened the cavity; then hot water linked to the ancient volcanism of Cabo de Gata made the crystals grow.',
      ],
    },
    fact: {
      es: 'Cabrían unas diez personas dentro: mide unos 10,7 m³ (8 × 1,8 × 1,7 metros).',
      en: 'About ten people could fit inside: it measures some 10.7 m³ (8 × 1.8 × 1.7 metres).',
    },
    source: wiki('Geoda_de_Pulpí'),
  },
  {
    id: 'villaricos',
    art: 'villaricos',
    category: 'historia',
    coords: [-1.7711, 37.248],
    name: { es: 'Villaricos, la antigua Baria', en: 'Villaricos, ancient Baria' },
    epoch: { es: 'Desde el siglo VII a. C.', en: 'From the 7th century BC' },
    text: {
      es: [
        'Junto a la desembocadura del Almanzora estuvo Baria, fundada por los fenicios hacia el siglo VII a. C.: la ciudad fenicia más oriental de Andalucía. Con Roma fue municipio de derecho latino, y la habitaron durante catorce siglos.',
        'Sus yacimientos guardan la ciudad fenicia, la romana, una gran necrópolis y la zona industrial de salazones de pescado junto a la costa.',
      ],
      en: [
        'By the mouth of the Almanzora stood Baria, founded by the Phoenicians around the 7th century BC: the easternmost Phoenician city in Andalusia. Under Rome it became a municipality with Latin rights, and it was inhabited for fourteen centuries.',
        'Its sites preserve the Phoenician town, the Roman town, a large necropolis and the fish-salting works by the shore.',
      ],
    },
    fact: {
      es: 'Aún en el siglo II a. C., ya con Roma, aquí se seguía hablando fenicio y enterrando a los muertos a la manera púnica.',
      en: 'Even in the 2nd century BC, under Rome, people here still spoke Phoenician and buried their dead in the Punic way.',
    },
    source: wiki('Villaricos'),
  },
  {
    id: 'huercal-overa',
    category: 'pueblo',
    coords: [-1.9435, 37.3899],
    name: { es: 'Huércal-Overa', en: 'Huércal-Overa' },
    epoch: { es: 'Valle del Almanzora', en: 'Almanzora valley' },
    text: {
      es: [
        'Capital de comarca en el valle del Almanzora, junto a la frontera con Murcia. Su término reúne casi cuarenta núcleos de población repartidos por el campo.',
        'Su Semana Santa fue la primera de la provincia declarada de Interés Turístico, en 1983. En sus procesiones salen imágenes de escultores como Salzillo.',
      ],
      en: [
        'A district capital in the Almanzora valley, next to the border with Murcia. Its municipality has almost forty settlements scattered across the countryside.',
        'Its Holy Week was the first in the province to be declared of Tourist Interest, in 1983. Its processions carry figures by sculptors such as Salzillo.',
      ],
    },
    fact: {
      es: 'Cada 27 de febrero el pueblo celebra el Día del Cura Valera.',
      en: 'Every 27 February the town celebrates Father Valera Day.',
    },
    source: wiki('Huércal-Overa'),
  },

  // ── Tabernas ─────────────────────────────────────────────
  {
    id: 'desierto-tabernas',
    art: 'desierto',
    category: 'cine',
    coords: [-2.45, 37.0],
    name: { es: 'Desierto de Tabernas', en: 'Tabernas Desert' },
    epoch: { es: 'Rodajes desde los años 60', en: 'Filming since the 1960s' },
    text: {
      es: [
        'Entre la sierra de los Filabres y sierra Alhamilla, que lo aíslan de la humedad del mar, se extiende el único desierto de Europa en sentido estricto. Llueve poco y de golpe, y el agua ha tallado en las margas un laberinto de cárcavas y ramblas: los «badlands».',
        'Desde los años sesenta se han rodado aquí miles de películas y anuncios, sobre todo «westerns»: por eso lo llaman el Hollywood europeo. Por sus ramblas han pasado Sergio Leone, Clint Eastwood, Steven Spielberg o Sean Connery.',
      ],
      en: [
        'Between the Filabres and Alhamilla ranges, which cut it off from the sea\'s moisture, lies the only true desert in Europe. Rain is rare and comes in bursts, and the water has carved the marls into a maze of gullies and dry riverbeds: the "badlands".',
        'Since the 1960s thousands of films and commercials have been shot here, especially westerns, which is why it is called the European Hollywood. Sergio Leone, Clint Eastwood, Steven Spielberg and Sean Connery all worked here.',
      ],
    },
    fact: {
      es: 'En 2020 la Academia de Cine Europeo lo nombró Tesoro de la Cultura Cinematográfica Europea.',
      en: 'In 2020 the European Film Academy named it a Treasure of European Film Culture.',
    },
    source: wiki('Desierto_de_Tabernas'),
  },
  {
    id: 'castillo-tabernas',
    art: 'castillo-tabernas',
    category: 'monumento',
    coords: [-2.39394, 37.05182],
    name: { es: 'Castillo de Tabernas', en: 'Tabernas castle' },
    epoch: { es: 'Siglo XI', en: '11th century' },
    text: {
      es: [
        'En lo alto de un cerro junto al pueblo quedan los restos de esta alcazaba árabe, que en época nazarí fue la segunda más importante de la provincia. Fue el alcázar de El Zagal, el penúltimo rey nazarí.',
        'Se entregó a los Reyes Católicos en 1489. En diciembre de ese año los reyes durmieron aquí unos días, y desde aquí salió Fernando para tomar Almería; en el castillo se firmaron las Capitulaciones de Almería.',
      ],
      en: [
        'On top of a hill next to the village stand the remains of this Arab fortress, which in Nasrid times was the second most important in the province. It was the stronghold of El Zagal, the second-to-last Nasrid king.',
        'It was handed to the Catholic Monarchs in 1489. That December the monarchs stayed here for a few days, and Ferdinand set out from here to take Almería; the Capitulations of Almería were signed in the castle.',
      ],
    },
    fact: {
      es: 'Al rodar «Patton» en los años setenta se derribó una de sus puertas, y así apareció a sus pies una necrópolis árabe.',
      en: 'When "Patton" was filmed here in the 1970s one of its gates was knocked down, revealing an Arab burial ground at its foot.',
    },
    source: wiki('Castillo_de_Tabernas'),
  },
  {
    id: 'plataforma-solar',
    art: 'plataforma-solar',
    category: 'cultura',
    coords: [-2.35833, 37.09167],
    name: { es: 'Plataforma Solar de Almería', en: 'Almería Solar Platform' },
    epoch: { es: 'Desde 1981', en: 'Since 1981' },
    text: {
      es: [
        'Tras la crisis del petróleo de 1973, varios países buscaron en el sol una alternativa. Eligieron este llano entre los Filabres y Alhamilla por su sol, su poca lluvia y su protección del viento, y en 1981 se inauguró la Plataforma para demostrar que se podía producir electricidad concentrando la luz solar.',
        'Hoy depende del CIEMAT y es el mayor centro de investigación de energía solar de Europa. Se puede visitar con guía.',
      ],
      en: [
        'After the 1973 oil crisis, several countries looked to the sun for an alternative. They chose this plain between the Filabres and Alhamilla for its sunshine, low rainfall and shelter from the wind, and in 1981 the Platform opened to show that electricity could be produced by concentrating sunlight.',
        'Today it belongs to CIEMAT and is the largest solar energy research centre in Europe. Guided visits are available.',
      ],
    },
    fact: {
      es: 'Empezó como proyecto de nueve países con la Agencia Internacional de la Energía; desde 1999 lo dirige solo España.',
      en: 'It began as a nine-country project led by the International Energy Agency; since 1999 Spain has run it alone.',
    },
    source: wiki('Plataforma_Solar_de_Almería'),
  },

  // ── Los Vélez ─────────────────────────────────────────────
  {
    id: 'velez-blanco',
    art: 'castillo-velez',
    category: 'monumento',
    coords: [-2.09842, 37.69102],
    name: { es: 'Castillo de Vélez-Blanco', en: 'Vélez-Blanco castle' },
    epoch: { es: '1506–1515', en: '1506–1515' },
    text: {
      es: [
        'Pedro Fajardo, primer marqués de los Vélez, levantó este castillo-palacio entre 1506 y 1515 sobre una antigua alcazaba. Como estaba prohibido construir fortalezas nuevas, alegó que solo estaba reformando la vieja.',
        'Empezó siendo gótico y acabó siendo una de las joyas del primer Renacimiento español, con arquitectos italianos y canteros vascos. Costó 80 000 ducados.',
      ],
      en: [
        'Pedro Fajardo, first Marquis of los Vélez, built this castle-palace between 1506 and 1515 on top of an old fortress. As building new fortresses was forbidden, he claimed he was only restoring the old one.',
        'It began as a Gothic building and ended up as one of the jewels of the early Spanish Renaissance, with Italian architects and Basque stonemasons. It cost 80,000 ducats.',
      ],
    },
    fact: {
      es: 'Su patio de mármol se vendió en 1904 y hoy está montado en el Museo Metropolitano de Nueva York.',
      en: 'Its marble courtyard was sold in 1904 and is now installed in the Metropolitan Museum in New York.',
    },
    source: wiki('Castillo_de_Vélez-Blanco'),
  },
  {
    id: 'letreros',
    art: 'letreros',
    category: 'historia',
    coords: [-2.09591, 37.67583],
    name: { es: 'Cueva de los Letreros', en: 'Cueva de los Letreros' },
    epoch: { es: 'Neolítico final · Edad del Cobre', en: 'Late Neolithic · Copper Age' },
    text: {
      es: [
        'En un abrigo de la sierra del Maimón, de 25 metros de ancho, hay siete paneles de pinturas prehistóricas. Entre ellas está el indalo original: una figura humana con los brazos abiertos y un arco sobre las manos, que hoy es el símbolo de Almería.',
        'Junto a él aparecen el «Brujo» o «Hechicero», ciervos, cabras, soles y escenas de danza. Forma parte del arte rupestre del arco mediterráneo, Patrimonio de la Humanidad desde 1998.',
      ],
      en: [
        'In a 25-metre-wide rock shelter in the Maimón range there are seven panels of prehistoric paintings. Among them is the original indalo: a human figure with open arms and an arc over its hands, now the symbol of Almería.',
        'Next to it are the "Sorcerer", deer, goats, suns and dancing scenes. It is part of the rock art of the Mediterranean Basin, a World Heritage Site since 1998.',
      ],
    },
    fact: {
      es: 'El nombre de este mapa, Indalo, viene de esta figura.',
      en: 'This map is named Indalo after this figure.',
    },
    source: wiki('Cueva_de_los_Letreros'),
  },
  {
    id: 'sierra-maria',
    art: 'sierra-maria',
    category: 'naturaleza',
    coords: [-2.132, 37.7075],
    name: { es: 'Sierra de María-Los Vélez', en: 'Sierra de María-Los Vélez' },
    epoch: { es: 'Parque natural desde 1987', en: 'Natural park since 1987' },
    text: {
      es: [
        'Al norte de la provincia, la Almería seca se vuelve de montaña: pinares, inviernos fríos y nevadas frecuentes. El parque natural, de unas 22 500 hectáreas, sube hasta los 2045 metros.',
        'Es una sierra caliza con muchas formas kársticas, grietas y quebradas, y con bosques de pino laricio autóctono junto a repoblaciones de pino carrasco.',
      ],
      en: [
        'In the north of the province, dry Almería turns into mountains: pine forests, cold winters and frequent snow. The natural park, about 22,500 hectares, rises to 2,045 metres.',
        'It is a limestone range with many karst features, cracks and ravines, and forests of native black pine alongside planted Aleppo pine.',
      ],
    },
    fact: {
      es: 'El centro de visitantes está en un antiguo almacén de trigo de Vélez-Blanco.',
      en: 'The visitor centre is in an old wheat store in Vélez-Blanco.',
    },
    source: wiki('Parque_natural_de_Sierra_María-Los_Vélez'),
  },

  // ── Filabres y Almanzora ─────────────────────────────────────────────
  {
    id: 'calar-alto',
    art: 'calar-alto',
    category: 'cultura',
    coords: [-2.5461, 37.2236],
    name: { es: 'Observatorio de Calar Alto', en: 'Calar Alto Observatory' },
    epoch: { es: 'Desde 1975', en: 'Since 1975' },
    text: {
      es: [
        'En una meseta a 2168 metros, en lo alto de la sierra de los Filabres, está el mayor observatorio astronómico de la Europa continental. Nació en 1973 de un acuerdo entre España y Alemania y se inauguró en julio de 1975.',
        'Desde 2019 es 100 % español (lo gestionan el CSIC y la Junta de Andalucía) y se llama Centro Astronómico Hispano en Andalucía.',
      ],
      en: [
        'On a plateau at 2,168 metres, high in the Filabres range, stands the largest astronomical observatory in continental Europe. It was born in 1973 from an agreement between Spain and Germany and opened in July 1975.',
        'Since 2019 it has been fully Spanish (run by CSIC and the Andalusian government) under the name Centro Astronómico Hispano en Andalucía.',
      ],
    },
    fact: {
      es: 'Su telescopio de 3,5 metros es el mayor de la Europa continental.',
      en: 'Its 3.5-metre telescope is the largest in continental Europe.',
    },
    source: wiki('Observatorio_de_Calar_Alto'),
  },
  {
    id: 'macael',
    art: 'marmol',
    category: 'pueblo',
    coords: [-2.3, 37.3333],
    name: { es: 'Macael y el mármol', en: 'Macael and its marble' },
    epoch: { es: 'Canteras desde los fenicios', en: 'Quarries since the Phoenicians' },
    text: {
      es: [
        'En la cara norte de la sierra de los Filabres, las canteras de Macael abren la montaña en escalones de mármol blanco. Ya los fenicios lo usaban para sus sarcófagos.',
        'En época andalusí su mármol fue muy famoso: con él se hicieron obras de la Alcazaba de Almería y el Patio de los Leones de la Alhambra.',
      ],
      en: [
        'On the north face of the Filabres range, the Macael quarries cut the mountain into steps of white marble. The Phoenicians already used it for their sarcophagi.',
        'In Andalusí times its marble was famous: it went into works at the Alcazaba of Almería and the Court of the Lions in the Alhambra.',
      ],
    },
    fact: {
      es: 'Se rindió a los Reyes Católicos en 1489, cuando estos tomaron Baza.',
      en: 'It surrendered to the Catholic Monarchs in 1489, when they took Baza.',
    },
    source: wiki('Macael'),
  },
  {
    id: 'purchena',
    art: 'purchena-alcazaba',
    category: 'historia',
    coords: [-2.36056, 37.34806],
    name: { es: 'Purchena', en: 'Purchena' },
    epoch: { es: 'Juegos de 1569', en: 'Games of 1569' },
    text: {
      es: [
        'Sobre el pueblo, en un cerro de roca, se alza la alcazaba que los árabes llamaron Hisn Burxana. Fue durante siglos el centro del Alto Almanzora y pasó a manos cristianas en 1489.',
        'En 1569, en plena rebelión morisca, Aben Humeya, rey de los moriscos, organizó aquí unos juegos y fiestas que recuerdan a los Juegos Olímpicos. Los contó el cronista Ginés Pérez de Hita.',
      ],
      en: [
        'Above the village, on a rocky hill, stands the fortress the Arabs called Hisn Burxana. For centuries it was the heart of the Upper Almanzora, and it passed into Christian hands in 1489.',
        'In 1569, during the Morisco revolt, Aben Humeya, king of the Moriscos, held games and festivities here reminiscent of the Olympic Games. The chronicler Ginés Pérez de Hita described them.',
      ],
    },
    fact: {
      es: 'Hoy se vuelven a celebrar los Juegos Moriscos de Aben Humeya, declarados de Interés Turístico de Andalucía.',
      en: 'The Morisco Games of Aben Humeya are celebrated again today, declared of Tourist Interest in Andalusia.',
    },
    source: wiki('Purchena'),
  },
  {
    id: 'seron',
    category: 'pueblo',
    coords: [-2.53953, 37.35197],
    name: { es: 'Serón', en: 'Serón' },
    epoch: { es: 'Castillo nazarí del siglo XIII', en: '13th-century Nasrid castle' },
    text: {
      es: [
        'Un pueblo de callejas empinadas, de trazado nazarí, a los pies de un castillo del siglo XIII. Fue un punto clave en las guerras moriscas del siglo XVI.',
        'Desde el siglo XIX vivió de las minas de hierro de la sierra de los Filabres, explotadas sobre todo por compañías inglesas. En los años cincuenta se levantó el poblado minero de Las Menas, que funcionó hasta el cierre de las minas en 1968.',
      ],
      en: [
        'A village of steep Nasrid-era lanes at the foot of a 13th-century castle. It was a key point in the 16th-century Morisco wars.',
        'From the 19th century it lived off the iron mines of the Filabres range, worked mostly by English companies. In the 1950s the mining village of Las Menas was built; it ran until the mines closed in 1968.',
      ],
    },
    fact: {
      es: 'En su término está la encina de la Peana, declarada monumento natural de Andalucía.',
      en: 'Its land includes the Peana holm oak, declared a natural monument of Andalusia.',
    },
    source: wiki('Serón'),
  },
  {
    id: 'albox',
    category: 'pueblo',
    coords: [-2.14583, 37.38797],
    name: { es: 'Albox', en: 'Albox' },
    epoch: { es: 'Santuario desde 1716', en: 'Sanctuary since 1716' },
    text: {
      es: [
        'Un pueblo grande del valle del Almanzora, de origen árabe; según algunas fuentes, su nombre significa «la torre». Ha sufrido muchas riadas de su rambla: la última grande fue en 1973.',
        'En 1716 dos sacerdotes del pueblo fundaron una ermita en el monte Roel, en la sierra de las Estancias, que acabó convertida en el gran santuario de la Virgen del Saliente.',
      ],
      en: [
        'A large town in the Almanzora valley, of Arab origin; some sources say its name means "the tower". It has suffered many floods from its dry riverbed: the last big one was in 1973.',
        'In 1716 two local priests founded a hermitage on Mount Roel, in the Estancias range, which grew into the great sanctuary of the Virgin of El Saliente.',
      ],
    },
    fact: {
      es: 'La luz eléctrica llegó a sus calles el 8 de enero de 1914; antes se alumbraban con faroles.',
      en: 'Electric street lighting arrived on 8 January 1914; before that its streets were lit by lanterns.',
    },
    source: wiki('Albox'),
  },

  // ── Sorbas ─────────────────────────────────────────────
  {
    id: 'karst-sorbas',
    art: 'karst',
    category: 'naturaleza',
    coords: [-2.10738, 37.09204],
    name: { es: 'Karst en Yesos de Sorbas', en: 'Sorbas Gypsum Karst' },
    epoch: { es: 'Paraje natural desde 1989', en: 'Protected since 1989' },
    text: {
      es: [
        'Al sur de Sorbas, el río Aguas ha excavado en un gran depósito de yeso un mundo de cuevas, cañones, dolinas y geodas. El yeso se disuelve muy deprisa, así que estos paisajes suelen durar poco y casi siempre están muy deteriorados.',
        'Aquí, gracias a lo poco que llueve, el proceso va mucho más lento, y por eso es uno de los karst de yeso mejor conservados. Se puede visitar por fuera o entrar en sus cuevas en excursiones guiadas.',
      ],
      en: [
        'South of Sorbas, the river Aguas has carved a world of caves, canyons, sinkholes and geodes into a large gypsum deposit. Gypsum dissolves very quickly, so landscapes like this tend to be short-lived and are usually badly degraded.',
        'Here, thanks to the low rainfall, the process is much slower, which is why it is one of the best-preserved gypsum karsts. You can explore it on the surface or go into its caves on guided tours.',
      ],
    },
    fact: {
      es: 'En el centro de visitantes de los Yesares, en Sorbas, hay una réplica de cueva hecha con cristales de yeso.',
      en: 'The Los Yesares visitor centre in Sorbas has a replica cave made of gypsum crystals.',
    },
    source: wiki('Karst_en_yesos_de_Sorbas'),
  },
  {
    id: 'sorbas',
    category: 'pueblo',
    coords: [-2.12392, 37.0982],
    name: { es: 'Sorbas', en: 'Sorbas' },
    epoch: { es: 'Casas colgadas', en: 'Hanging houses' },
    text: {
      es: [
        'Sus casas se asoman al borde del barranco del Afa como las casas colgadas de Cuenca; por eso la llaman la «Cuenca chica». El nombre aparece ya en mapas del siglo XI como Surba.',
        'Fue señorío de los duques de Alba, cuya casa-palacio del siglo XVIII sigue en la plaza, junto a la iglesia y el Ayuntamiento.',
      ],
      en: [
        'Its houses lean over the edge of the Afa ravine like the hanging houses of Cuenca, which is why it is called "Little Cuenca". The name already appears on 11th-century maps as Surba.',
        'It was a lordship of the Dukes of Alba, whose 18th-century palace still stands on the square next to the church and the town hall.',
      ],
    },
    fact: {
      es: 'Sus alfareros siguen cociendo el barro en un horno tradicional de leña de dos pisos.',
      en: 'Its potters still fire their clay in a traditional two-storey wood kiln.',
    },
    source: wiki('Sorbas'),
  },

  // ── Andarax y Alpujarra ─────────────────────────────────────────────
  {
    id: 'millares',
    art: 'millares',
    category: 'historia',
    coords: [-2.5216, 36.9626],
    name: { es: 'Los Millares', en: 'Los Millares' },
    epoch: { es: 'Edad del Cobre, 3200–2200 a. C.', en: 'Copper Age, 3200–2200 BC' },
    text: {
      es: [
        'Sobre un espolón entre el río Andarax y la rambla de Huéchar vivió hace más de 5000 años una de las comunidades más importantes de la Edad del Cobre en Europa. El poblado tenía cuatro líneas de murallas y estaba vigilado por una doble línea de fortines.',
        'Junto a él hay una necrópolis de unas 80 tumbas colectivas. Lo descubrieron Luis Siret y Pedro Flores a finales del siglo XIX, al construirse la vía de tren Linares-Almería.',
      ],
      en: [
        'On a spur between the river Andarax and the Huéchar ravine, one of the most important Copper Age communities in Europe lived more than 5,000 years ago. The settlement had four rings of walls and was watched over by a double line of small forts.',
        'Next to it is a cemetery of about 80 collective tombs. Luis Siret and Pedro Flores discovered it in the late 19th century, when the Linares-Almería railway was being built.',
      ],
    },
    fact: {
      es: 'Se han encontrado talleres donde se trabajaba el cobre, con restos de mineral y de hornos.',
      en: 'Workshops where copper was worked have been found, with remains of ore and furnaces.',
    },
    source: wiki('Los_Millares'),
  },
  {
    id: 'alhama',
    category: 'pueblo',
    coords: [-2.5668, 36.9575],
    name: { es: 'Alhama de Almería', en: 'Alhama de Almería' },
    epoch: { es: 'Aguas termales', en: 'Hot springs' },
    text: {
      es: [
        'Su nombre viene del árabe y alude al agua de sus baños termales: el balneario de San Nicolás todavía se conserva. A lo largo de la historia se llamó Alhama la Seca y Alhama de Salmerón; desde 1880 es Alhama de Almería.',
        'A finales del siglo XIX, como todo el valle del Andarax, vivió de la uva de Ohanes, que se exportaba en barco a medio mundo.',
      ],
      en: [
        'Its name comes from Arabic and refers to its thermal baths: the San Nicolás spa is still there. Over the centuries it was called Alhama la Seca and Alhama de Salmerón; since 1880 it has been Alhama de Almería.',
        'In the late 19th century, like the whole Andarax valley, it lived off the Ohanes grape, shipped all over the world.',
      ],
    },
    fact: {
      es: 'Desde 1890 tiene estación de tren, la de Santa Fe-Alhama, en la línea Linares-Almería.',
      en: 'Since 1890 it has had a railway station, Santa Fe-Alhama, on the Linares-Almería line.',
    },
    source: wiki('Alhama_de_Almería'),
  },
  {
    id: 'ohanes',
    category: 'pueblo',
    coords: [-2.7453, 37.0383],
    name: { es: 'Ohanes y su uva', en: 'Ohanes and its grape' },
    epoch: { es: 'Exportación desde 1835', en: 'Exported from 1835' },
    text: {
      es: [
        'Un pueblo a 958 metros, en la ladera sur de Sierra Nevada. Aquí se cultivó por primera vez la uva de Ohanes, una uva de mesa que viajaba en barco metida en barriles.',
        'Se empezó a exportar en 1835 y en 1907 se llegaron a enviar unos 2,5 millones de barriles a Inglaterra, Alemania, Estados Unidos y los países nórdicos. Los parrales llenaron todo el valle del Andarax.',
      ],
      en: [
        'A village at 958 metres on the southern slope of Sierra Nevada. The Ohanes grape was first grown here: a table grape shipped overseas packed in barrels.',
        'Exports began in 1835, and by 1907 about 2.5 million barrels were being shipped to England, Germany, the United States and the Nordic countries. Its vines filled the whole Andarax valley.',
      ],
    },
    fact: {
      es: 'La uva creó toda una industria de toneleros para fabricar los barriles en que viajaba.',
      en: 'The grape created a whole coopering industry to make the barrels it travelled in.',
    },
    source: wiki('Ohanes'),
  },
  {
    id: 'laujar',
    art: 'laujar',
    category: 'pueblo',
    coords: [-2.8968, 36.994],
    name: { es: 'Laujar de Andarax', en: 'Laujar de Andarax' },
    epoch: { es: 'Alpujarra almeriense', en: 'Almerían Alpujarra' },
    text: {
      es: [
        'A 906 metros, en la ladera sur de Sierra Nevada, nace aquí el río Andarax. Es de lo más lluvioso de la provincia, y su vega y sus pinares contrastan con la Almería seca.',
        'Aquí murieron Morayma, la última sultana de Granada y esposa de Boabdil, en 1493, y Aben Humeya, cabecilla de la rebelión morisca de las Alpujarras, asesinado en 1569 por su primo Aben Aboo.',
      ],
      en: [
        'At 906 metres on the southern slope of Sierra Nevada, the river Andarax rises here. It is among the wettest places in the province, and its fertile valley and pine woods are a contrast to dry Almería.',
        'Morayma, the last sultana of Granada and Boabdil\'s wife, died here in 1493, as did Aben Humeya, leader of the Morisco revolt in the Alpujarras, murdered in 1569 by his cousin Aben Aboo.',
      ],
    },
    fact: {
      es: 'Aquí nació en 1877 Francisco Villaespesa, el poeta almeriense más universal.',
      en: 'Francisco Villaespesa, Almería\'s best-known poet, was born here in 1877.',
    },
    source: wiki('Laujar_de_Andarax'),
  },
  {
    id: 'velez-rubio',
    category: 'pueblo',
    coords: [-2.07641, 37.64896],
    name: { es: 'Vélez-Rubio', en: 'Vélez-Rubio' },
    epoch: { es: 'Siglos XVIII y XIX', en: '18th–19th centuries' },
    text: {
      es: [
        'Capital de la comarca de Los Vélez, junto a la frontera con Murcia. Su casco nació como un barrio morisco de calles estrechas, el Fatín, y creció en los siglos XVIII y XIX con calles largas y rectas y casas señoriales con balcones de forja.',
        'Sobre todo destaca la iglesia de la Encarnación, de un barroco sobrio, con una gran fachada-retablo de piedra. El casco histórico está protegido como bien de interés cultural.',
      ],
      en: [
        'The capital of Los Vélez district, next to the border with Murcia. Its old town began as a Morisco quarter of narrow streets, El Fatín, and grew in the 18th and 19th centuries with long straight streets and stately houses with wrought-iron balconies.',
        'Above all stands the church of La Encarnación, in a sober Baroque style, with a large stone altarpiece façade. The historic centre is protected as a site of cultural interest.',
      ],
    },
    fact: {
      es: 'En la fachada de la Encarnación hay dos santos de piedra, y uno es San Indalecio, el patrón de Almería.',
      en: 'The façade of La Encarnación has two stone saints, one of them San Indalecio, Almería\'s patron saint.',
    },
    source: wiki('Vélez-Rubio'),
  },

  // ── Poniente ─────────────────────────────────────────────
  {
    id: 'el-ejido',
    category: 'pueblo',
    coords: [-2.81667, 36.78306],
    name: { es: 'El Ejido y el mar de plástico', en: 'El Ejido and the sea of plastic' },
    epoch: { es: 'Invernaderos desde 1961', en: 'Greenhouses since 1961' },
    text: {
      es: [
        'Hasta mediados del siglo XX el Campo de Dalías era una llanura de pastos para el ganado de la Alpujarra, y El Ejido apenas tenía 3000 habitantes. Su nombre viene del ejido, el campo comunal a las afueras del pueblo.',
        'Desde 1961 se extendió el cultivo en enarenado bajo plástico, con riego por goteo. Desde el aire, los invernaderos del Poniente forman el «mar de plástico», la «huerta de Europa». Hoy es la tercera ciudad de la provincia.',
      ],
      en: [
        'Until the mid-20th century the Campo de Dalías was a grazing plain for flocks from the Alpujarra, and El Ejido had barely 3,000 inhabitants. Its name comes from "ejido", the common land on the edge of a village.',
        'From 1961 farming on sand under plastic spread, with drip irrigation. From the air the Poniente greenhouses form the "sea of plastic", the "kitchen garden of Europe". It is now the province\'s third-largest city.',
      ],
    },
    fact: {
      es: 'En su término estuvo Murgi, una ciudad de la Hispania romana; los restos más antiguos, en el yacimiento de Ciavieja, son de la Edad del Cobre.',
      en: 'Its land was home to Murgi, a town of Roman Hispania; the oldest remains, at the Ciavieja site, date from the Copper Age.',
    },
    source: wiki('El_Ejido'),
  },
  {
    id: 'adra',
    art: 'perdigones',
    category: 'historia',
    coords: [-3.01667, 36.75],
    name: { es: 'Adra, la antigua Abdera', en: 'Adra, ancient Abdera' },
    epoch: { es: 'Desde el siglo VIII a. C.', en: 'From the 8th century BC' },
    text: {
      es: [
        'Los fenicios la fundaron en el siglo VIII a. C. con el nombre de Abdera: es la ciudad más antigua de la provincia y una de las más antiguas de España. Está en el extremo suroeste de Almería, junto a Granada.',
        'Según una carta del secretario de los Reyes Católicos, Boabdil, el último rey nazarí, partió hacia Fez desde el puerto de Adra el 3 de octubre de 1494. En el siglo XIX la ciudad vivió de la fundición del plomo de la sierra de Gádor.',
      ],
      en: [
        'The Phoenicians founded it in the 8th century BC under the name Abdera: it is the oldest town in the province and one of the oldest in Spain. It lies at the south-western tip of Almería, next to Granada.',
        'According to a letter from the Catholic Monarchs\' secretary, Boabdil, the last Nasrid king, sailed for Fez from the port of Adra on 3 October 1494. In the 19th century the town lived off smelting lead from the Sierra de Gádor.',
      ],
    },
    fact: {
      es: 'Aún se conservan la Torre de los Perdigones y los refugios antiaéreos de la plaza Vieja, de la guerra civil.',
      en: 'The Torre de los Perdigones and the Civil War air-raid shelters under the Plaza Vieja still survive.',
    },
    source: wiki('Adra'),
  },
  {
    id: 'berja',
    category: 'pueblo',
    coords: [-2.94702, 36.84516],
    name: { es: 'Berja', en: 'Berja' },
    epoch: { es: 'Fiebre del plomo, siglo XIX', en: '19th-century lead boom' },
    text: {
      es: [
        'Al pie de la sierra de Gádor, entre manantiales, está la antigua Virgi de los romanos: a sus vecinos todavía se les llama virgitanos.',
        'En el siglo XIX las minas de plomo de la sierra de Gádor le dieron una época de esplendor: en 1839 llegó a reunir unos 20 000 mineros y 10 000 jornaleros. Alfonso XII le dio el título de ciudad en 1876.',
      ],
      en: [
        'At the foot of the Sierra de Gádor, among natural springs, lies the Roman Virgi: its people are still called "virgitanos".',
        'In the 19th century the lead mines of the Sierra de Gádor brought it a golden age: in 1839 it had some 20,000 miners and 10,000 labourers. Alfonso XII granted it the title of city in 1876.',
      ],
    },
    fact: {
      es: 'En su término está el embalse de Benínar, el segundo más grande de la provincia.',
      en: 'Its land includes the Benínar reservoir, the second largest in the province.',
    },
    source: wiki('Berja'),
  },
  {
    id: 'almerimar',
    category: 'naturaleza',
    coords: [-2.7811, 36.6921],
    name: { es: 'Almerimar y la laguna de San Miguel', en: 'Almerimar and San Miguel lagoon' },
    epoch: { es: 'Salinas de 1882 a 1936', en: 'Salt pans from 1882 to 1936' },
    text: {
      es: [
        'Junto al puerto deportivo de Almerimar está el lago Victoria, también llamado de San Miguel. Entre 1882 y 1936 fue una salina de 150 hectáreas, detrás de la barra de arena de la playa.',
        'Hoy lo alimentan las aguas subterráneas y la lluvia, y muchas aves lo usan para criar, pasar el invierno o descansar en sus viajes. Al lado está la playa de San Miguel, de 2,2 km.',
      ],
      en: [
        'Next to the Almerimar marina lies Lake Victoria, also called San Miguel. From 1882 to 1936 it was a 150-hectare salt pan behind the beach\'s sand bar.',
        'Today it is fed by groundwater and rain, and many birds use it to breed, spend the winter or rest on migration. Beside it is the 2.2 km San Miguel beach.',
      ],
    },
    fact: {
      es: 'Muy cerca está el complejo de dunas de la reserva natural de Punta Entinas-Sabinar.',
      en: 'The dune system of the Punta Entinas-Sabinar nature reserve lies close by.',
    },
    source: wiki('Almerimar'),
  },

  // ── Río Nacimiento ─────────────────────────────────────────────
  {
    id: 'finana',
    art: 'finana',
    category: 'monumento',
    coords: [-2.841, 37.17182],
    name: { es: 'Alcazaba de Fiñana', en: 'Fiñana fortress' },
    epoch: { es: 'Siglos IX–X', en: '9th–10th centuries' },
    text: {
      es: [
        'En lo más alto de Fiñana, sobre un peñón cortado a pico por todos los lados, se levantó en los siglos IX y X una fortaleza árabe casi inexpugnable, elegida por su posición dominante y por tener agua.',
        'Hoy solo quedan tres torreones y algunos muros, rodeados por las casas del pueblo. Cerca se conserva un gran aljibe abovedado que abastecía de agua a la población.',
      ],
      en: [
        'At the top of Fiñana, on a crag with sheer drops on every side, an almost impregnable Arab fortress was built in the 9th and 10th centuries, chosen for its commanding position and its water supply.',
        'Today only three towers and some walls remain, hemmed in by the village houses. Nearby survives a large vaulted cistern that supplied the town with water.',
      ],
    },
    fact: {
      es: 'Sus torreones se hicieron con un mortero sencillo de cal y arena, y luego se enlucieron.',
      en: 'Its towers were built with a simple lime-and-sand mortar and then plastered.',
    },
    source: wiki('Alcazaba_de_Fiñana'),
  },
  {
    id: 'abla',
    category: 'historia',
    coords: [-2.7772, 37.1422],
    name: { es: 'Abla, la antigua Abula', en: 'Abla, ancient Abula' },
    epoch: { es: 'Mausoleo romano', en: 'Roman mausoleum' },
    text: {
      es: [
        'Junto al río Nacimiento, Abla podría ser la Abula que el geógrafo Ptolomeo citaba en el siglo II como un núcleo importante de la Bastetania. De ahí vendría el gentilicio «abulense», el mismo que el de Ávila.',
        'Su gran monumento es un mausoleo romano, una torre funeraria de planta cuadrada con bóveda de arista y restos de pintura. Se rindió a los Reyes Católicos el 29 de diciembre de 1489.',
      ],
      en: [
        'Beside the river Nacimiento, Abla may be the Abula that the geographer Ptolemy described in the 2nd century as an important town of Bastetania. That would explain its demonym "abulense", the same as Ávila\'s.',
        'Its great monument is a Roman mausoleum, a square funerary tower with a groin vault and traces of paint. It surrendered to the Catholic Monarchs on 29 December 1489.',
      ],
    },
    fact: {
      es: 'En su término hay también una necrópolis prehistórica con 13 tumbas de tipo tholos, hechas con lajas de pizarra.',
      en: 'Its land also has a prehistoric cemetery with 13 tholos tombs built from slate slabs.',
    },
    source: wiki('Abla'),
  },

  // ── Más del Levante y de Cabo de Gata ─────────────────────────────────────────────
  {
    id: 'cabo-gata',
    art: 'cabo-gata',
    category: 'naturaleza',
    coords: [-2.03, 36.9],
    name: { es: 'Parque natural de Cabo de Gata-Níjar', en: 'Cabo de Gata-Níjar Natural Park' },
    epoch: { es: 'Desde 1987', en: 'Since 1987' },
    text: {
      es: [
        'Creado el 23 de diciembre de 1987, fue el primer parque natural marítimo-terrestre de Andalucía. Protege el paisaje más árido de Europa y uno de los pocos de origen volcánico con protección.',
        'Sus 63 km de costa alternan acantilados, calas y playas vírgenes, y sus fondos marinos están entre los mejores del Mediterráneo español.',
      ],
      en: [
        'Created on 23 December 1987, it was the first combined land and sea natural park in Andalusia. It protects the most arid landscape in Europe and one of the few protected landscapes of volcanic origin.',
        'Its 63 km of coast alternate cliffs, coves and unspoilt beaches, and its seabed is among the finest on the Spanish Mediterranean.',
      ],
    },
    fact: {
      es: 'Es uno de los espacios de España con más figuras de protección a la vez, naturales y culturales.',
      en: 'It is one of the places in Spain with the most overlapping protections, both natural and cultural.',
    },
    source: wiki('Parque_natural_del_Cabo_de_Gata-Níjar'),
  },
  {
    id: 'minihollywood',
    art: 'minihollywood',
    category: 'cine',
    coords: [-2.43224, 37.02038],
    name: { es: 'Poblado del Oeste de Tabernas', en: 'Tabernas Wild West town' },
    epoch: { es: 'Decorado de 1965', en: 'Film set from 1965' },
    text: {
      es: [
        'Este pueblo del Oeste se construyó en 1965 para «La muerte tenía un precio», de Sergio Leone, con el nombre de Yucca City. Lo diseñó Carlo Simi y después se usó en muchos otros «westerns».',
        'Tras el rodaje de «El bueno, el feo y el malo», los extras que habían trabajado en la película compraron el decorado y lo abrieron al público. Hoy es un parque temático, Oasys MiniHollywood, con espectáculos de vaqueros.',
      ],
      en: [
        'This Wild West town was built in 1965 for Sergio Leone\'s "For a Few Dollars More", under the name Yucca City. Carlo Simi designed it, and it was later used in many other westerns.',
        'After "The Good, the Bad and the Ugly" was filmed, the extras who had worked on it bought the set and opened it to visitors. Today it is a theme park, Oasys MiniHollywood, with cowboy shows.',
      ],
    },
    fact: {
      es: 'En el desierto hay otros dos poblados del Oeste: Fort Bravo y Western Leone.',
      en: 'The desert has two other Wild West towns: Fort Bravo and Western Leone.',
    },
    source: wiki('Oasys_MiniHollywood'),
  },
  {
    id: 'garrucha',
    category: 'pueblo',
    coords: [-1.81667, 37.18306],
    name: { es: 'Garrucha', en: 'Garrucha' },
    epoch: { es: 'Puerto pesquero', en: 'Fishing port' },
    text: {
      es: [
        'Un pueblo marinero del Levante, con puerto pesquero y capitanía marítima. Su nombre podría venir del íbero y significar «las peñas quemadas».',
        'Frente a su costa se extienden las praderas de posidonia de los Fondos Marinos del Levante Almeriense, una zona especialmente protegida del Mediterráneo de 50 km de largo.',
      ],
      en: [
        'A seafaring town in the Levante, with a fishing port and harbour master\'s office. Its name may come from Iberian and mean "the burnt rocks".',
        'Off its coast lie the seagrass meadows of the Levante Almeriense seabed, a specially protected Mediterranean area 50 km long.',
      ],
    },
    fact: {
      es: 'Su gamba roja, pescada entre la frontera de Murcia y Cabo de Gata, es famosa en toda España.',
      en: 'Its red prawn, caught between the Murcia border and Cabo de Gata, is famous all over Spain.',
    },
    source: wiki('Garrucha_(Almería)'),
  },
  {
    id: 'castillo-cuevas',
    art: 'castillo-cuevas',
    category: 'monumento',
    coords: [-1.88281, 37.29684],
    name: { es: 'Castillo de Cuevas del Almanzora', en: 'Cuevas del Almanzora castle' },
    epoch: { es: 'Hacia 1507', en: 'Around 1507' },
    text: {
      es: [
        'Cuevas se tomó en junio de 1488. Hacia 1507 el primer marqués de los Vélez, Pedro Fajardo, mandó levantar un palacio-fortaleza gótico sobre una torre musulmana, que se convirtió en la torre del homenaje.',
        'Es un gran recinto rectangular rodeado de foso, con una sola puerta en la que se ven los escudos de los Fajardo, y una muralla llena de troneras para la artillería.',
      ],
      en: [
        'Cuevas was taken in June 1488. Around 1507 the first Marquis of los Vélez, Pedro Fajardo, had a Gothic palace-fortress built over a Muslim tower, which became the keep.',
        'It is a large rectangular enclosure surrounded by a moat, with a single gate bearing the Fajardo coats of arms, and a wall full of gunports.',
      ],
    },
    fact: {
      es: 'Lo mandó construir el mismo marqués que levantó el castillo de Vélez-Blanco.',
      en: 'It was built by the same marquis who raised the castle of Vélez-Blanco.',
    },
    source: wiki('Castillo_de_Cuevas_del_Almanzora'),
  },
  {
    id: 'carboneras',
    category: 'pueblo',
    coords: [-1.8919, 37.0005],
    name: { es: 'Carboneras y el castillo de San Andrés', en: 'Carboneras and San Andrés castle' },
    epoch: { es: 'Castillo de 1587', en: 'Castle of 1587' },
    text: {
      es: [
        'El pueblo nació alrededor del castillo de San Andrés. En 1587 el marqués del Carpio obtuvo permiso para fortificarlo contra los ataques a la costa, pero la almadraba de atunes rindió poco y no tuvo cañones ni soldados hasta el siglo XVII.',
        'Frente al pueblo está la isla de San Andrés, de origen volcánico, protegida como monumento natural.',
      ],
      en: [
        'The town grew up around the castle of San Andrés. In 1587 the Marquis of El Carpio got permission to fortify it against coastal raids, but the tuna trap earned so little that it had no guns or soldiers until the 17th century.',
        'Opposite the town lies the volcanic island of San Andrés, protected as a natural monument.',
      ],
    },
    fact: {
      es: 'Por aquí pasa la falla de Carboneras, una de las curiosidades geológicas del municipio.',
      en: 'The Carboneras fault runs through here, one of the geological curiosities of the area.',
    },
    source: wiki('Carboneras'),
  },
]
