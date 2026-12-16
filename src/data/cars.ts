import { MODELS, type BodyType, type ModelKey } from './models'
import { asset } from '../lib/asset'

/**
 * ESTOQUE DE EXEMPLO — substitua pelos carros reais da loja.
 * Preços, km, valores FIPE e itens abaixo são fictícios, apenas para demonstração.
 *
 * photos: fotos do carro, em ordem (a primeira é a capa). Coloque os arquivos em
 *         public/carros/<id-do-carro>/ e liste aqui, ex.: '/carros/<id>/01.webp'.
 *         As fotos atuais são ilustrativas (Wikimedia Commons, ver /creditos) — troque pelas fotos reais do pátio.
 * fipe:   valor da Tabela FIPE do mês para a versão/ano. É a referência (âncora) exibida ao lado do preço.
 *         Mantenha atualizado: o site só mostra "abaixo da FIPE" quando o preço for de fato menor.
 * oldPrice: preço anterior, só se o carro realmente baixou de preço.
 */

export interface Specs {
  engine: string
  power: string
  torque: string
  /** km/l cidade / estrada (Inmetro, gasolina ou diesel) */
  consumption: [number, number]
  /** litros */
  tank: number
  /** litros (porta-malas ou caçamba) */
  trunk: number
  doors: number
  seats: number
  traction: string
}

export interface Car {
  id: string
  brand: string
  model: string
  version: string
  yearFab: number
  yearModel: number
  km: number
  price: number
  /** Tabela FIPE de referência para este carro. */
  fipe?: number
  oldPrice?: number
  fuel: 'Flex' | 'Diesel' | 'Gasolina' | 'Híbrido'
  transmission: 'Automático' | 'Manual' | 'CVT'
  colorName: string
  colorHex: string
  shape: ModelKey
  specs: Specs
  features: Record<'Conforto' | 'Segurança' | 'Tecnologia' | 'Exterior', string[]>
  /** Até 3 destaques curtos, os primeiros que o cliente lê. */
  highlights: string[]
  badges: string[]
  photos: string[]
  featured?: boolean
  addedAt: string
  plateEnd: string
  description: string
}

const photos = (id: string, n: number) => Array.from({ length: n }, (_, i) => asset(`carros/${id}/${String(i + 1).padStart(2, '0')}.webp`))

export const CARS: Car[] = [
  {
    id: 'vw-tcross-highline-2022',
    brand: 'Volkswagen', model: 'T-Cross', version: 'Highline 1.4 TSI Aut.',
    yearFab: 2021, yearModel: 2022, km: 47300, price: 121900, fipe: 121400,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Branco Puro', colorHex: '#f2f2f0',
    shape: 'vw-tcross',
    specs: { engine: '1.4 TSI 16V turbo', power: '150 cv', torque: '25,5 kgfm', consumption: [10.0, 11.8], tank: 52, trunk: 373, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar digital', 'Bancos em couro', 'Partida por botão', 'Chave presencial', 'Banco traseiro deslizante'],
      Segurança: ['6 airbags', 'Controle de estabilidade', 'Frenagem autônoma', 'Câmera de ré', 'Sensor de estacionamento'],
      Tecnologia: ['Painel digital Active Info Display', 'Multimídia 8" com CarPlay/Android Auto', 'Piloto automático adaptativo'],
      Exterior: ['Faróis full LED', 'Rodas aro 17"', 'Teto solar panorâmico'],
    },
    highlights: ['Motor 1.4 turbo de 150 cv', 'Teto solar panorâmico', 'Piloto automático adaptativo'],
    badges: ['Único dono', 'Manual e chave reserva'],
    photos: photos('vw-tcross-highline-2022', 4),
    featured: true, addedAt: '2026-12-14', plateEnd: '4',
    description: 'T-Cross Highline com o motor 1.4 TSI, o mais forte da linha. Teto panorâmico, painel digital e piloto automático adaptativo. Revisões em dia e pneus novos.',
  },
  {
    id: 'peugeot-208-griffe-2024',
    brand: 'Peugeot', model: '208', version: 'Griffe 1.0 Turbo 200 CVT',
    yearFab: 2024, yearModel: 2024, km: 15200, price: 104900, fipe: 108300,
    fuel: 'Flex', transmission: 'CVT', colorName: 'Amarelo Faro', colorHex: '#e9b21a',
    shape: 'peugeot-208',
    specs: { engine: '1.0 Turbo 200 12V', power: '130 cv', torque: '20,4 kgfm', consumption: [12.0, 14.4], tank: 47, trunk: 265, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar digital', 'Bancos em couro sintético', 'Partida por botão', 'Chave presencial'],
      Segurança: ['6 airbags', 'Frenagem autônoma de emergência', 'Alerta de saída de faixa', 'Câmera de ré'],
      Tecnologia: ['i-Cockpit 3D (painel digital)', 'Multimídia 10" com CarPlay/Android Auto sem fio', 'Carregador por indução'],
      Exterior: ['Faróis full LED com DRL "presas de leão"', 'Lanternas em LED', 'Rodas aro 17"'],
    },
    highlights: ['Só 15 mil km rodados', 'Garantia de fábrica até 2027', 'Painel i-Cockpit 3D'],
    badges: ['Garantia de fábrica', 'Baixa km'],
    photos: photos('peugeot-208-griffe-2024', 3),
    featured: true, addedAt: '2026-12-15', plateEnd: '3',
    description: '208 Griffe, a versão topo de linha, com motor turbo e câmbio CVT. Quase zero: 15 mil km e ainda na garantia de fábrica. Econômico e cheio de tecnologia.',
  },
  {
    id: 'chevrolet-tracker-premier-2023',
    brand: 'Chevrolet', model: 'Tracker', version: 'Premier 1.2 Turbo Aut.',
    yearFab: 2022, yearModel: 2023, km: 33600, price: 119900, fipe: 123800,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Azul Eclipse', colorHex: '#2f6fc0',
    shape: 'chevrolet-tracker',
    specs: { engine: '1.2 Turbo 12V', power: '133 cv', torque: '21,4 kgfm', consumption: [11.0, 12.9], tank: 44, trunk: 393, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar digital', 'Bancos em couro', 'Partida remota', 'Carregador por indução'],
      Segurança: ['6 airbags', 'Frenagem autônoma', 'Alerta de ponto cego', 'Estacionamento automático', 'Câmera de ré'],
      Tecnologia: ['MyLink 8" com CarPlay/Android Auto sem fio', 'Wi-Fi nativo', 'OnStar'],
      Exterior: ['Faróis full LED', 'Rodas aro 17"', 'Teto solar panorâmico'],
    },
    highlights: ['Estaciona sozinho', 'Alerta de ponto cego', 'Wi-Fi a bordo'],
    badges: ['Revisões na concessionária'],
    photos: photos('chevrolet-tracker-premier-2023', 3),
    featured: true, addedAt: '2026-12-11', plateEnd: '8',
    description: 'Tracker Premier, completo de fábrica: estaciona sozinho, tem alerta de ponto cego e teto panorâmico. Todas as revisões feitas na concessionária Chevrolet.',
  },
  {
    id: 'jeep-compass-limited-2023',
    brand: 'Jeep', model: 'Compass', version: 'Limited 1.3 T270 Turbo Aut.',
    yearFab: 2022, yearModel: 2023, km: 39800, price: 154900, fipe: 159600, oldPrice: 159900,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Prata Billet', colorHex: '#c5c8cc',
    shape: 'jeep-compass',
    specs: { engine: '1.3 T270 Turbo 16V', power: '185 cv', torque: '27,5 kgfm', consumption: [10.1, 11.9], tank: 55, trunk: 410, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Bancos em couro com ajuste elétrico', 'Ar digital dual zone', 'Tampa do porta-malas elétrica', 'Chave presencial'],
      Segurança: ['7 airbags', 'Frenagem autônoma', 'Alerta de ponto cego', 'Assistente de faixa', 'Câmera 360°'],
      Tecnologia: ['Multimídia 10,1" com CarPlay/Android Auto sem fio', 'Painel digital 10,25"', 'Som Beats'],
      Exterior: ['Faróis full LED', 'Rodas aro 18"', 'Teto preto'],
    },
    highlights: ['Motor turbo de 185 cv', 'Câmera 360°', 'Som premium Beats'],
    badges: ['Único dono', 'Laudo cautelar aprovado'],
    photos: photos('jeep-compass-limited-2023', 3),
    featured: true, addedAt: '2026-12-06', plateEnd: '1',
    description: 'Compass Limited com o motor T270 de 185 cv. Interior em couro, câmera 360° e som Beats. Único dono, laudo cautelar aprovado.',
  },
  {
    id: 'toyota-hilux-srv-2022',
    brand: 'Toyota', model: 'Hilux', version: 'SRV 2.8 4x4 Diesel Aut.',
    yearFab: 2021, yearModel: 2022, km: 68400, price: 239900, fipe: 247300,
    fuel: 'Diesel', transmission: 'Automático', colorName: 'Cinza Grafite', colorHex: '#4a4d52',
    shape: 'toyota-hilux',
    specs: { engine: '2.8 Turbodiesel 16V', power: '204 cv', torque: '50,9 kgfm', consumption: [9.6, 10.9], tank: 80, trunk: 1000, doors: 4, seats: 5, traction: '4x4 com reduzida' },
    features: {
      Conforto: ['Bancos em couro', 'Ar digital', 'Partida por botão', 'Chave presencial'],
      Segurança: ['7 airbags', 'Controle de estabilidade', 'Assistente de partida em rampa', 'Controle de descida', 'Câmera de ré'],
      Tecnologia: ['Multimídia 8" com CarPlay/Android Auto', 'Piloto automático', 'Painel com tela TFT'],
      Exterior: ['Faróis full LED', 'Rodas aro 18"', 'Santo antônio', 'Estribos laterais'],
    },
    highlights: ['4x4 com reduzida', 'Motor 2.8 de 204 cv', 'Caçamba com protetor'],
    badges: ['Revisões na concessionária', 'Aceita troca'],
    photos: photos('toyota-hilux-srv-2022', 2),
    addedAt: '2026-12-02', plateEnd: '7',
    description: 'Hilux SRV 4x4 muito conservada, com todas as revisões feitas na concessionária Toyota. Pronta para trabalho e para a estrada.',
  },
  {
    id: 'hyundai-creta-platinum-2024',
    brand: 'Hyundai', model: 'Creta', version: 'Platinum 1.0 Turbo Aut.',
    yearFab: 2023, yearModel: 2024, km: 24900, price: 139900, fipe: 143500,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Cinza Titanium', colorHex: '#5b5e63',
    shape: 'hyundai-creta',
    specs: { engine: '1.0 T-GDI 12V turbo', power: '120 cv', torque: '17,5 kgfm', consumption: [11.3, 13.0], tank: 50, trunk: 422, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Teto solar panorâmico', 'Bancos em couro', 'Ar digital', 'Carregador por indução'],
      Segurança: ['6 airbags', 'Frenagem autônoma', 'Alerta de ponto cego', 'Assistente de faixa'],
      Tecnologia: ['Multimídia 10,25"', 'Painel digital', 'Bluelink'],
      Exterior: ['Faróis LED', 'Rodas aro 17"', 'Rack de teto'],
    },
    highlights: ['Teto solar panorâmico', 'Garantia de fábrica', 'Porta-malas de 422 L'],
    badges: ['Garantia de fábrica'],
    photos: photos('hyundai-creta-platinum-2024', 2),
    addedAt: '2026-12-12', plateEnd: '2',
    description: 'Creta Platinum com pacote completo de segurança e teto panorâmico. Ainda na garantia de fábrica.',
  },
  {
    id: 'toyota-corolla-xei-2022',
    brand: 'Toyota', model: 'Corolla', version: 'XEi 2.0 Dynamic Force CVT',
    yearFab: 2021, yearModel: 2022, km: 52100, price: 124900, fipe: 127800,
    fuel: 'Flex', transmission: 'CVT', colorName: 'Prata Supernova', colorHex: '#b9bcc0',
    shape: 'toyota-corolla',
    specs: { engine: '2.0 Dynamic Force 16V', power: '177 cv', torque: '21,4 kgfm', consumption: [11.3, 13.4], tank: 50, trunk: 470, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Bancos em couro', 'Ar digital dual zone', 'Partida por botão', 'Chave presencial'],
      Segurança: ['7 airbags', 'Toyota Safety Sense', 'Piloto automático adaptativo', 'Câmera de ré'],
      Tecnologia: ['Multimídia 9" com CarPlay/Android Auto', 'Painel com tela TFT 7"'],
      Exterior: ['Faróis full LED', 'Rodas aro 17"'],
    },
    highlights: ['Pacote Toyota Safety Sense', 'Porta-malas de 470 L', 'Ótimo valor de revenda'],
    badges: ['Revisões na concessionária'],
    photos: photos('toyota-corolla-xei-2022', 3),
    addedAt: '2026-12-09', plateEnd: '5',
    description: 'Corolla XEi com o pacote de segurança Toyota Safety Sense (frenagem autônoma e piloto adaptativo). Confortável, econômico na estrada e com ótima revenda.',
  },
  {
    id: 'fiat-strada-volcano-2023',
    brand: 'Fiat', model: 'Strada', version: 'Volcano 1.3 CVT Cabine Dupla',
    yearFab: 2022, yearModel: 2023, km: 29800, price: 109900, fipe: 112600,
    fuel: 'Flex', transmission: 'CVT', colorName: 'Cinza Silverstone', colorHex: '#6b6d70',
    shape: 'fiat-strada',
    specs: { engine: '1.3 Firefly 8V', power: '107 cv', torque: '13,7 kgfm', consumption: [10.9, 12.3], tank: 55, trunk: 844, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar-condicionado', 'Bancos em couro sintético', 'Direção elétrica', 'Vidros elétricos'],
      Segurança: ['4 airbags', 'Controle de estabilidade', 'Câmera de ré'],
      Tecnologia: ['Multimídia 8,4" com CarPlay/Android Auto sem fio', 'Painel digital 7"'],
      Exterior: ['Faróis em LED', 'Rodas aro 15"', 'Capota marítima'],
    },
    highlights: ['Câmbio automático CVT', 'Caçamba de 844 L', 'Capota marítima'],
    badges: ['Baixa km'],
    photos: photos('fiat-strada-volcano-2023', 2),
    addedAt: '2026-12-13', plateEnd: '6',
    description: 'Strada Volcano cabine dupla com câmbio CVT: a picape mais vendida do Brasil, na versão mais completa. Ótima para o dia a dia e para o trabalho.',
  },
  {
    id: 'chevrolet-onix-plus-premier-2022',
    brand: 'Chevrolet', model: 'Onix Plus', version: 'Premier 1.0 Turbo Aut.',
    yearFab: 2021, yearModel: 2022, km: 41200, price: 89900, fipe: 92300,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Cinza Satin Steel', colorHex: '#8a8d91',
    shape: 'chevrolet-onix-plus',
    specs: { engine: '1.0 Turbo 12V', power: '116 cv', torque: '16,8 kgfm', consumption: [13.1, 16.0], tank: 44, trunk: 469, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar digital', 'Bancos em couro', 'Partida remota', 'Chave presencial'],
      Segurança: ['6 airbags', 'Controle de estabilidade', 'Alerta de ponto cego', 'Câmera de ré'],
      Tecnologia: ['MyLink 8" com CarPlay/Android Auto sem fio', 'Wi-Fi nativo', 'Carregador por indução'],
      Exterior: ['Faróis em LED', 'Rodas aro 16"'],
    },
    highlights: ['16 km/l na estrada', 'Porta-malas de 469 L', 'Wi-Fi a bordo'],
    badges: ['Único dono'],
    photos: photos('chevrolet-onix-plus-premier-2022', 2),
    addedAt: '2026-12-08', plateEnd: '9',
    description: 'Onix Plus Premier, o sedã mais vendido do Brasil, na versão topo de linha. Econômico, espaçoso e com alerta de ponto cego.',
  },
]

export const bodyOf = (car: Car): BodyType => MODELS[car.shape].body
export const carTitle = (car: Car) => `${car.brand} ${car.model}`
export const getCar = (id: string) => CARS.find((c) => c.id === id)
/** Quanto o preço está abaixo da FIPE (0 se não estiver). */
export const belowFipe = (car: Car) => (car.fipe && car.fipe > car.price ? car.fipe - car.price : 0)
