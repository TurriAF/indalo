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

  // ── Provincia ─────────────────────────────────────────────
  faro: wrap(61, `
<path d="M0 104 C30 98 50 100 80 104 C110 100 130 98 160 104 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M10 108 q8 -3 16 0 M60 112 q8 -3 16 0 M118 109 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M30 104 C40 80 62 70 84 68 C104 70 118 84 128 104 Z" fill="#9c7a62"/>
<path d="M44 92 l8 -4 M70 84 l10 -2 M100 88 l8 4" fill="none" stroke-width="1.1"/>
<path d="M126 104 l6 -10 l5 4 l3 6 Z M140 104 l4 -14 l6 6 l2 8 Z" fill="#8a6a54"/>
<path d="M72 70 L74 30 L90 30 L92 70 Z" fill="${C.white}"/>
<path d="M73 52 h18" fill="none" stroke-width="1.2"/>
<rect x="70" y="26" width="24" height="5" fill="${C.ochreDark}"/>
<rect x="74" y="14" width="16" height="12" fill="${C.sky}"/>
<path d="M72 14 L82 6 L92 14 Z" fill="${C.terra}"/>
<path d="M90 19 l20 -6 M90 21 l20 4" fill="none" stroke="${C.sky}" stroke-width="2"/>
<path d="M58 70 h16 v-10 h-16 Z M90 70 h16 v-12 h-16 Z" fill="${C.white}"/>
<path d="M78 70 v-8 a4 4 0 0 1 8 0 v8" fill="${C.ochreDark}"/>`),

  monsul: wrap(67, `
<path d="M0 96 C40 94 90 98 160 94 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M14 106 q8 -3 16 0 M70 110 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 98 C30 92 60 92 96 96 C120 98 140 100 160 98 L160 104 C120 106 60 104 0 104 Z" fill="${C.sand}"/>
<path d="M96 96 C108 70 132 58 158 60 L160 98 Z" fill="${C.sand}"/>
<path d="M112 84 q14 -10 30 -12 M120 92 q12 -8 28 -10" fill="none" stroke-width="1.1"/>
<path d="M22 98 C24 76 34 56 52 50 C66 46 76 54 74 64 C72 70 64 70 62 64 C66 60 62 56 56 58 C46 64 46 82 48 98 Z" fill="#7b6556"/>
<path d="M30 92 q6 -16 14 -28 M38 96 q2 -14 8 -24" fill="none" stroke-width="1.1"/>
<circle cx="126" cy="28" r="9" fill="${C.sky}" stroke-width="1.4"/>`),

  rodalquilar: wrap(71, `
<path d="M0 116 C20 70 50 46 92 40 C126 38 148 60 160 82 L160 116 Z" fill="#c9a58a"/>
<path d="M30 104 h40 v-8 h-30 Z M44 90 h40 v-8 h-30 Z M58 76 h38 v-8 h-28 Z M72 62 h34 v-8 h-24 Z" fill="${C.warm}"/>
<path d="M36 104 v-6 M50 104 v-6 M60 90 v-6 M72 90 v-6 M74 76 v-6 M86 76 v-6 M88 62 v-6" fill="none" stroke-width="1.2"/>
<rect x="114" y="34" width="8" height="40" fill="${C.ochreDark}"/>
<path d="M112 34 h12" fill="none"/>
<path d="M118 30 q-6 -8 2 -14 q8 -6 2 -14" fill="none" stroke="#9a8a80" stroke-width="2"/>
<path d="M126 92 l3 -6 l3 6 l-3 6 Z M140 100 l2 -4 l2 4 l-2 4 Z M18 110 l2 -4 l2 4 l-2 4 Z" fill="${C.sky}" stroke-width="1.2"/>`),

  nijar: wrap(73, `
<path d="M0 116 C24 76 60 56 104 52 C134 52 150 70 160 90 L160 116 Z" fill="${C.sand}"/>
<path d="M30 100 h22 v-16 h-22 Z M50 92 h18 v-20 h-18 Z M68 86 h22 v-18 h-22 Z M88 80 h18 v-16 h-18 Z" fill="${C.white}"/>
<rect x="98" y="46" width="10" height="20" fill="${C.white}"/>
<path d="M97 46 L103 38 L109 46 Z" fill="${C.terra}"/>
<path d="M36 100 v-6 M56 92 v-6 M76 86 v-6 M94 80 v-6" fill="none" stroke-width="1.2"/>
<path d="M112 72 h34 v34 h-34 Z" fill="${C.terra}"/>
<path d="M112 78 h34 M112 84 h34 M112 90 h34 M112 96 h34 M112 102 h34" fill="none" stroke-width="2.4"/>
<path d="M112 80 h34" fill="none" stroke="${C.sea}" stroke-width="3"/>
<path d="M112 92 h34" fill="none" stroke="${C.green}" stroke-width="3"/>
<path d="M112 100 h34" fill="none" stroke="${C.sky}" stroke-width="3"/>
<path d="M110 72 h38" fill="none" stroke-width="2"/>
<path d="M14 110 C8 96 14 86 22 86 C30 86 36 96 30 110 Z" fill="${C.terra}"/>
<path d="M16 86 h12 v-4 h-12 Z" fill="${C.ochreDark}"/>
<path d="M16 96 q6 4 12 0" fill="none" stroke="${C.white}" stroke-width="1.4"/>`),

  mojacar: wrap(79, `
<path d="M0 116 C20 80 50 50 84 44 C118 42 144 70 160 100 L160 116 Z" fill="${C.sand}"/>
<path d="M30 102 h20 v-14 h-20 Z M46 94 h18 v-16 h-18 Z M60 86 h20 v-18 h-20 Z M78 78 h18 v-20 h-18 Z M94 86 h20 v-16 h-20 Z M110 96 h18 v-14 h-18 Z M64 102 h22 v-14 h-22 Z M90 104 h20 v-12 h-20 Z" fill="${C.white}"/>
<path d="M36 102 v-5 M52 94 v-5 M68 86 v-6 M84 78 v-6 M100 86 v-5 M116 96 v-5 M72 102 v-5 M98 104 v-5" fill="none" stroke-width="1.2"/>
<rect x="84" y="40" width="10" height="20" fill="${C.white}"/>
<path d="M83 40 h12" fill="none"/>
<g stroke="#c8693f" stroke-width="2.4" fill="none">
<circle cx="130" cy="30" r="3.4"/>
<path d="M130 34 v16 M120 38 h20 M130 50 l-6 10 M130 50 l6 10"/>
<path d="M118 38 C118 22 142 22 142 38"/>
</g>`),

  geoda: wrap(83, `
<path d="M6 116 C6 60 40 22 80 22 C120 22 154 60 154 116 Z" fill="#8a7466"/>
<path d="M22 112 C22 70 48 40 80 40 C112 40 138 70 138 112 Z" fill="#cfe3ea"/>
<path d="M30 110 L44 70 L52 110 Z M48 110 L60 54 L70 110 Z M66 110 L80 44 L92 110 Z M88 110 L100 58 L110 110 Z M106 110 L120 74 L128 110 Z" fill="${C.white}" stroke-width="1.3"/>
<path d="M40 48 L58 62 L50 66 Z M120 50 L104 64 L112 68 Z M80 40 L78 60 L86 58 Z" fill="${C.white}" stroke-width="1.2"/>
<path d="M60 54 L64 90 M80 44 L84 96 M100 58 L102 92" fill="none" stroke="#9cc4d2" stroke-width="1.2"/>`),

  desierto: wrap(89, `
<path d="M0 116 L0 76 C14 64 22 72 30 62 C40 50 50 66 60 56 C70 46 82 64 92 52 C104 40 116 60 128 50 C140 42 150 58 160 54 L160 116 Z" fill="#d9b98c"/>
<path d="M10 116 L16 80 M26 116 L32 72 M44 116 L50 70 M120 116 L126 66 M138 116 L144 64 M150 116 L154 70" fill="none" stroke="#a5835e" stroke-width="1.2"/>
<path d="M60 112 v-30 h12 v-6 h28 v6 h12 v30 Z" fill="${C.warm}"/>
<path d="M58 82 h56" fill="none"/>
<rect x="80" y="94" width="12" height="18" fill="${C.ochreDark}"/>
<path d="M64 88 h10 v8 h-10 Z M98 88 h10 v8 h-10 Z" fill="${C.white}" stroke-width="1.2"/>
<path d="M72 74 h28" fill="none" stroke-width="1.2"/>
<path d="M30 112 v-22 M30 98 h-6 v-6 M30 102 h6 v-8" fill="none" stroke="${C.greenDark}" stroke-width="3"/>
<circle cx="132" cy="24" r="10" fill="${C.sky}" stroke-width="1.4"/>`),

  'castillo-velez': wrap(97, `
<path d="M0 116 C20 96 34 84 50 80 C70 74 104 74 124 80 C140 86 150 98 160 116 Z" fill="#b49a7c"/>
<path d="M36 86 L36 50 L124 50 L124 86 Z" fill="${C.warm}"/>
<path d="${merlons(36, 124, 50, 5, 4, 4)}" fill="none"/>
<rect x="96" y="22" width="26" height="64" fill="${C.warm}"/>
<path d="${merlons(96, 122, 22, 4, 4, 3)}" fill="none"/>
<rect x="28" y="40" width="14" height="46" fill="${C.ochre}"/>
<path d="${merlons(28, 42, 40, 3, 3, 2.5)}" fill="none"/>
<path d="M104 40 v-6 a5 5 0 0 1 10 0 v6 Z M56 70 v-6 a4 4 0 0 1 8 0 v6 Z M74 70 v-6 a4 4 0 0 1 8 0 v6 Z" fill="${C.ochreDark}"/>
<path d="M96 60 h-10 l-6 26" fill="none" stroke-width="1.4"/>
<path d="M10 112 h12 M132 110 h14 M60 104 h20" fill="none" stroke-width="1.1"/>`),

  letreros: wrap(101, `
<path d="M0 116 L0 20 C30 10 70 8 110 14 C134 18 150 26 160 34 L160 116 Z" fill="#b99272"/>
<path d="M16 116 C16 80 22 56 44 46 C74 36 120 40 144 58 C150 70 152 92 152 116 Z" fill="#e3c9a4"/>
<path d="M20 50 C60 34 120 34 150 56" fill="none" stroke-width="2.2"/>
<g stroke="#a3361e" stroke-width="3" fill="none">
<circle cx="84" cy="62" r="4"/>
<path d="M84 67 v20 M70 72 h28 M84 87 l-7 12 M84 87 l7 12"/>
<path d="M68 72 C68 52 100 52 100 72"/>
</g>
<g stroke="#a3361e" stroke-width="2" fill="none">
<path d="M40 80 v14 M34 86 h12 M40 94 l-4 6 M40 94 l4 6"/>
<path d="M118 84 l10 -6 l10 6 M122 82 v10 M134 82 v10 M120 92 h16"/>
<circle cx="56" cy="64" r="5"/><path d="M56 56 v-4 M56 72 v4 M48 64 h-4 M64 64 h4"/>
</g>`),

  'calar-alto': wrap(103, `
<path d="M0 116 L0 94 C24 70 44 66 64 70 C84 56 104 50 124 60 C140 66 152 78 160 86 L160 116 Z" fill="#a99b82"/>
<path d="M0 116 L0 104 C30 92 60 96 90 100 C120 96 140 98 160 102 L160 116 Z" fill="${C.greenDark}"/>
<path d="M54 66 v-14 h28 v14 Z" fill="${C.white}"/>
<path d="M54 52 a14 14 0 0 1 28 0 Z" fill="${C.white}"/>
<path d="M66 38 v12" fill="none" stroke-width="2.4"/>
<path d="M96 58 v-10 h20 v10 Z" fill="${C.white}"/>
<path d="M96 48 a10 10 0 0 1 20 0 Z" fill="${C.white}"/>
<path d="M30 74 v-8 h14 v8 Z M30 66 a7 7 0 0 1 14 0 Z" fill="${C.white}"/>
<path d="M120 22 l1.5 3 l3 1.5 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1.5 Z M30 26 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1 l2 -1 Z M84 16 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1 l2 -1 Z" fill="${C.sky}" stroke-width="1"/>
<path d="M140 30 a8 8 0 1 0 6 12 a6 6 0 1 1 -6 -12 Z" fill="${C.sky}" stroke-width="1.2"/>`),

  marmol: wrap(107, `
<path d="M0 116 L0 40 C40 30 100 28 160 36 L160 116 Z" fill="#c7bfb2"/>
<path d="M10 116 v-14 h140 v14 M22 102 v-16 h116 v16 M36 86 v-16 h88 v16 M50 70 v-16 h60 v16" fill="${C.white}"/>
<path d="M30 102 v-16 M60 102 v-16 M100 102 v-16 M44 86 v-16 M90 86 v-16 M70 70 v-16" fill="none" stroke-width="1.1"/>
<path d="M18 112 h18 v-8 h-18 Z M120 112 h22 v-10 h-22 Z" fill="${C.white}"/>
<path d="M124 52 v-30 h-30 M124 22 l-6 -6 M94 22 v16" fill="none" stroke="${C.terra}" stroke-width="2.4"/>
<rect x="88" y="38" width="12" height="8" fill="${C.white}" stroke-width="1.4"/>`),

  karst: wrap(109, `
<path d="M0 116 L0 30 L44 26 L50 116 Z M110 116 L116 24 L160 30 L160 116 Z" fill="#ddd3c3"/>
<path d="M6 40 h38 M4 56 h42 M6 72 h40 M4 90 h44 M116 38 h40 M114 56 h44 M114 74 h42 M112 92 h46" fill="none" stroke="#b5a893" stroke-width="1.2"/>
<path d="M50 116 C58 96 66 90 80 88 C94 90 102 96 110 116 Z" fill="#c7b9a2"/>
<path d="M56 116 C66 108 94 108 104 116 Z" fill="${C.sea}"/>
<path d="M14 100 C14 88 30 88 30 100 Z" fill="#5b4a40"/>
<path d="M128 70 C128 60 142 60 142 70 Z" fill="#5b4a40"/>
<path d="M132 66 l2 4 M138 66 l-1 4" fill="none" stroke="${C.white}" stroke-width="1"/>
<path d="M66 112 q6 -2 12 0 M84 112 q6 -2 12 0" fill="none" stroke="${C.seaLine}" stroke-width="1.1"/>
<path d="M80 86 v-30" fill="none" stroke="${C.greenDark}" stroke-width="2"/>
<path d="M80 60 q-8 -4 -12 2 M80 58 q8 -6 12 0 M80 64 q-6 0 -10 6" fill="none" stroke="${C.greenDark}" stroke-width="2"/>`),

  millares: wrap(113, `
<path d="M0 116 C30 80 60 66 100 64 C130 64 150 76 160 90 L160 116 Z" fill="#cdb48e"/>
<path d="M14 112 C30 84 60 70 96 68" fill="none" stroke="#8d7155" stroke-width="5"/>
<path d="M36 112 C50 92 70 82 98 80" fill="none" stroke="#8d7155" stroke-width="4"/>
<path d="M58 112 C70 100 84 94 100 92" fill="none" stroke="#8d7155" stroke-width="3.4"/>
<path d="M70 106 C70 98 84 98 84 106 Z M92 98 C92 90 106 90 106 98 Z M110 108 C110 100 124 100 124 108 Z" fill="${C.warm}"/>
<path d="M130 74 C130 58 152 58 152 74 Z" fill="#b59b78"/>
<path d="M138 74 v-6 h6 v6" fill="#5b4a40"/>
<circle cx="40" cy="64" r="6" fill="${C.warm}"/>
<path d="M36 70 h8 v4 h-8 Z" fill="${C.warm}"/>`),

  laujar: wrap(127, `
<path d="M0 116 L0 58 C20 40 40 36 60 44 C80 30 104 26 124 36 C140 44 152 50 160 56 L160 116 Z" fill="${C.greenDark}"/>
<path d="M0 116 C30 94 60 86 90 86 C120 86 140 94 160 104 L160 116 Z" fill="${C.green}"/>
<path d="M20 108 q6 -4 12 0 M40 104 q6 -4 12 0 M120 106 q6 -4 12 0 M138 110 q6 -4 12 0" fill="none" stroke="${C.greenDark}" stroke-width="1.6"/>
<path d="M54 92 h20 v-14 h-20 Z M72 88 h18 v-16 h-18 Z M92 92 h20 v-14 h-20 Z" fill="${C.white}"/>
<rect x="80" y="44" width="12" height="28" fill="${C.warm}"/>
<path d="M78 44 h16 L86 34 Z" fill="${C.terra}"/>
<path d="M84 54 v-4 a2 2 0 0 1 4 0 v4" fill="none" stroke-width="1.2"/>
<path d="M60 92 v-6 M78 88 v-6 M98 92 v-6" fill="none" stroke-width="1.2"/>
<path d="M30 52 l4 -10 l4 10 Z M130 46 l4 -10 l4 10 Z M144 52 l4 -10 l4 10 Z" fill="#5f7d43" stroke-width="1.2"/>`),

  perdigones: wrap(131, `
<path d="M0 104 C40 100 90 104 160 100 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M100 110 q8 -3 16 0 M130 106 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 106 C20 100 50 98 90 102 L90 116 L0 116 Z" fill="${C.sand}"/>
<path d="M56 104 L60 18 L74 18 L78 104 Z" fill="#c07a52"/>
<path d="M58 40 h18 M58 62 h18 M57 84 h20" fill="none" stroke-width="1.2"/>
<path d="M54 18 h26 v-6 h-26 Z" fill="#a8603d"/>
<path d="M62 30 v4 M70 52 v4 M64 74 v4" fill="none" stroke-width="1.4"/>
<path d="M14 104 h26 v-14 h-26 Z M84 104 h22 v-12 h-22 Z" fill="${C.white}"/>
<path d="M12 90 h30 M82 92 h26" fill="none"/>
<path d="M120 40 q8 -3 14 0 M110 30 q6 -2 10 0" fill="none" stroke-width="1.2"/>`),

  // ——— Tanda de la provincia (2): paisajes y monumentos que faltaban ———
  salinas: wrap(137, `
<path d="M0 116 C30 112 50 114 80 112 C110 114 130 112 160 116 Z" fill="${C.sand}"/>
<path d="M4 108 C30 100 60 98 96 100 C120 102 140 98 156 102 L156 110 L4 112 Z" fill="#e7c9cf"/>
<path d="M14 106 h40 M70 104 h50 M126 104 h24" fill="none" stroke="#c9a2ab" stroke-width="1.1"/>
<path d="M118 100 L124 72 L138 72 L142 100 Z" fill="${C.white}"/>
<path d="M120 72 h20" fill="none"/>
<path d="M58 96 v-22 M66 96 v-22" fill="none" stroke="#d98a96" stroke-width="1.6"/>
<path d="M58 74 C50 70 50 56 62 54 C74 52 76 64 70 68 C66 70 62 70 62 74 Z" fill="#f0a6b2"/>
<path d="M70 68 C78 60 76 46 70 40 C66 36 62 38 62 42 C62 46 68 46 70 44" fill="none" stroke="#f0a6b2" stroke-width="3"/>
<path d="M62 42 l-5 4 l4 1 Z" fill="${C.iron}" stroke-width="1"/>
<path d="M28 98 v-14 M33 98 v-14" fill="none" stroke="#d98a96" stroke-width="1.3"/>
<path d="M28 84 C22 82 22 72 31 71 C39 70 40 78 36 81 Z" fill="#f0a6b2"/>
<path d="M36 80 C40 74 40 64 36 60 l-4 3" fill="none" stroke="#f0a6b2" stroke-width="2.4"/>
<path d="M96 30 q6 -4 12 0 q6 -4 12 0 M20 36 q5 -3 10 0 q5 -3 10 0" fill="none" stroke-width="1.3"/>`),

  genoveses: wrap(139, `
<path d="M0 92 C40 90 120 90 160 92 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M30 104 q8 -3 16 0 M100 108 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 96 C40 108 120 108 160 96 L160 118 L0 118 Z" fill="${C.sand}"/>
<path d="M0 92 C10 70 24 62 40 70 C46 74 50 84 52 94 L0 96 Z" fill="#a98a72"/>
<path d="M120 94 C126 70 140 58 160 60 L160 96 Z" fill="#b39478"/>
<path d="M126 82 l10 -6 M134 90 l12 -8" fill="none" stroke-width="1.1"/>
<path d="M78 104 v-26" fill="none" stroke="${C.iron}" stroke-width="2.4"/>
<path d="M58 80 C64 66 92 64 100 78 C92 74 66 74 58 80 Z" fill="${C.greenDark}"/>
<path d="M64 72 C70 62 88 60 96 70 C88 68 72 68 64 72 Z" fill="${C.green}"/>
<path d="M10 70 q3 -4 6 0 M26 64 q3 -4 6 0" fill="none" stroke-width="1"/>`),

  'plataforma-solar': wrap(149, `
<path d="M0 116 C30 98 70 94 100 96 C130 98 150 104 160 116 Z" fill="#d9b98c"/>
<path d="M74 96 L76 26 L88 26 L90 96 Z" fill="${C.white}"/>
<rect x="72" y="20" width="20" height="8" fill="${C.ochreDark}"/>
<path d="M76 40 h12 M76 58 h12 M76 76 h12" fill="none" stroke-width="1.2"/>
<path d="M82 24 l-26 -14 M82 24 l28 -12" fill="none" stroke="${C.sky}" stroke-width="1.6"/>
<g fill="#8fb3c4" stroke-width="1.3">
<path d="M10 104 l14 -6 l4 6 l-14 6 Z M34 106 l14 -6 l4 6 l-14 6 Z M104 106 l14 -6 l4 6 l-14 6 Z M128 104 l14 -6 l4 6 l-14 6 Z"/>
<path d="M24 92 l12 -5 l3 5 l-12 5 Z M46 94 l12 -5 l3 5 l-12 5 Z M100 94 l12 -5 l3 5 l-12 5 Z M122 92 l12 -5 l3 5 l-12 5 Z"/>
</g>
<path d="M20 108 v6 M44 110 v6 M114 110 v6 M138 108 v6 M32 96 v5 M54 98 v5 M110 98 v5 M132 96 v5" fill="none" stroke-width="1.2"/>
<circle cx="132" cy="22" r="9" fill="${C.sky}" stroke-width="1.4"/>`),

  'castillo-tabernas': wrap(151, `
<path d="M0 116 C20 100 34 70 62 56 C90 46 120 58 138 80 C148 92 154 104 160 116 Z" fill="#d2b08a"/>
<path d="M20 116 L28 96 M120 116 L130 98 M40 116 L46 102" fill="none" stroke="#a5835e" stroke-width="1.2"/>
<path d="M50 66 L50 44 L60 44 L60 40 L70 40 L70 46 L84 46 L84 62 Z" fill="${C.warm}"/>
<path d="${merlons(50, 60, 44, 3, 3, 3)}" fill="none"/>
<path d="M92 60 L92 34 L106 34 L106 40 L110 46 L108 66 Z" fill="${C.warm}"/>
<path d="M92 34 l4 -4 l3 4 l4 -3 l3 3" fill="none"/>
<path d="M84 62 L92 60" fill="none"/>
<path d="M98 46 v6 M56 52 v5" fill="none" stroke-width="1.6"/>
<path d="M30 104 q20 -6 40 -4" fill="none" stroke-width="1.1"/>`),

  minihollywood: wrap(157, `
<path d="M0 116 C40 108 120 108 160 116 Z" fill="#d9b98c"/>
<path d="M14 110 V62 H44 V54 H58 V110 Z" fill="#c9915e"/>
<path d="M12 62 h48" fill="none"/>
<rect x="22" y="72" width="10" height="10" fill="${C.white}" stroke-width="1.2"/>
<path d="M36 110 v-20 h12 v20" fill="${C.ochreDark}"/>
<path d="M62 110 V50 H104 V110 Z" fill="${C.warm}"/>
<path d="M58 50 h50 M62 78 h42" fill="none"/>
<path d="M66 44 h34 v-10 h-34 Z" fill="${C.white}" stroke-width="1.4"/>
<path d="M72 39 h22" fill="none" stroke="${C.terra}" stroke-width="2"/>
<path d="M76 110 v-18 l7 4 l7 -4 v18" fill="${C.ochreDark}"/>
<rect x="66" y="56" width="10" height="12" fill="${C.white}" stroke-width="1.2"/>
<rect x="90" y="56" width="10" height="12" fill="${C.white}" stroke-width="1.2"/>
<path d="M108 110 V66 H146 V110 Z" fill="#b98756"/>
<path d="M104 66 h46" fill="none"/>
<path d="M114 110 v-16 h10 v16 M130 80 h10 v10 h-10 Z" fill="${C.white}" stroke-width="1.2"/>
<path d="M148 110 v-14 M148 100 h-5 v-5 M148 104 h5 v-7" fill="none" stroke="${C.greenDark}" stroke-width="2.6"/>`),

  'vela-blanca': wrap(163, `
<path d="M0 106 C40 102 90 106 160 104 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M14 112 q8 -3 16 0 M120 110 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M30 106 C40 80 56 56 84 50 C108 46 126 64 136 106 Z" fill="#9c7a62"/>
<path d="M50 96 l8 -10 M70 92 l10 -14 M110 94 l-6 -12" fill="none" stroke-width="1.1"/>
<path d="M74 52 L76 20 L96 20 L98 52 Z" fill="${C.white}"/>
<path d="M72 20 h28" fill="none"/>
<path d="${merlons(74, 98, 20, 4, 3, 3)}" fill="none"/>
<path d="M82 36 h8 v10 h-8 Z" fill="${C.ochreDark}" stroke-width="1.2"/>
<path d="M78 28 h4 M90 28 h4" fill="none" stroke-width="1.4"/>`),

  'castillo-cuevas': wrap(167, `
<path d="M0 116 C30 108 130 108 160 116 Z" fill="${C.sand}"/>
<path d="M14 110 V64 H124 V110 Z" fill="${C.warm}"/>
<path d="${merlons(14, 124, 64)}" fill="none"/>
<path d="M88 110 V34 H128 V110 Z" fill="${C.ochre}"/>
<path d="${merlons(88, 128, 34)}" fill="none"/>
<path d="M60 110 v-20 a8 8 0 0 1 16 0 v20" fill="${C.ochreDark}"/>
<path d="M100 50 h6 v10 h-6 Z M112 50 h6 v10 h-6 Z M100 74 h6 v10 h-6 Z" fill="${C.white}" stroke-width="1.2"/>
<path d="M24 78 h8 M40 78 h8" fill="none" stroke-width="1.4"/>
<path d="M140 110 C138 96 144 86 150 86 C156 88 156 100 152 110 Z" fill="${C.green}"/>`),

  finana: wrap(173, `
<path d="M0 116 C20 82 48 64 80 62 C112 62 140 82 160 116 Z" fill="#c9a888"/>
<path d="M30 98 L30 80 L72 72 L118 76 L132 92 L132 100" fill="${C.ochre}"/>
<path d="${merlons(30, 72, 80, 4, 3, 4)}" fill="none"/>
<path d="M60 74 L60 52 L78 52 L78 72" fill="${C.ochre}"/>
<path d="${merlons(60, 78, 52, 4, 3, 3)}" fill="none"/>
<path d="M66 60 v6" fill="none" stroke-width="1.6"/>
<path d="M14 110 h20 v-10 h-20 Z M40 112 h18 v-10 h-18 Z M120 112 h22 v-10 h-22 Z" fill="${C.white}"/>
<path d="M12 100 h24 M38 102 h22 M118 102 h26" fill="none"/>`),

  'sierra-maria': wrap(179, `
<path d="M0 116 L0 84 L30 50 L52 66 L80 30 L108 60 L126 46 L160 80 L160 116 Z" fill="#b8a48c"/>
<path d="M74 38 L80 30 L88 40 Z M24 58 L30 50 L36 58 Z" fill="${C.white}" stroke-width="1.3"/>
<path d="M0 116 C30 94 70 92 100 96 C130 98 150 104 160 116 Z" fill="${C.green}"/>
<g fill="${C.greenDark}" stroke-width="1.4">
<path d="M22 104 l8 -20 l8 20 Z M44 100 l7 -18 l7 18 Z M100 102 l8 -20 l8 20 Z M122 106 l7 -16 l7 16 Z M70 108 l8 -18 l8 18 Z"/>
</g>
<path d="M30 104 v6 M51 100 v6 M108 102 v6 M129 106 v5 M78 108 v5" fill="none" stroke-width="1.4"/>`),

  'purchena-alcazaba': wrap(181, `
<path d="M0 116 C14 86 40 52 74 44 C108 40 140 70 160 116 Z" fill="#bfa184"/>
<path d="M62 50 L62 26 L84 26 L84 48" fill="${C.ochre}"/>
<path d="${merlons(62, 84, 26, 4, 3, 3)}" fill="none"/>
<path d="M70 34 v6" fill="none" stroke-width="1.6"/>
<path d="M44 58 L62 50 M84 48 L104 54" fill="none" stroke-width="2.4"/>
<path d="M20 112 h22 v-14 h-22 Z M46 112 h20 v-12 h-20 Z M98 112 h22 v-14 h-22 Z M124 112 h20 v-12 h-20 Z" fill="${C.white}"/>
<path d="M18 98 h26 M44 100 h24 M96 98 h26 M122 100 h24" fill="none"/>
<rect x="74" y="88" width="10" height="24" fill="${C.white}"/>
<path d="M73 88 L79 80 L85 88 Z" fill="${C.terra}"/>`),

  villaricos: wrap(191, `
<path d="M0 100 C40 98 120 100 160 98 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M20 108 q8 -3 16 0 M110 110 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 102 C30 94 70 92 110 96 L110 108 L0 110 Z" fill="${C.sand}"/>
<path d="M18 98 v-30 M32 98 v-38 M46 98 v-24" fill="none" stroke="${C.warm}" stroke-width="7"/>
<path d="M18 98 v-30 M32 98 v-38 M46 98 v-24" fill="none" stroke-width="1"/>
<path d="M12 98 h42" fill="none"/>
<path d="M14 66 h8 M28 58 h8" fill="none"/>
<path d="M114 96 L120 50 L132 50 L138 96 Z" fill="${C.warm}"/>
<path d="${merlons(118, 134, 50, 3, 3, 3)}" fill="none"/>
<path d="M60 96 q10 -4 20 0 l-4 6 h-12 Z" fill="${C.terra}"/>
<path d="M70 92 v-14 l8 10 Z" fill="${C.white}" stroke-width="1.2"/>`),

  'isleta-moro': wrap(193, `
<path d="M0 96 C40 94 120 96 160 94 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M30 108 q8 -3 16 0 M86 112 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 98 C10 88 30 86 50 90 L66 98 L0 104 Z" fill="#9c7a62"/>
<path d="M8 90 h14 v-10 h-14 Z M24 90 h12 v-12 h-12 Z M38 92 h14 v-10 h-14 Z" fill="${C.white}"/>
<path d="M6 80 h18 M22 78 h16 M36 82 h18" fill="none"/>
<path d="M104 96 C106 72 120 56 136 58 C150 62 156 80 156 96 Z" fill="#8a6a54"/>
<path d="M116 80 l8 -10 M136 76 l6 8" fill="none" stroke-width="1.1"/>
<path d="M68 104 q10 -4 22 0 l-4 6 h-14 Z" fill="${C.sea}" stroke-width="1.4"/>
<path d="M68 104 q10 -4 22 0" fill="none" stroke="${C.terra}" stroke-width="2"/>
<path d="M80 100 v-12" fill="none" stroke-width="1.4"/>`),

  'cala-san-pedro': wrap(197, `
<path d="M30 100 C60 96 100 96 130 100 L130 118 L30 118 Z" fill="${C.sea}"/>
<path d="M54 110 q8 -3 16 0 M90 108 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 116 L0 40 C10 34 24 44 30 60 C36 76 40 92 44 104 L34 116 Z" fill="#a98a72"/>
<path d="M160 116 L160 36 C150 30 136 40 128 58 C120 76 118 92 116 104 L126 116 Z" fill="#a98a72"/>
<path d="M40 104 C60 98 100 98 120 104 L118 110 C100 106 60 106 42 110 Z" fill="${C.sand}"/>
<path d="M134 56 L136 38 L152 38 L152 56 Z" fill="${C.warm}"/>
<path d="${merlons(136, 152, 38, 3, 3, 3)}" fill="none"/>
<path d="M14 58 l6 6 M140 70 l8 -6" fill="none" stroke-width="1.1"/>
<path d="M76 96 v-14" fill="none" stroke="${C.iron}" stroke-width="2"/>
<path d="M66 84 C70 76 84 76 88 84 C82 82 72 82 66 84 Z" fill="${C.greenDark}"/>`),

  'cabo-gata': wrap(199, `
<path d="M0 90 C40 88 120 90 160 88 L160 118 L0 118 Z" fill="${C.sea}"/>
<path d="M10 100 q8 -3 16 0 M60 108 q8 -3 16 0 M120 102 q8 -3 16 0" fill="none" stroke="${C.seaLine}" stroke-width="1.2"/>
<path d="M0 90 L0 46 C14 42 26 54 34 70 C40 80 44 86 50 92 Z" fill="#8a6a54"/>
<path d="M58 100 L62 66 L68 58 L74 68 L78 100 Z" fill="#7b6556"/>
<path d="M88 104 L92 74 L98 66 L102 72 L106 104 Z" fill="#7b6556"/>
<path d="M114 98 L118 82 L124 78 L128 98 Z M134 100 L136 88 L142 86 L144 100 Z" fill="#7b6556"/>
<path d="M64 76 l6 8 M94 82 l6 6" fill="none" stroke-width="1.1"/>
<path d="M14 50 L16 30 L26 30 L28 50 Z" fill="${C.white}"/>
<rect x="15" y="24" width="12" height="7" fill="${C.sky}"/>
<path d="M14 24 L21 18 L28 24 Z" fill="${C.terra}"/>`),
}

await mkdir('public/art', { recursive: true })
for (const [name, svg] of Object.entries(art)) await writeFile(`public/art/${name}.svg`, svg)
console.log(Object.keys(art).length, 'ilustraciones')
