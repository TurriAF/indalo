# Indalo · Almería y su tierra, dibujadas a mano

Un mapa de Almería y sus alrededores —de Roquetas y Aguadulce a Retamar, y de Benahadux al mar— **dibujado a mano a partir de OpenStreetMap**, con lugares que tienen historia y una ciudad que se mueve al ritmo de la de verdad: su luz, su cielo, su mar y sus fiestas.

**[indalo-almeria.netlify.app](https://indalo-almeria.netlify.app)**

![Indalo: el centro de Almería dibujado a mano](public/social.jpg)

## Qué se puede hacer

- **Explorar el mapa ilustrado**: trazo de tinta, aguadas, relieve con curvas de nivel, el «mar de plástico» de los invernaderos y las farolas que se encienden de noche.
- **31 lugares con historia** (13 con ilustración propia): la Alcazaba, la Catedral, el Cable Inglés, los Refugios, el estadio y los pueblos de alrededor. Cada uno con su texto en español e inglés, un dato curioso y su fuente.
- **Paseo guiado** de la Alcazaba al mar, parada a parada, por calles reales.
- **En directo**: el tiempo, la temperatura del mar y las olas (Open-Meteo); la luz del mapa según el sol de Almería; lluvia, niebla o tormenta dibujadas encima cuando las hay de verdad.
- **Sonido de la ciudad**, sintetizado en el navegador: olas cerca de la costa, viento, lluvia y truenos, gaviotas, grillos y la afición los días de partido.
- **Fiestas y citas**: Semana Santa, la Feria, el Día del Pendón… con un banderín en el mapa el día que toca.
- **Servicios**: paradas de autobús con sus líneas, salud, farmacias, polideportivos, mercados, wifi y bici.
- **Buscar** lugares, pueblos y más de 4.000 calles; **ubicarme**; enlaces para compartir cada lugar.
- **Accesible**: vista en lista, todo con teclado (atajos con `?`), «reducir movimiento» respetado y sin fallos de axe.

## Cómo funciona

El dibujo se genera **una vez, en el ordenador**, y el navegador solo carga imágenes ya hechas:

1. `fetch-osm` descarga de OpenStreetMap calles, edificios, costa, parques, invernaderos… y `fetch-elevation` el relieve.
2. `build-layers` y `build-terrain` los preparan; `render/` los dibuja con [rough.js](https://roughjs.com) y un estilo propio.
3. `render-tiles` abre ese dibujo en Edge (Playwright) y guarda cada tesela en WebP. El zoom máximo solo se dibuja donde hay ciudad (`detail-tiles`); en el campo se amplía el nivel anterior.
4. La web (React + Vite + [MapLibre GL](https://maplibre.org)) muestra las teselas y pinta encima la luz, el cielo, las rutas y los marcadores.

```bash
npm install
npm run dev            # http://localhost:5173

# Regenerar el mapa (≈ 10 min la primera vez)
npm run fetch-osm && npm run fetch-elevation
npm run build-layers && npm run build-terrain
npm run detail-tiles && npm run render-tiles

# Datos de la web
npm run build-live-data    # ruta del paseo, calles y farolas
npm run fetch-services && npm run build-services
npm run build-sound-data   # costa, estadio y recinto ferial

npm test                   # pruebas unitarias (Vitest)
npm run e2e                # pruebas en el navegador (Edge)
npm run build
```

Las teselas (`public/tiles`, unos 170 MB) no están en el repositorio: se generan con los pasos de arriba.

### Datos que se rellenan a mano

- `src/data/partidos.js`: partidos de la UD Almería en casa (para el sonido del estadio).
- `src/data/agenda.js`: fiestas; la Feria espera sus fechas de cada año.
- `data/services-extra.json`: servicios que aún no están en OpenStreetMap.

## Créditos

- Datos del mapa: © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
- Relieve: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen y otras fuentes, en AWS Open Data).
- Tiempo y mar: [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- Textos de los lugares: propios, contrastados con Wikipedia (enlazada en cada ficha).
- Tipografía: [Caveat](https://fonts.google.com/specimen/Caveat) (SIL OFL).
- Inspirado por la idea de [Córdoba Viva](https://cordobaviva.app), con diseño, textos y mecánicas propios.

Hecho por [David Aguilar](https://davidaguilar.netlify.app).
