/**
 * Medidas de fábrica por modelo, usadas na ficha técnica e no comparador.
 * Para cadastrar um modelo novo, copie o mais parecido e ajuste os números (em metros).
 */
export type BodyType = 'suv' | 'pickup' | 'hatch' | 'sedan'

export interface ModelShape {
  body: BodyType
  length: number
  width: number
  height: number
  wheelbase: number
  /** Aro da roda em polegadas. */
  rim: number
}

export const MODELS = {
  'toyota-hilux': { body: 'pickup', length: 5.325, width: 1.855, height: 1.815, wheelbase: 3.085, rim: 18 },
  'fiat-strada': { body: 'pickup', length: 4.474, width: 1.732, height: 1.6, wheelbase: 2.737, rim: 15 },
  'hyundai-creta': { body: 'suv', length: 4.3, width: 1.79, height: 1.635, wheelbase: 2.61, rim: 17 },
  'chevrolet-tracker': { body: 'suv', length: 4.27, width: 1.791, height: 1.626, wheelbase: 2.57, rim: 17 },
  'jeep-compass': { body: 'suv', length: 4.404, width: 1.819, height: 1.635, wheelbase: 2.636, rim: 18 },
  'vw-tcross': { body: 'suv', length: 4.199, width: 1.76, height: 1.568, wheelbase: 2.651, rim: 17 },
  'peugeot-208': { body: 'hatch', length: 4.055, width: 1.745, height: 1.464, wheelbase: 2.54, rim: 17 },
  'chevrolet-onix': { body: 'hatch', length: 4.163, width: 1.73, height: 1.476, wheelbase: 2.551, rim: 16 },
  'chevrolet-onix-plus': { body: 'sedan', length: 4.474, width: 1.73, height: 1.471, wheelbase: 2.6, rim: 16 },
  'toyota-corolla': { body: 'sedan', length: 4.63, width: 1.78, height: 1.455, wheelbase: 2.7, rim: 17 },
} satisfies Record<string, ModelShape>

export type ModelKey = keyof typeof MODELS

export const BODY_LABEL: Record<BodyType, string> = {
  suv: 'SUV',
  pickup: 'Picape',
  hatch: 'Hatch',
  sedan: 'Sedã',
}
