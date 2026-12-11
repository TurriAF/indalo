// Pasa un horario de OpenStreetMap (opening_hours) a texto legible: «Tu-Sa 10:30-13:30; Su 11:00-13:00» →
// «mar–sáb 10:30–13:30 · dom 11:00–13:00». Solo cambia nombres y signos; si hay algo raro, se queda como está.
const DAYS = {
  es: { Mo: 'lun', Tu: 'mar', We: 'mié', Th: 'jue', Fr: 'vie', Sa: 'sáb', Su: 'dom', PH: 'festivos', SH: 'vacaciones escolares' },
  en: { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'public holidays', SH: 'school holidays' },
}
const MONTHS = {
  es: { Jan: 'ene', Feb: 'feb', Mar: 'mar', Apr: 'abr', May: 'may', Jun: 'jun', Jul: 'jul', Aug: 'ago', Sep: 'sep', Oct: 'oct', Nov: 'nov', Dec: 'dic' },
  en: { Jan: 'Jan', Feb: 'Feb', Mar: 'Mar', Apr: 'Apr', May: 'May', Jun: 'Jun', Jul: 'Jul', Aug: 'Aug', Sep: 'Sep', Oct: 'Oct', Nov: 'Nov', Dec: 'Dec' },
}
const WORDS = {
  es: { '24/7': 'abierto siempre', off: 'cerrado', closed: 'cerrado' },
  en: { '24/7': 'always open', off: 'closed', closed: 'closed' },
}

export function readableHours(value, lang = 'es') {
  if (!value) return null
  const d = DAYS[lang] ?? DAYS.es, m = MONTHS[lang] ?? MONTHS.es, w = WORDS[lang] ?? WORDS.es
  if (w[value.trim()]) return w[value.trim()]
  return value
    .split(';')
    .map((part) => part.trim()
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b/g, (x) => d[x])
      .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (x) => m[x])
      .replace(/\b(off|closed)\b/g, (x) => w[x])
      .replace(/(\S)-(\S)/g, '$1–$2')
      .replace(/\s*,\s*/g, ', '))
    .filter(Boolean)
    .join(' · ')
}
