const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const brl2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })
const num = new Intl.NumberFormat('pt-BR')

export const money = (v: number) => brl.format(v)
export const money2 = (v: number) => brl2.format(v)
export const km = (v: number) => `${num.format(v)} km`
export const n = (v: number) => num.format(v)

/** Parcela pela tabela Price. */
export function installment(principal: number, monthlyRate: number, months: number) {
  if (principal <= 0) return 0
  if (monthlyRate === 0) return principal / months
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
}

export const isNew = (iso: string) => Date.now() - new Date(iso).getTime() < 1000 * 60 * 60 * 24 * 7
