// Genera las ilustraciones de los monumentos (SVG propios con trazo de tinta temblón y aguadas)
import { mkdir, writeFile } from 'node:fs/promises'

const C = { ochre: '#d8a368', ochreDark: '#b07a45', white: '#fbf7ee', warm: '#f2d7a8', rose: '#efc9b4', sea: '#86bccf', seaLine: '#4f8fae', green: '#a8c27a', greenDark: '#7d9c55', sand: '#efd79b', terra: '#c8693f', iron: '#5b4a40', sky: '#f2c15e' }

const wrap = (seed, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130" width="160" height="130">
<defs>
<filter id="t" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
<filter id="a" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="${seed + 9}"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
</defs>
<ellipse cx="80" cy="118" rx="66" ry="8" fill="#3a2d26" opacity="0.13" filter="url(#a)"/>
<g filter="url(#t)" stroke="#3a2d26" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
${body}
</g>
</svg>
`

// Almenas a lo largo de un muro horizontal
const merlons = (x0, x1, y, w = 5, h = 4, gap = 4) => {
  let d = `M${x0} ${y}`
  for (let x = x0; x + w <= x1; x += w + gap) d += ` L${x} ${y - h} L${x + w} ${y - h} L${x + w} ${y} L${Math.min(x + w + gap, x1)} ${y}`
  return d
}
const palm = (x, y, s = 1) => `<path d="M${x} ${y} q${2 * s} ${-14 * s} ${-1 * s} ${-28 * s}" fill="none" stroke-width="2.4"/>
<path d="M${x - s} ${y - 28 * s} q${-10 * s} ${-2 * s} ${-15 * s} ${6 * s} M${x - s} ${y - 28 * s} q${10 * s} ${-4 * s} ${15 * s} ${4 * s} M${x - s} ${y - 28 * s} q${-6 * s} ${-9 * s} ${-13 * s} ${-8 * s} M${x - s} ${y - 28 * s} q${7 * s} ${-9 * s} ${13 * s} ${-7 * s} M${x - s} ${y - 28 * s} q${1 * s} ${-9 * s} ${-2 * s} ${-12 * s}" fill="none" stroke="${C.greenDark}" stroke-width="2.6"/>`

const art = {
  alcazaba: wrap(3, `
<path d="M6 116 C30 92 48 70 80 62 C112 56 136 84 154 116 Z" fill="${C.sand}"/>
<path d="M18 104 L18 84 L58 70 L58 66 L104 60 L104 64 L140 82 L140 104" fill="${C.ochre}"/>
<path d="${merlons(18, 58, 84)}" fill="none"/>
<path d="M58 70 L104 64" fill="none"/>
<path d="${merlons(104, 140, 82)}" fill="none"/>
<rect x="88" y="30" width="22" height="36" fill="${C.ochre}"/>
<path d="${merlons(88, 110, 30, 4, 4, 2.5)}" fill="none"/>
<rect x="30" y="64" width="14" height="22" fill="${C.ochreDark}"/>
<path d="${merlons(30, 44, 64, 3, 3, 2.5)}" fill="none"/>
<rect x="126" y="66" width="13" height="18" fill="${C.ochreDark}"/>
<path d="M96 46 L96 52 M102 46 L102 52 M95 66 v-6 a3 3 0 0 1 8 0 v6" fill="none"/>
<path d="M30 98 h12 M70 92 h16 M110 96 h12 M50 104 h10" fill="none" stroke-width="1.1"/>
${palm(60, 104, 0.9)}`),

  muralla: wrap(5, `
<path d="M2 116 C20 60 40 44 56 46 C68 48 74 92 80 100 C86 92 96 50 112 40 C128 32 146 64 158 116 Z" fill="${C.sand}"/>
<path d="M20 70 C36 58 48 52 56 52 C66 54 72 90 80 98 C88 90 96 58 110 46 C122 40 134 46 144 58" fill="none" stroke="${C.ochreDark}" stroke-width="5"/>
<path d="M20 70 C36 58 48 52 56 52 C66 54 72 90 80 98 C88 90 96 58 110 46 C122 40 134 46 144 58" fill="none"/>
<rect x="24" y="56" width="10" height="13" fill="${C.ochre}"/><rect x="48" y="40" width="10" height="13" fill="${C.ochre}"/>
<rect x="64" y="66" width="10" height="13" fill="${C.ochre}"/><rect x="76" y="86" width="10" height="13" fill="${C.ochre}"/>
<rect x="90" y="62" width="10" height="13" fill="${C.ochre}"/><rect x="104" y="36" width="10" height="13" fill="${C.ochre}"/>
<rect x="128" y="40" width="10" height="13" fill="${C.ochre}"/>
<path d="M10 108 q6 -6 12 0 M120 104 q6 -6 12 0 M60 110 q5 -5 10 0" fill="${C.green}" stroke-width="1.2"/>`),

  'san-cristobal': wrap(11, `
<path d="M4 116 C28 84 52 58 80 54 C108 58 132 84 156 116 Z" fill="${C.sand}"/>
<rect x="30" y="80" width="14" height="18" fill="${C.ochre}"/><path d="${merlons(30, 44, 80, 3, 3, 2.5)}" fill="none"/>
<rect x="116" y="80" width="14" height="18" fill="${C.ochre}"/><path d="${merlons(116, 130, 80, 3, 3, 2.5)}" fill="none"/>
<path d="M44 92 C56 80 66 70 72 66 M116 92 C104 80 94 70 88 66" fill="none" stroke="${C.ochreDark}" stroke-width="4"/>
<path d="M70 58 h20 v-8 h-20 Z" fill="${C.warm}"/>
<path d="M73 50 L77 26 L83 26 L87 50 Z" fill="${C.white}"/>
<path d="M77 29 C72 30 67 28 63 24 L64 21 C68 24 72 25 77 25 Z M83 29 C88 30 93 28 97 24 L96 21 C92 24 88 25 83 25 Z" fill="${C.white}" stroke-width="1.4"/>
<circle cx="80" cy="20" r="4.4" fill="${C.white}"/>
<path d="M80 34 v14" fill="none" stroke-width="1"/>
<path d="M60 104 h10 M92 100 h12" fill="none" stroke-width="1.1"/>`),

  catedral: wrap(17, `
<path d="M14 112 L14 58 L118 58 L118 112 Z" fill="${C.warm}"/>
<path d="${merlons(14, 118, 58, 6, 5, 4)}" fill="none"/>
<rect x="118" y="28" width="28" height="84" fill="${C.warm}"/>
<path d="${merlons(118, 146, 28, 5, 5, 3)}" fill="none"/>
<path d="M126 50 v-8 a6 6 0 0 1 12 0 v8 Z" fill="${C.ochreDark}"/>
<rect x="6" y="50" width="16" height="62" fill="${C.ochre}"/><path d="${merlons(6, 22, 50, 3, 4, 3.5)}" fill="none"/>
<path d="M56 112 v-26 a10 10 0 0 1 20 0 v26" fill="${C.ochreDark}"/>
<path d="M52 112 v-28 a14 14 0 0 1 28 0 v28" fill="none"/>
<circle cx="98" cy="80" r="7" fill="${C.sky}"/>
<path d="M98 69 v-4 M98 91 v4 M87 80 h-4 M109 80 h4 M90 72 l-3 -3 M106 88 l3 3 M90 88 l-3 3 M106 72 l3 -3" fill="none" stroke-width="1.4"/>
<path d="M34 70 v8 M42 70 v8 M130 64 v8 M136 64 v8" fill="none"/>`),

  'plaza-vieja': wrap(23, `
<rect x="10" y="46" width="140" height="66" fill="${C.rose}"/>
<path d="M10 46 L80 30 L150 46" fill="${C.terra}"/>
<path d="M18 112 v-18 a8 8 0 0 1 16 0 v18 M42 112 v-18 a8 8 0 0 1 16 0 v18 M102 112 v-18 a8 8 0 0 1 16 0 v18 M126 112 v-18 a8 8 0 0 1 16 0 v18" fill="${C.white}"/>
<path d="M22 56 h10 v12 h-10 Z M46 56 h10 v12 h-10 Z M104 56 h10 v12 h-10 Z M128 56 h10 v12 h-10 Z" fill="${C.white}"/>
<path d="M10 80 h140" fill="none" stroke-width="1.3"/>
<circle cx="80" cy="40" r="4" fill="${C.white}"/>
<rect x="74" y="58" width="12" height="54" fill="${C.white}"/>
<path d="M70 58 h20 M72 112 h16 v-4 h-16" fill="none"/>
<path d="M80 58 L80 50 M76 52 L80 46 L84 52" fill="none"/>`),

  refugios: wrap(29, `
<path d="M4 116 L4 60 L156 60 L156 116 Z" fill="${C.warm}"/>
<path d="M4 60 L156 60" fill="none"/>
<path d="M34 116 V82 a46 34 0 0 1 92 0 V116 Z" fill="#6b5a4e"/>
<path d="M50 116 V88 a30 22 0 0 1 60 0 V116 Z" fill="#4a3b33"/>
<path d="M64 116 V94 a16 12 0 0 1 32 0 V116 Z" fill="#2c221d"/>
<path d="M34 82 a46 34 0 0 1 92 0" fill="none" stroke-width="2.4"/>
<path d="M80 50 v-14 M74 36 h12 l-2 6 h-8 Z" fill="${C.sky}"/>
<path d="M14 72 h10 M138 76 h10 M16 96 h8 M138 100 h10" fill="none" stroke-width="1.1"/>
<path d="M68 104 l24 0" fill="none" stroke="${C.sky}" stroke-width="1.4"/>`),

  purchena: wrap(31, `
<path d="M20 112 L20 40 L140 40 L140 112 Z" fill="${C.white}"/>
<path d="M20 40 L20 30 L140 30 L140 40" fill="${C.warm}"/>
<path d="M60 30 C60 10 100 10 100 30" fill="${C.ochre}"/>
<path d="M80 14 v-6" fill="none"/>
<path d="M30 52 h14 v18 h-14 Z M54 52 h14 v18 h-14 Z M92 52 h14 v18 h-14 Z M116 52 h14 v18 h-14 Z M30 84 h14 v18 h-14 Z M116 84 h14 v18 h-14 Z" fill="${C.sea}"/>
<path d="M28 72 h18 M52 72 h18 M90 72 h18 M114 72 h18" fill="none" stroke-width="1.3"/>
<path d="M64 112 v-22 a16 16 0 0 1 32 0 v22" fill="${C.ochreDark}"/>
<path d="M30 24 c-4 -6 -10 -2 -6 2 c-4 2 0 8 6 -2 c6 10 10 4 6 2 c4 -4 -2 -8 -6 -2" fill="${C.terra}" stroke-width="1.2"/>
<path d="M130 22 c-4 -6 -10 -2 -6 2 c-4 2 0 8 6 -2 c6 10 10 4 6 2 c4 -4 -2 -8 -6 -2" fill="${C.terra}" stroke-width="1.2"/>
<path d="M80 22 c-3 -5 -8 -2 -5 2 c-3 2 0 6 5 -2 c5 8 8 4 5 2 c3 -3 -2 -7 -5 -2" fill="${C.sky}" stroke-width="1.1"/>`),

  'cable-ingles': wrap(37, `
<path d="M8 88 C40 84 120 92 152 88 C162 96 158 118 146 118 L14 118 C2 118 -2 96 8 88 Z" fill="${C.sea}"/>
<path d="M10 100 q8 -4 16 0 M50 106 q8 -4 16 0 M100 102 q8 -4 16 0 M130 110 q8 -4 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.4"/>
<path d="M4 48 L156 48 L156 60 L4 60 Z" fill="${C.iron}"/>
<path d="M4 48 L20 60 L36 48 L52 60 L68 48 L84 60 L100 48 L116 60 L132 48 L148 60 L156 54" fill="none" stroke="#d9c9b4" stroke-width="1.3"/>
<path d="M14 60 V108 M46 60 V108 M78 60 V108 M110 60 V108 M142 60 V108" fill="none" stroke-width="3.2"/>
<path d="M14 66 L46 100 M46 66 L14 100 M46 66 L78 100 M78 66 L46 100 M78 66 L110 100 M110 66 L78 100 M110 66 L142 100 M142 66 L110 100" fill="none" stroke-width="1.2"/>
<path d="M24 46 v-12 h26 v12 Z" fill="${C.terra}"/>
<circle cx="30" cy="47" r="2.4" fill="#3a2d26"/><circle cx="44" cy="47" r="2.4" fill="#3a2d26"/>
<path d="M27 34 l4 -5 l6 3 l5 -4 l5 6" fill="#7a5c48" stroke-width="1.2"/>
<path d="M56 46 v-10 h24 v10 Z" fill="${C.terra}"/>`),

  estacion: wrap(41, `
<rect x="8" y="56" width="36" height="56" fill="${C.rose}"/>
<rect x="116" y="56" width="36" height="56" fill="${C.rose}"/>
<path d="M44 112 V50 C44 22 116 22 116 50 V112 Z" fill="${C.warm}"/>
<path d="M54 112 V56 C54 36 106 36 106 56 V112 Z" fill="${C.sea}"/>
<path d="M80 38 V112 M58 64 H102 M56 84 H104 M66 42 L66 112 M94 42 L94 112" fill="none" stroke-width="1.2"/>
<circle cx="80" cy="30" r="7" fill="${C.white}"/>
<path d="M80 30 v-4 M80 30 h3" fill="none" stroke-width="1.2"/>
<path d="M8 56 h36 M116 56 h36 M4 56 L26 46 L48 56 M112 56 L134 46 L156 56" fill="${C.terra}"/>
<path d="M18 68 h16 v20 h-16 Z M126 68 h16 v20 h-16 Z" fill="${C.sea}"/>
<path d="M8 98 h36 M116 98 h36" fill="none" stroke="${C.terra}" stroke-width="2.4"/>`),

  zapillo: wrap(43, `
<circle cx="122" cy="44" r="13" fill="${C.sky}" stroke="${C.ochreDark}"/>
<path d="M14 62 C40 56 120 66 146 60 C158 62 160 90 150 92 L10 92 C0 90 2 64 14 62 Z" fill="${C.sea}"/>
<path d="M12 72 q8 -4 16 0 M48 80 q8 -4 16 0 M92 74 q8 -4 16 0 M128 82 q8 -4 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.4"/>
<path d="M8 92 C30 86 60 96 100 90 C130 86 150 92 154 92 C162 104 150 118 140 118 L20 118 C8 118 0 104 8 92 Z" fill="${C.sand}"/>
<path d="M10 92 C30 86 60 96 100 90 C130 86 150 92 152 92" fill="none" stroke="${C.white}" stroke-width="3"/>
${palm(26, 112, 1.1)}
${palm(140, 114, 0.9)}
<path d="M86 108 L92 80" fill="none" stroke-width="1.6"/>
<path d="M72 84 C76 72 106 72 112 84 Z" fill="${C.terra}"/>
<path d="M82 84 C84 76 92 74 92 84 M92 84 C94 76 102 76 102 84" fill="${C.white}" stroke-width="1.2"/>`),
  // Roquetas de Mar: castillo de Santa Ana con su baluarte y el faro de 1863 al lado
  'santa-ana': wrap(47, `
<path d="M4 116 C24 104 60 100 92 102 C120 104 140 108 156 116 Z" fill="${C.sand}"/>
<path d="M108 116 C122 110 140 110 156 116 Z" fill="${C.sea}"/>
<path d="M12 106 L12 74 L78 74 L78 106 Z" fill="${C.ochre}"/>
<path d="${merlons(12, 78, 74)}" fill="none"/>
<path d="M78 106 L78 80 L96 88 L96 106 Z" fill="${C.ochreDark}"/>
<rect x="22" y="50" width="22" height="26" fill="${C.ochre}"/>
<path d="${merlons(22, 44, 50, 4, 4, 2.5)}" fill="none"/>
<path d="M40 106 v-12 a5 5 0 0 1 10 0 v12" fill="${C.iron}"/>
<path d="M30 60 v6 M36 60 v6" fill="none"/>
<path d="M20 88 h10 M58 84 h12 M60 96 h8" fill="none" stroke-width="1.1"/>
<path d="M112 106 L116 40 L132 40 L136 106 Z" fill="${C.white}"/>
<path d="M114 72 h20 M115 56 h18" fill="none" stroke="${C.terra}" stroke-width="3"/>
<rect x="114" y="30" width="20" height="11" fill="${C.sky}"/>
<path d="M111 30 L124 20 L137 30 Z" fill="${C.terra}"/>
<path d="M124 20 v-5" fill="none"/>
<path d="M98 106 h50" fill="none"/>
<path d="M140 28 l10 -4 M140 35 l11 1" fill="none" stroke="${C.sky}" stroke-width="2"/>`),
  // Aguadulce: acantilados de la sierra, el puerto deportivo y sus veleros
  aguadulce: wrap(53, `
<path d="M4 116 L4 40 C14 30 26 34 32 44 C40 54 46 50 54 60 C60 70 58 86 66 98 L70 116 Z" fill="${C.ochre}"/>
<path d="M12 52 l8 10 M24 66 l10 6 M18 84 l10 4 M40 76 l8 10" fill="none" stroke="${C.ochreDark}" stroke-width="1.4"/>
<path d="M64 116 C86 106 120 106 156 112 L156 116 Z" fill="${C.sea}"/>
<path d="M66 100 L152 100 L152 104 L66 104 Z" fill="${C.warm}"/>
<path d="M84 104 v12 M104 104 v12 M124 104 v12 M144 104 v12" fill="none" stroke-width="1.4"/>
<path d="M90 98 L90 52 L108 96 Z" fill="${C.white}"/>
<path d="M88 52 v48" fill="none"/>
<path d="M82 100 h28 l-4 6 h-20 Z" fill="${C.white}"/>
<path d="M128 98 L128 64 L142 96 Z" fill="${C.white}"/>
<path d="M126 64 v36" fill="none"/>
<path d="M120 100 h24 l-3 5 h-18 Z" fill="${C.terra}"/>
<path d="M76 112 q6 -3 12 0 M112 112 q6 -3 12 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
${palm(60, 100, 0.8)}`),
  estadio: wrap(59, `
<path d="M14 82 L14 92 A66 26 0 0 0 146 92 L146 82" fill="${C.white}"/>
<path d="M14 92 A66 26 0 0 0 146 92" fill="none"/>
<path d="M30 102 v8 M56 110 v6 M80 112 v6 M104 110 v6 M130 102 v8" fill="none" stroke-width="1.2"/>
<ellipse cx="80" cy="80" rx="66" ry="30" fill="${C.white}"/>
<path d="M14.0 80.0 L15.7 73.3 L23.5 74.7 L22.0 80.0 Z M20.5 67.0 L28.4 61.3 L34.7 65.0 L27.7 69.6 Z M38.8 56.5 L51.4 53.0 L54.8 58.4 L43.8 61.2 Z M65.3 50.8 L80.0 50.0 L80.0 56.0 L67.1 56.6 Z M94.7 50.8 L108.6 53.0 L105.2 58.4 L92.9 56.6 Z M121.2 56.5 L131.6 61.3 L125.3 65.0 L116.2 61.2 Z M139.5 67.0 L144.3 73.3 L136.5 74.7 L132.3 69.6 Z" fill="#c8323a" stroke-width="1.2"/>
<ellipse cx="80" cy="82" rx="50" ry="19" fill="${C.warm}"/>
<ellipse cx="80" cy="84" rx="40" ry="14" fill="${C.green}"/>
<path d="M80 70 v28 M40 84 h80" fill="none" stroke="${C.white}" stroke-width="1.3"/>
<ellipse cx="80" cy="84" rx="7" ry="3" fill="none" stroke="${C.white}" stroke-width="1.3"/>
<path d="M22 66 v-30 M138 66 v-30" fill="none" stroke-width="2"/>
<rect x="16" y="30" width="12" height="7" fill="${C.sky}" stroke-width="1.4"/>
<rect x="132" y="30" width="12" height="7" fill="${C.sky}" stroke-width="1.4"/>
<path d="M80 52 v-20" fill="none" stroke-width="1.6"/>
<path d="M80 32 h16 l-3 4 l3 4 h-16" fill="#c8323a" stroke-width="1.4"/>
<path d="M85 33 v6 M90 33 v6" fill="none" stroke="${C.white}" stroke-width="1.6"/>`),
}

await mkdir('public/art', { recursive: true })
for (const [name, svg] of Object.entries(art)) await writeFile(`public/art/${name}.svg`, svg)
console.log(Object.keys(art).length, 'ilustraciones')
