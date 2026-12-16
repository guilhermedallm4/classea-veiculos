import { STORE } from '../config'

const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
/** "08:30" → "8h30", "18:00" → "18h" */
export const hm = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h}h${m ? String(m).padStart(2, '0') : ''}` }

/** Dia da semana e minuto do dia no horário de Brasília, independente do fuso de quem acessa. */
function nowInStore(d = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d)
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, min: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function storeStatus(d = new Date()) {
  const { day, min } = nowInStore(d)
  const today = STORE.schedule[day]
  if (today && min >= toMin(today[0]) && min < toMin(today[1])) {
    return { open: true, today: day, label: `Aberto agora · até as ${hm(today[1])}` }
  }
  // próxima abertura: ainda hoje ou nos próximos dias
  for (let k = 0; k < 7; k++) {
    const dd = (day + k) % 7
    const s = STORE.schedule[dd]
    if (!s || (k === 0 && min >= toMin(s[0]))) continue
    const when = k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DAYS[dd]
    return { open: false, today: day, label: `Fechado agora · abre ${when} às ${hm(s[0])}` }
  }
  return { open: false, today: day, label: 'Fechado agora' }
}

/** Agrupa dias seguidos com o mesmo horário: [{ days: 'Seg a Sex', hours: '8h30 – 18h', has: [1..5] }, ...] */
export function weekRows() {
  const order = [1, 2, 3, 4, 5, 6, 0]
  const rows: { days: number[]; hours: string }[] = []
  for (const d of order) {
    const s = STORE.schedule[d]
    const hours = s ? `${hm(s[0])} – ${hm(s[1])}` : 'Fechado'
    const last = rows[rows.length - 1]
    if (last && last.hours === hours) last.days.push(d)
    else rows.push({ days: [d], hours })
  }
  return rows.map((r) => ({
    ...r,
    label: r.days.length === 1 ? SHORT[r.days[0]] : `${SHORT[r.days[0]]} a ${SHORT[r.days[r.days.length - 1]]}`,
  }))
}

export const mapsLink = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.mapsQuery || `${STORE.name} ${STORE.address}`)}`
