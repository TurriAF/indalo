# Indalo · Almería y su tierra, dibujadas a mano

Un mapa de la provincia de Almería —de Cabo de Gata a Los Vélez y del Poniente al Levante— **dibujado a mano a partir de OpenStreetMap**, con lugares que tienen historia y una tierra que se mueve al ritmo de la de verdad: su luz, su cielo, su mar y sus fiestas. Almería capital y sus alrededores tienen calles y edificios en todos los zooms; el resto de la provincia se dibuja a escala de comarca, con detalle en los cascos de 85 pueblos.

**[indalo-almeria.netlify.app](https://indalo-almeria.netlify.app)**

![Indalo: el centro de Almería dibujado a mano](public/social.jpg)

## Qué se puede hacer

- **Explorar el mapa ilustrado**: trazo de tinta, aguadas, relieve con curvas de nivel, sierras y picos, ramblas, espacios protegidos, el «mar de plástico» de los invernaderos y las farolas que se encienden de noche.
- **75 lugares con historia** (42 con ilustración propia): la Alcazaba, la Catedral, el Cable Inglés, el faro de Cabo de Gata, Mónsul, Mojácar, el desierto de Tabernas, el castillo de Vélez-Blanco, Los Millares, Calar Alto… Cada uno con su texto en español e inglés, un dato curioso y su fuente; muchos, con foto libre de Wikimedia Commons (con su autor y licencia), horario y entrada según OpenStreetMap, y «cómo llegar» andando o en coche.
- **Rutas guiadas**, parada a parada: de la Alcazaba al mar a pie, y en coche por la costa de Cabo de Gata, el Tabernas del cine y el Levante, por calles y carreteras reales.
- **Almería de cine**: las películas rodadas en cada lugar (Indiana Jones, Lawrence de Arabia, los westerns de Leone…), con su fuente.
- **Pasaporte**: marca los lugares en los que has estado; se guarda solo en tu navegador.
- **En directo**: el tiempo de la zona que miras (de la capital a Los Vélez o la Alpujarra), la temperatura del mar y las olas (Open-Meteo); la luz del mapa según el sol de Almería; lluvia, niebla o tormenta dibujadas encima cuando las hay de verdad.
- **Sonido de la ciudad**, sintetizado en el navegador: olas cerca de la costa, viento, lluvia y truenos, gaviotas, grillos y la afición los días de partido.
- **Fiestas y citas**: Semana Santa, la Feria, el Día del Pendón, las fiestas de los pueblos (San Marcos en Adra, San Roque en Sorbas, la Virgen de la Salud en Laujar…) y los partidos de la UD Almería en casa, con un banderín en el mapa el día que toca.
- **Servicios**: salud, farmacias, polideportivos y mercados en toda la provincia; paradas de autobús con sus líneas, wifi y bici en las zonas con detalle; senderos señalizados (GR, PR, SL) y miradores.
- **Buscar** lugares, los pueblos de la provincia y casi 12.000 calles; **ubicarme**; **compartir** cada lugar con su propia imagen.
- **Instalable y sin conexión**: guarda la zona que miras para verla sin cobertura.
- **Accesible**: vista en lista, todo con teclado (atajos con `?`), «reducir movimiento» respetado y sin fallos de axe.

## Cómo funciona

El dibujo se genera **una vez, en el ordenador**, y el navegador solo carga imágenes ya hechas:

1. `fetch-osm` descarga de OpenStreetMap calles, edificios, costa, parques, invernaderos… y `fetch-elevation` el relieve.
2. `build-layers` y `build-terrain` los preparan; `render/` los dibuja con [rough.js](https://roughjs.com) y un estilo propio.
3. `render-tiles` abre ese dibujo en Edge (Playwright) y guarda cada tesela en WebP. Toda la provincia se dibuja hasta el zoom 14; del 15 al 17, solo en Almería y en los cascos de los pueblos (`detail-tiles`), y en el campo se amplía el nivel anterior.
4. La web (React + Vite + [MapLibre GL](https://maplibre.org)) muestra las teselas y pinta encima la luz, el cielo, las rutas y los marcadores.

```bash
npm install
npm run dev            # http://localhost:5173

# Regenerar el mapa (≈ 15 min la primera vez)
# Zona de Almería (Overpass) y relieve de la ciudad y de la provincia
npm run fetch-osm && npm run fetch-elevation && npm run build-terrain
node scripts/fetch-elevation.mjs provincia && node scripts/build-terrain.mjs provincia
# Resto de la provincia: extracto de Andalucía de Geofabrik (andalucia-latest.osm.pbf, ~200 MB)
# en data/geofabrik/, convertido a trozos por comarca y por pueblo
npm run build-zones && npm run pbf-to-parts
npm run build-province && npm run build-layers
npm run detail-tiles && npm run render-tiles
npm run sample-tiles -- 12 -2.10 36.76   # muestra de 3×3 teselas para revisar el estilo

# Datos de la web
npm run build-live-data    # ruta del paseo, calles y farolas
npm run fetch-services && npm run pbf-services && npm run build-services
npm run build-sound-data   # costa, estadio y recinto ferial
npm run fetch-photos       # fotos de Wikimedia Commons para las fichas
npm run pbf-hours          # horario y entrada de OpenStreetMap
npm run pbf-trails         # senderos y miradores (después, build-services)
npm run build-routes       # rutas en coche por carretera
npm run build-social-places  # imagen para compartir de cada lugar (con npm run dev en marcha)

npm test                   # pruebas unitarias (Vitest)
npm run e2e                # pruebas en el navegador (Edge)
npm run build
```

Las teselas (`public/tiles`, unos 430 MB) no están en el repositorio: se generan con los pasos de arriba.

### Datos que se rellenan a mano

- `src/data/partidos.js`: partidos de la UD Almería en casa; al anunciarse el día y la hora de cada jornada, se añade `inicio` (así suena el estadio).
- `src/data/agenda-provincia.js`: fiestas de los pueblos, con su fuente.
- `src/data/agenda.js`: fiestas; la Feria espera sus fechas de cada año.
- `data/services-extra.json`: servicios que aún no están en OpenStreetMap.

## Créditos

- Datos del mapa: © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL), en parte a través del extracto de [Geofabrik](https://download.geofabrik.de).
- Relieve: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen y otras fuentes, en AWS Open Data).
- Fotos de las fichas: [Wikimedia Commons](https://commons.wikimedia.org), cada una con su autor y licencia.
- Tiempo y mar: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Textos de los lugares: propios, contrastados con Wikipedia (enlazada en cada ficha).
- Tipografía: [Caveat](https://fonts.google.com/specimen/Caveat) (SIL OFL).
- Inspirado por la idea de [Córdoba Viva](https://cordobaviva.app), con diseño, textos y mecánicas propios.

Hecho por [David Aguilar](https://davidaguilar.netlify.app).
