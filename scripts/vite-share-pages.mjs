// Páginas para compartir cada lugar: /lugar/<id>/ lleva su título, su texto y su imagen (public/social/<id>.jpg) para
// que WhatsApp, Telegram o las redes la muestren, y abre el mapa en su ficha (/#lugar=<id>).
// Hace falta porque lo que va detrás de # no llega al servidor y quien comparte no ejecuta JavaScript.
import { existsSync } from 'node:fs'
import { PLACES } from '../src/data/places.js'

const SITE = 'https://indalo-almeria.netlify.app'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function sharePage(p, hasImage) {
  const url = `${SITE}/lugar/${p.id}/`
  const title = `${p.name.es} · Indalo`
  const desc = p.text.es[0].length > 190 ? `${p.text.es[0].slice(0, 187).replace(/\s+\S*$/, '')}…` : p.text.es[0]
  const image = hasImage ? `${SITE}/social/${p.id}.jpg` : `${SITE}/social.jpg`
  const target = `/#lugar=${encodeURIComponent(p.id)}`
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Indalo" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="es_ES" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta http-equiv="refresh" content="0; url=${target}" />
</head>
<body style="font-family:system-ui,sans-serif;background:#f3e9d2;color:#3a2d26;padding:2rem">
  <p><a href="${target}">${esc(p.name.es)}: ver en el mapa de Indalo</a></p>
</body>
</html>
`
}

export default function sharePages() {
  return {
    name: 'indalo-share-pages',
    apply: 'build',
    generateBundle() {
      for (const p of PLACES) {
        const hasImage = existsSync(new URL(`../public/social/${p.id}.jpg`, import.meta.url))
        this.emitFile({ type: 'asset', fileName: `lugar/${p.id}/index.html`, source: sharePage(p, hasImage) })
      }
    },
  }
}
