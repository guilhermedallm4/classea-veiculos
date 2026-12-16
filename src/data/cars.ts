import { MODELS, type BodyType, type ModelKey } from './models'

/**
 * ESTOQUE DE EXEMPLO — substitua pelos carros reais da loja.
 * Preços, km e itens abaixo são fictícios, apenas para demonstração.
 *
 * photos: fotos do carro, em ordem (a primeira é a capa). Coloque os arquivos em
 *         public/carros/<id-do-carro>/ e liste aqui, ex.: '/carros/<id>/01.jpg'.
 *         As fotos atuais são ilustrativas — troque pelas fotos reais do pátio.
 * modelUrl: opcional, um arquivo .glb do carro (ver README) para substituir a miniatura gerada.
 */

export type HotspotKey = 'lights' | 'wheels' | 'cabin' | 'cargo' | 'engine'

export interface Specs {
  engine: string
  power: string
  torque: string
  /** km/l cidade / estrada (Inmetro, combustível principal) */
  consumption: [number, number]
  tank: number
  /** litros */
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
  oldPrice?: number
  fuel: 'Flex' | 'Diesel' | 'Gasolina' | 'Híbrido'
  transmission: 'Automático' | 'Manual' | 'CVT'
  colorName: string
  colorHex: string
  interior: 'preto' | 'bege' | 'caramelo'
  shape: ModelKey
  specs: Specs
  features: Record<'Conforto' | 'Segurança' | 'Tecnologia' | 'Exterior', string[]>
  highlights: Partial<Record<HotspotKey, string>>
  badges: string[]
  photos: string[]
  /** Modelo 3D realista (.glb), ex.: '/models/hilux.glb'. Ver README. */
  modelUrl?: string
  /** Gira o .glb se ele vier de frente para o lado errado (em radianos, ex.: Math.PI). */
  modelRotationY?: number
  /** Posição [x, y, z] dos pontos interativos quando o .glb difere da miniatura gerada (metros; +x frente, -z motorista). */
  hotspotAnchors?: Partial<Record<HotspotKey, [number, number, number]>>
  featured?: boolean
  addedAt: string
  plateEnd: string
  description: string
}

export const CARS: Car[] = [
  {
    id: 'toyota-hilux-srx-2022',
    brand: 'Toyota', model: 'Hilux', version: 'SRX 2.8 4x4 Diesel Aut.',
    yearFab: 2021, yearModel: 2022, km: 58200, price: 279900, oldPrice: 289900,
    fuel: 'Diesel', transmission: 'Automático', colorName: 'Branco Perolizado', colorHex: '#eef0f2',
    interior: 'caramelo', shape: 'toyota-hilux',
    specs: { engine: '2.8 Turbodiesel 16V', power: '204 cv', torque: '50,9 kgfm', consumption: [9.6, 10.9], tank: 80, trunk: 1000, doors: 4, seats: 5, traction: '4x4 com reduzida' },
    features: {
      Conforto: ['Bancos em couro', 'Banco do motorista elétrico', 'Ar digital', 'Partida por botão', 'Chave presencial'],
      Segurança: ['7 airbags', 'Controle de estabilidade', 'Assistente de partida em rampa', 'Controle de descida', 'Câmera de ré'],
      Tecnologia: ['Multimídia 8" com CarPlay/Android Auto', 'Piloto automático', 'Painel com tela TFT'],
      Exterior: ['Faróis full LED', 'Rodas aro 18"', 'Santo Antônio', 'Estribos laterais'],
    },
    highlights: { lights: 'Faróis full LED com DRL', wheels: 'Rodas de liga leve aro 18"', cabin: 'Couro caramelo + multimídia 8"', cargo: 'Caçamba de 1.000 L com protetor', engine: '2.8 turbodiesel · 204 cv' },
    badges: ['Único dono', 'Revisões na concessionária'],
    photos: ['/carros/toyota-hilux-srx-2022/01.webp', '/carros/toyota-hilux-srx-2022/02.webp', '/carros/toyota-hilux-srx-2022/03.webp', '/carros/toyota-hilux-srx-2022/04.webp', '/carros/toyota-hilux-srx-2022/05.webp'], modelUrl: '/models/hilux.glb',
    hotspotAnchors: { lights: [2.58, 1.06, -0.66], wheels: [1.675, 0.42, -0.95], cargo: [-1.8, 1.36, 0], engine: [1.85, 1.27, 0] },
    featured: true, addedAt: '2026-12-10', plateEnd: '7',
    description: 'Hilux topo de linha, muito conservada, com todas as revisões feitas na concessionária. Pronta para trabalho e viagem.',
  },
  {
    id: 'hyundai-creta-ultimate-2024',
    brand: 'Hyundai', model: 'Creta', version: 'Ultimate 2.0 Aut.',
    yearFab: 2023, yearModel: 2024, km: 21500, price: 149900,
    fuel: 'Flex', transmission: 'Automático', colorName: 'Azul Abyss', colorHex: '#1d2f4f',
    interior: 'preto', shape: 'hyundai-creta',
    specs: { engine: '2.0 Smartstream 16V', power: '167 cv', torque: '20,6 kgfm', consumption: [8.9, 10.4], tank: 50, trunk: 422, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Teto solar panorâmico', 'Bancos em couro ventilados', 'Ar digital', 'Carregador por indução'],
      Segurança: ['6 airbags', 'Frenagem autônoma', 'Alerta de ponto cego', 'Câmera 360°', 'Assistente de faixa'],
      Tecnologia: ['Multimídia 10,25"', 'Painel digital', 'Som Bose', 'Bluelink'],
      Exterior: ['Faróis LED', 'Rodas aro 18"', 'Rack de teto'],
    },
    highlights: { lights: 'Assinatura de LED horizontal', wheels: 'Rodas diamantadas', cabin: 'Painel digital + multimídia 10,25"', cargo: 'Porta-malas de 422 L', engine: '2.0 flex · 167 cv' },
    badges: ['Baixa km', 'Garantia de fábrica'],
    photos: ['/carros/hyundai-creta-ultimate-2024/01.webp', '/carros/hyundai-creta-ultimate-2024/02.webp', '/carros/hyundai-creta-ultimate-2024/03.webp', '/carros/hyundai-creta-ultimate-2024/04.webp', '/carros/hyundai-creta-ultimate-2024/05.webp'], modelUrl: '/models/creta.glb',
    hotspotAnchors: { lights: [2.09, 0.66, -0.72], wheels: [1.285, 0.345, -0.9], cabin: [0.1, 1.25, -0.78], cargo: [-2.1, 0.95, 0], engine: [1.5, 1.08, 0] },
    featured: true, addedAt: '2026-12-12', plateEnd: '2',
    description: 'Creta Ultimate com pacote completo de segurança e teto panorâmico. Ainda na garantia de fábrica.',
  },
  {
    id: 'peugeot-208-griffe-2025',
    brand: 'Peugeot', model: '208', version: 'Griffe 1.0 Turbo 200 CVT',
    yearFab: 2024, yearModel: 2025, km: 12300, price: 109900,
    fuel: 'Flex', transmission: 'CVT', colorName: 'Vermelho Elixir', colorHex: '#9b1b22',
    interior: 'preto', shape: 'peugeot-208',
    specs: { engine: '1.0 Turbo 200 12V', power: '130 cv', torque: '20,4 kgfm', consumption: [12.0, 14.4], tank: 47, trunk: 265, doors: 4, seats: 5, traction: 'Dianteira' },
    features: {
      Conforto: ['Ar digital', 'Bancos em couro sintético', 'Partida por botão', 'Chave presencial'],
      Segurança: ['6 airbags', 'Frenagem autônoma de emergência', 'Alerta de saída de faixa', 'Câmera de ré'],
      Tecnologia: ['i-Cockpit 3D (painel digital)', 'Multimídia 10" com CarPlay/Android Auto sem fio', 'Carregador por indução'],
      Exterior: ['Faróis full LED com DRL "presas de leão"', 'Lanternas em LED de 3 garras', 'Rodas aro 17"'],
    },
    highlights: { lights: 'DRL em LED "presas de leão"', wheels: 'Rodas aro 17" diamantadas', cabin: 'i-Cockpit 3D + multimídia 10"', cargo: 'Porta-malas de 265 L', engine: '1.0 turbo · 130 cv' },
    badges: ['Baixa km', 'Garantia de fábrica'],
    photos: ['/carros/peugeot-208-griffe-2025/01.webp', '/carros/peugeot-208-griffe-2025/02.webp', '/carros/peugeot-208-griffe-2025/03.webp', '/carros/peugeot-208-griffe-2025/04.webp', '/carros/peugeot-208-griffe-2025/05.webp'], modelUrl: '/models/peugeot208.glb',
    hotspotAnchors: { lights: [1.93, 0.73, -0.62], wheels: [1.21, 0.33, -0.89], cabin: [-0.1, 1.0, -0.45], cargo: [-1.85, 0.95, 0], engine: [1.3, 0.93, 0] },
    featured: true, addedAt: '2026-12-14', plateEnd: '3',
    description: 'Peugeot 208 Griffe, versão topo de linha com motor turbo e câmbio CVT. Design marcante e muito econômico.',
  },
]

export const bodyOf = (car: Car): BodyType => MODELS[car.shape].body
export const carTitle = (car: Car) => `${car.brand} ${car.model}`
export const getCar = (id: string) => CARS.find((c) => c.id === id)
