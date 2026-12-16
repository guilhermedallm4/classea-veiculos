/**
 * Dados da loja. Troque pelos dados reais antes de publicar.
 */
export const STORE = {
  name: 'Classe A Veículos',
  city: 'Pelotas',
  state: 'RS',
  instagram: 'vempraclassea',
  /** Telefone fixo da loja, só dígitos com DDI e DDD (usado nos botões "Ligar"). */
  phone: '555332711425',
  phoneLabel: '(53) 3271-1425',
  /**
   * Vendedores no WhatsApp (só dígitos, com DDI e DDD). Com mais de um, o site pergunta
   * "Com quem você quer falar?" antes de abrir a conversa. O primeiro é o padrão.
   */
  sellers: [
    { name: 'Bryan', whatsapp: '5553981085097', label: '(53) 98108-5097' },
    { name: 'Claudio', whatsapp: '5553981247184', label: '(53) 98124-7184' },
  ],
  address: 'Av. Duque de Caxias, 834 — Fragata, Pelotas/RS',
  cep: '96030-003',
  hours: 'Seg a Sex 8h30–18h · Sáb 9h–13h',
  /**
   * O mesmo horário, por dia da semana (0 = domingo), para o site mostrar "Aberto agora".
   * Dia sem horário = fechado. Mantenha igual ao texto de `hours`.
   */
  schedule: {
    1: ['08:30', '18:00'], 2: ['08:30', '18:00'], 3: ['08:30', '18:00'], 4: ['08:30', '18:00'], 5: ['08:30', '18:00'],
    6: ['09:00', '13:00'],
  } as Partial<Record<number, [string, string]>>,
  /** Endereço usado no botão "Como chegar" (Google Maps). Deixe vazio para usar `address`. */
  mapsQuery: 'Classe A Veículos, Av. Duque de Caxias, 834 - Fragata, Pelotas - RS, 96030-003',
  /** Taxa mensal usada apenas na simulação ilustrativa de financiamento. */
  financingMonthlyRate: 0.0189,
  /**
   * Compromissos da loja, mostrados como selos de confiança no site.
   * CONFIRME com a loja: só deixe aqui o que for verdade para todos os carros.
   */
  promises: [
    { title: 'Laudo cautelar', text: 'Todo carro passa por vistoria cautelar antes de entrar no pátio.' },
    { title: 'Garantia de motor e câmbio', text: '3 meses de garantia em todos os seminovos.' },
    { title: 'Seu usado na troca', text: 'Avaliamos o seu carro na hora e usamos como entrada.' },
  ],
}

export type Seller = (typeof STORE.sellers)[number]

/** Link do WhatsApp. Sem vendedor, usa o primeiro; o seletor de vendedor intercepta o clique. */
export function whatsappLink(message: string, seller: Seller = STORE.sellers[0]) {
  return `https://wa.me/${seller.whatsapp}?text=${encodeURIComponent(message)}`
}

/** Entrada de referência (30%, arredondada ao milhar), a mesma do simulador da página do carro. */
export const referenceDown = (price: number) => Math.round((price * 0.3) / 1000) * 1000
/** Parcela de vitrine: entrada de referência em 48x. */
export function referenceInstallment(price: number) {
  const principal = price - referenceDown(price)
  const r = STORE.financingMonthlyRate
  return r === 0 ? principal / 48 : (principal * r) / (1 - Math.pow(1 + r, -48))
}
