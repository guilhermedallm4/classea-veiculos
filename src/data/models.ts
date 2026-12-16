/**
 * Formas 3D por modelo. Os números são as dimensões reais aproximadas do carro (em metros),
 * e o gerador em src/three/carBuilder.ts monta a miniatura a partir delas.
 * Para cadastrar um modelo novo, copie o mais parecido e ajuste as medidas.
 */
export type BodyType = 'suv' | 'pickup' | 'hatch' | 'sedan'

export interface ModelShape {
  body: BodyType
  length: number
  width: number
  height: number
  wheelbase: number
  wheelRadius: number
  groundClearance: number
  /** Distância da frente até a base do para-brisa. */
  hoodLength: number
  /** Altura da linha de cintura (base dos vidros laterais). */
  beltHeight: number
  /** Altura do capô na ponta dianteira. */
  noseHeight: number
  /** Avanço horizontal do para-brisa (quanto mais, mais inclinado). */
  windshieldRun: number
  /** Avanço horizontal do vidro traseiro. */
  rearRun: number
  /** Sedã: comprimento do porta-malas. Picape: comprimento da cabine a partir do para-brisa. */
  tailLength?: number
  /** Queda do teto em direção à traseira. */
  roofDrop?: number
  /** Teto/colunas em preto brilhante (teto "flutuante"). */
  blackRoof?: boolean
  roofRails?: boolean
  /** Aro da roda em polegadas, só para exibição. */
  rim: number
  grille: 'wide' | 'tall' | 'slim'
}

export const MODELS = {
  'toyota-hilux': {
    body: 'pickup', length: 5.33, width: 1.855, height: 1.815, wheelbase: 3.085,
    wheelRadius: 0.385, groundClearance: 0.29, hoodLength: 1.55, beltHeight: 1.2,
    noseHeight: 1.08, windshieldRun: 0.6, rearRun: 0.06, tailLength: 2.3, roofDrop: 0.02,
    roofRails: false, rim: 18, grille: 'tall',
  },
  'fiat-strada': {
    body: 'pickup', length: 4.48, width: 1.73, height: 1.6, wheelbase: 2.74,
    wheelRadius: 0.32, groundClearance: 0.21, hoodLength: 1.25, beltHeight: 0.98,
    noseHeight: 0.86, windshieldRun: 0.62, rearRun: 0.06, tailLength: 2.2, roofDrop: 0.02,
    rim: 15, grille: 'wide',
  },
  'hyundai-creta': {
    body: 'suv', length: 4.33, width: 1.79, height: 1.635, wheelbase: 2.61,
    wheelRadius: 0.345, groundClearance: 0.2, hoodLength: 1.22, beltHeight: 1.0,
    noseHeight: 0.9, windshieldRun: 0.62, rearRun: 0.3, roofDrop: 0.07,
    blackRoof: true, roofRails: true, rim: 17, grille: 'wide',
  },
  'chevrolet-tracker': {
    body: 'suv', length: 4.27, width: 1.79, height: 1.63, wheelbase: 2.57,
    wheelRadius: 0.34, groundClearance: 0.19, hoodLength: 1.15, beltHeight: 1.02,
    noseHeight: 0.9, windshieldRun: 0.66, rearRun: 0.36, roofDrop: 0.08,
    blackRoof: true, roofRails: true, rim: 17, grille: 'slim',
  },
  'jeep-compass': {
    body: 'suv', length: 4.4, width: 1.82, height: 1.64, wheelbase: 2.64,
    wheelRadius: 0.355, groundClearance: 0.2, hoodLength: 1.2, beltHeight: 1.02,
    noseHeight: 0.93, windshieldRun: 0.66, rearRun: 0.32, roofDrop: 0.06,
    blackRoof: true, roofRails: true, rim: 18, grille: 'tall',
  },
  'vw-tcross': {
    body: 'suv', length: 4.2, width: 1.76, height: 1.57, wheelbase: 2.65,
    wheelRadius: 0.33, groundClearance: 0.19, hoodLength: 1.08, beltHeight: 0.98,
    noseHeight: 0.88, windshieldRun: 0.6, rearRun: 0.22, roofDrop: 0.05,
    roofRails: true, rim: 17, grille: 'slim',
  },
  'chevrolet-onix': {
    body: 'hatch', length: 4.16, width: 1.73, height: 1.47, wheelbase: 2.55,
    wheelRadius: 0.31, groundClearance: 0.15, hoodLength: 1.05, beltHeight: 0.9,
    noseHeight: 0.76, windshieldRun: 0.75, rearRun: 0.42, roofDrop: 0.1,
    rim: 16, grille: 'slim',
  },
  'hyundai-hb20': {
    body: 'hatch', length: 3.94, width: 1.72, height: 1.47, wheelbase: 2.53,
    wheelRadius: 0.305, groundClearance: 0.15, hoodLength: 0.95, beltHeight: 0.9,
    noseHeight: 0.77, windshieldRun: 0.72, rearRun: 0.38, roofDrop: 0.08,
    rim: 15, grille: 'wide',
  },
  'fiat-argo': {
    body: 'hatch', length: 4.0, width: 1.72, height: 1.5, wheelbase: 2.52,
    wheelRadius: 0.31, groundClearance: 0.17, hoodLength: 1.0, beltHeight: 0.92,
    noseHeight: 0.8, windshieldRun: 0.7, rearRun: 0.36, roofDrop: 0.08,
    rim: 15, grille: 'wide',
  },
  'peugeot-208': {
    body: 'hatch', length: 4.055, width: 1.745, height: 1.464, wheelbase: 2.54,
    wheelRadius: 0.31, groundClearance: 0.17, hoodLength: 1.02, beltHeight: 0.92,
    noseHeight: 0.78, windshieldRun: 0.78, rearRun: 0.4, roofDrop: 0.09,
    rim: 17, grille: 'wide',
  },
  'toyota-corolla': {
    body: 'sedan', length: 4.63, width: 1.78, height: 1.455, wheelbase: 2.7,
    wheelRadius: 0.32, groundClearance: 0.14, hoodLength: 1.15, beltHeight: 0.9,
    noseHeight: 0.74, windshieldRun: 0.82, rearRun: 0.62, tailLength: 0.62, roofDrop: 0.04,
    rim: 17, grille: 'wide',
  },
} satisfies Record<string, ModelShape>

export type ModelKey = keyof typeof MODELS

export const BODY_LABEL: Record<BodyType, string> = {
  suv: 'SUV',
  pickup: 'Picape',
  hatch: 'Hatch',
  sedan: 'Sedã',
}
