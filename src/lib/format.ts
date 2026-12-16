const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const brl2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })
const num = new Intl.NumberFormat('pt-BR')

export const money = (v: number) => brl.format(v)
export const money2 = (v: number) => brl2.format(v)
export const km = (v: number) => `${num.format(v)} km`
export const n = (v: number) => num.format(v)
export const dec = (v: number) => v.toFixed(1).replace('.', ',')

/** Parcela pela tabela Price. */
export function installment(principal: number, monthlyRate: number, months: number) {
  if (principal <= 0) return 0
  if (monthlyRate === 0) return principal / months
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
}

const DAY = 1000 * 60 * 60 * 24
export const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso + 'T12:00:00').getTime()) / DAY))
export const isNew = (iso: string) => daysSince(iso) < 7
export const arrivedLabel = (iso: string) => {
  const d = daysSince(iso)
  return d === 0 ? 'Chegou hoje' : d === 1 ? 'Chegou ontem' : `Chegou há ${d} dias`
}
