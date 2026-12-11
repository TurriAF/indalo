// «Almería de cine»: películas rodadas en cada lugar, solo las que cita Wikipedia en español (`source`: el artículo donde
// se dice). La nota explica, con palabras propias, qué se rodó allí.
const W = (t) => `https://es.wikipedia.org/wiki/${t}`
const TABERNAS = W('Desierto_de_Tabernas')
const INDY = W('Indiana_Jones_y_la_%C3%BAltima_cruzada')
const LAWRENCE = W('Lawrence_de_Arabia_(pel%C3%ADcula)')

export const CINE = {
  'desierto-tabernas': [
    { title: { es: 'Por un puñado de dólares', en: 'A Fistful of Dollars' }, year: 1964, source: TABERNAS, note: { es: 'La trilogía del dólar de Sergio Leone, con Clint Eastwood.', en: "Sergio Leone's Dollars trilogy, starring Clint Eastwood." } },
    { title: { es: 'Hasta que llegó su hora', en: 'Once Upon a Time in the West' }, year: 1968, source: W('Hasta_que_lleg%C3%B3_su_hora'), note: { es: 'Leone empezó en Monument Valley y volvió a Tabernas para el resto.', en: 'Leone began in Monument Valley and came back to Tabernas for the rest.' } },
    { title: { es: 'Lawrence de Arabia', en: 'Lawrence of Arabia' }, year: 1962, source: LAWRENCE, note: { es: 'Escenas en la rambla del Cautivo.', en: 'Scenes in the Rambla del Cautivo.' } },
    { title: { es: 'El Cóndor', en: 'El Condor' }, year: 1970, source: W('El_C%C3%B3ndor_(pel%C3%ADcula_de_1970)'), note: { es: 'Su fortaleza mexicana de decorado aún tiene restos en pie.', en: 'Some of its Mexican fortress set is still standing.' } },
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: INDY, note: { es: 'La persecución del tanque, el primer día de rodaje.', en: 'The tank chase, on the first day of filming.' } },
    { title: { es: 'Exodus: dioses y reyes', en: 'Exodus: Gods and Kings' }, year: 2014, source: TABERNAS, note: { es: 'Ridley Scott rodó aquí la vida de Moisés.', en: 'Ridley Scott filmed the story of Moses here.' } },
  ],
  minihollywood: [
    { title: { es: 'La muerte tenía un precio', en: 'For a Few Dollars More' }, year: 1965, source: W('Oasys_MiniHollywood'), note: { es: 'El poblado lo diseñó Carlo Simi para esta película.', en: 'Carlo Simi designed the town for this film.' } },
    { title: { es: 'El bueno, el feo y el malo', en: 'The Good, the Bad and the Ugly' }, year: 1966, source: W('Oasys_MiniHollywood'), note: { es: 'Al acabar, los extras compraron el decorado y lo abrieron al público.', en: 'Afterwards the extras bought the set and opened it to visitors.' } },
  ],
  'castillo-tabernas': [
    { title: { es: 'Patton', en: 'Patton' }, year: 1970, source: W('Castillo_de_Tabernas'), note: { es: 'El rodaje destruyó una puerta y destapó una necrópolis árabe.', en: 'Filming destroyed a gate and uncovered an Arab burial ground.' } },
  ],
  alcazaba: [
    { title: { es: 'Me has hecho perder el juicio', en: 'Me has hecho perder el juicio' }, year: 1973, source: W('Alcazaba_y_Murallas_del_Cerro_de_San_Crist%C3%B3bal'), note: { es: 'Un panel de la Ruta del Cine lo recuerda en la entrada.', en: 'A Film Route panel marks it at the entrance.' } },
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: W('Alcazaba_y_Murallas_del_Cerro_de_San_Crist%C3%B3bal'), note: { es: 'Se ve el exterior del monumento.', en: 'The outside of the monument can be seen.' } },
  ],
  monsul: [
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: INDY, note: { es: 'Aquí Henry Jones espanta a las gaviotas con su paraguas.', en: 'Where Henry Jones scares off the seagulls with his umbrella.' } },
  ],
  'san-jose': [
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: INDY, note: { es: 'En la vieja pista de tierra entre Los Escullos y San José.', en: 'On the old dirt track between Los Escullos and San José.' } },
  ],
  rodalquilar: [
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: INDY, note: { es: 'En el cerro del Cinto, junto a las minas.', en: 'On the Cerro del Cinto, by the mines.' } },
  ],
  mojacar: [
    { title: { es: 'Indiana Jones y la última cruzada', en: 'Indiana Jones and the Last Crusade' }, year: 1989, source: INDY, note: { es: 'En el viejo campo de aviación abandonado.', en: 'At the old abandoned airfield.' } },
  ],
  'cabo-gata': [
    { title: { es: 'Lawrence de Arabia', en: 'Lawrence of Arabia' }, year: 1962, source: LAWRENCE, note: { es: 'Sus dunas hicieron de desierto de Arabia.', en: 'Its dunes stood in for the Arabian desert.' } },
  ],
  carboneras: [
    { title: { es: 'Lawrence de Arabia', en: 'Lawrence of Arabia' }, year: 1962, source: LAWRENCE, note: { es: 'En la playa del Algarrobico.', en: 'On Algarrobico beach.' } },
  ],
}
