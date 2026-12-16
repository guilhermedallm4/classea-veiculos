/**
 * Dados da loja. Troque pelos dados reais antes de publicar.
 */
export const STORE = {
  name: 'Classe A Veículos',
  city: 'Pelotas',
  state: 'RS',
  instagram: 'vempraclassea',
  /** Número do WhatsApp só com dígitos, com DDI e DDD. Ex.: 5553999999999 */
  whatsapp: '5553900000000',
  phoneLabel: '(53) 90000-0000',
  address: 'Endereço da loja — Pelotas/RS',
  hours: 'Seg a Sex 8h30–18h · Sáb 9h–13h',
  /** Taxa mensal usada apenas na simulação ilustrativa de financiamento. */
  financingMonthlyRate: 0.0189,
}

export function whatsappLink(message: string) {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`
}
