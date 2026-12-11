// Fiestas de los pueblos de la provincia. Cada fecha sale de la sección de fiestas del artículo de Wikipedia en español
// del pueblo (enlazado en `source`); los textos son propios. Para revisar por David antes de publicar.
// Además de las reglas de agenda.js:
//   weekend: { month, n }      n-ésimo fin de semana (sábado y domingo) del mes; n = -1, el último
//   nearSunday: 'MM-DD'        el domingo más próximo a esa fecha
const wiki = (title) => `https://es.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`

export const PROVINCE_AGENDA = [
  {
    id: 'chisperos-nijar',
    name: { es: 'Los Chisperos (Níjar)', en: 'Los Chisperos (Níjar)' },
    text: { es: 'La víspera de San Antón, Níjar enciende hogueras por sus calles.', en: 'On the eve of St Anthony, Níjar lights bonfires in its streets.' },
    place: 'nijar', fixed: ['01-16', '01-16'], source: wiki('Níjar'),
  },
  {
    id: 'san-anton-ohanes',
    name: { es: 'San Antón (Ohanes)', en: 'St Anthony (Ohanes)' },
    text: { es: 'Fiesta de San Antón en este pueblo de la Alpujarra, famoso por su uva.', en: 'St Anthony feast day in this Alpujarra village, known for its grapes.' },
    place: 'ohanes', fixed: ['01-16', '01-16'], source: wiki('Ohanes'),
  },
  {
    id: 'san-sebastian-nijar',
    name: { es: 'San Sebastián (Níjar)', en: 'St Sebastian (Níjar)' },
    text: { es: 'Procesión de San Sebastián por la villa de Níjar.', en: 'Procession of St Sebastian through the town of Níjar.' },
    place: 'nijar', fixed: ['01-20', '01-20'], source: wiki('Níjar'),
  },
  {
    id: 'semana-santa-velez-rubio',
    name: { es: 'Semana Santa de Vélez-Rubio', en: 'Holy Week in Vélez-Rubio' },
    text: { es: 'Sus cuatro cofradías procesionan por el pueblo. Es Fiesta de Interés Turístico Nacional desde 2004.', en: 'Its four brotherhoods process through the town. It has been a Festival of National Tourist Interest since 2004.' },
    place: 'velez-rubio', easter: [-7, 0], source: wiki('Vélez-Rubio'),
  },
  {
    id: 'semana-santa-vera',
    name: { es: 'Semana Santa de Vera', en: 'Holy Week in Vera' },
    text: { es: 'Procesiones cada día, del Domingo de Ramos al de Resurrección. Es Fiesta de Interés Turístico de Andalucía.', en: 'Processions every day from Palm Sunday to Easter Sunday. It is a Festival of Andalusian Tourist Interest.' },
    place: 'vera', easter: [-7, 0], source: wiki('Vera (Almería)'),
  },
  {
    id: 'patronales-abla',
    name: { es: 'Fiestas patronales de Abla', en: 'Abla patron saints festival' },
    text: { es: 'En honor a sus santos mártires y a la Virgen del Buen Suceso. Se celebran en estas fechas desde finales del siglo XVII.', en: 'In honour of its martyr saints and Our Lady of Good Event. They have been held on these dates since the late 17th century.' },
    place: 'abla', fixed: ['04-19', '04-21'], source: wiki('Abla'),
  },
  {
    id: 'san-marcos-adra',
    name: { es: 'Fiestas de San Marcos (Adra)', en: 'St Mark festival (Adra)' },
    text: { es: 'Ofrenda de frutas y hortalizas al santo, procesión por el casco histórico y romería. Son Fiesta de Interés Turístico de Andalucía.', en: 'An offering of fruit and vegetables to the saint, a procession through the old town and a pilgrimage. A Festival of Andalusian Tourist Interest.' },
    place: 'adra', fixed: ['04-25', '05-03'], source: wiki('Adra'),
  },
  {
    id: 'san-marcos-purchena',
    name: { es: 'San Marcos (Purchena)', en: 'St Mark (Purchena)' },
    text: { es: 'Día de merienda en el campo. En el pueblo llaman a San Marcos «el patrón de los charcos», porque rara vez no llueve.', en: 'A day for picnics in the countryside. Locals call St Mark "the patron of puddles", because it seldom stays dry.' },
    place: 'purchena', fixed: ['04-25', '04-25'], source: wiki('Purchena'),
  },
  {
    id: 'san-isidro-mojacar',
    name: { es: 'Romería de San Isidro (Mojácar)', en: 'St Isidore pilgrimage (Mojácar)' },
    text: { es: 'Romería a la pedanía de El Sopalmo, con comida campera y misa rociera antes de volver.', en: 'A pilgrimage to the hamlet of El Sopalmo, with a country lunch and a rociero mass before returning.' },
    place: 'mojacar', nearSunday: '05-15', source: wiki('Mojácar'),
  },
  {
    id: 'san-isidro-el-ejido',
    name: { es: 'San Isidro (El Ejido)', en: 'St Isidore (El Ejido)' },
    text: { es: 'Las fiestas principales del municipio, en honor a su patrón.', en: "The town's main festival, in honour of its patron saint." },
    place: 'el-ejido', weekend: { month: 6, n: -1 }, source: wiki('El Ejido'),
  },
  {
    id: 'tices-ohanes',
    name: { es: 'Romería de Tices (Ohanes)', en: 'Tices pilgrimage (Ohanes)' },
    text: { es: 'Romería de dos días desde Ohanes.', en: 'A two-day pilgrimage from Ohanes.' },
    place: 'ohanes', fixed: ['08-14', '08-15'], source: wiki('Ohanes'),
  },
  {
    id: 'san-roque-sorbas',
    name: { es: 'San Roque (Sorbas)', en: 'St Roch (Sorbas)' },
    text: { es: 'En la procesión del patrón se lanzan miles de roscas de pan; al día siguiente sale San Roquillo, entre cohetes.', en: "Thousands of bread rings are thrown during the patron saint's procession; the next day San Roquillo comes out amid fireworks." },
    place: 'sorbas', fixed: ['08-16', '08-17'], source: wiki('Sorbas'),
  },
  {
    id: 'pescador-carboneras',
    name: { es: 'Fiestas del Pescador (Carboneras)', en: "Fisherman's Festival (Carboneras)" },
    text: { es: 'La Virgen del Carmen sale en barco por la costa, hay ofrenda en la playa de los Muertos y termina con una sardinada.', en: 'Our Lady of Mount Carmel is taken along the coast by boat, with an offering at Los Muertos beach, ending with a sardine feast.' },
    place: 'carboneras', approx: { month: 8, es: 'Mediados de agosto', en: 'Mid August' }, dates: {}, source: wiki('Carboneras'),
  },
  {
    id: 'virgen-ohanes',
    name: { es: 'Fiestas de la Virgen (Ohanes)', en: 'Festival of Our Lady (Ohanes)' },
    text: { es: 'Fiestas de la Virgen en Ohanes.', en: 'Festival of Our Lady in Ohanes.' },
    place: 'ohanes', fixed: ['09-08', '09-08'], source: wiki('Ohanes'),
  },
  {
    id: 'salud-laujar',
    name: { es: 'Virgen de la Salud (Laujar)', en: 'Our Lady of Health (Laujar)' },
    text: { es: 'Cinco días de verbenas en la plaza. El día 19 la Virgen va en procesión hasta su ermita y los vecinos lanzan miles de cohetes.', en: 'Five days of open-air dances in the square. On the 19th the Virgin is carried to her chapel while locals set off thousands of rockets.' },
    place: 'laujar', fixed: ['09-15', '09-19'], source: wiki('Laujar de Andarax'),
  },
  {
    id: 'rosario-macael',
    name: { es: 'Virgen del Rosario (Macael)', en: 'Our Lady of the Rosary (Macael)' },
    text: { es: 'Feria y fiestas en honor a la patrona del pueblo del mármol.', en: 'Fair and festival for the patron saint of the marble town.' },
    place: 'macael', fixed: ['10-07', '10-07'], source: wiki('Macael'),
  },
  {
    id: 'santos-albox',
    name: { es: 'Feria de Todos los Santos (Albox)', en: 'All Saints Fair (Albox)' },
    text: { es: 'Nació como una gran feria de ganado y hoy es una de las ferias más importantes de la provincia, con su feria del mediodía.', en: "It began as a major livestock fair and is now one of the province's biggest fairs, with its midday fair." },
    place: 'albox', approx: { month: 11, es: 'Alrededor del 1 de noviembre', en: 'Around 1 November' }, dates: {}, source: wiki('Albox'),
  },
]
