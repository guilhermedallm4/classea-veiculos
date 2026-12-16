import type { BodyType } from '../data/models'

/**
 * Silhuetas laterais de cada carroceria, em traço (herdam a cor do texto).
 * Diferenças exageradas de propósito para ler bem em tamanho pequeno:
 * hatch curto, sedã com porta-malas, SUV alto e quadrado, picape com caçamba.
 */
const PERFIS: Record<BodyType, { corpo: string; janela: string; rodas: [number, number]; r: number; ini: number; fim: number }> = {
  hatch: { corpo: 'M9 20V15.5Q9 13.5 12 13L19 12 26 6.5Q27.5 5.5 30 5.5H44Q46 5.5 47 7L52 13.5Q53 14.5 53 16.5V20', janela: 'M22.5 11.5L28 7.5H43.5L46.5 11.5Z', rodas: [18, 45], r: 4.5, ini: 9, fim: 53 },
  sedan: { corpo: 'M3 20V16.5Q3 14.5 6 14L17 13 25 7.5Q26.5 6.5 29 6.5H40Q42 6.5 43.5 7.5L50 13 59 13.5Q61 14 61 16V20', janela: 'M21 12L27 8.5H41L45.5 12Z', rodas: [14, 50], r: 4.5, ini: 3, fim: 61 },
  suv: { corpo: 'M4 20V12Q4 10 7 9.5L14 9 19 3.5Q20 2.5 22.5 2.5H54Q56 2.5 57 4.5L59.5 9.5Q61 10.5 61 12.5V20', janela: 'M17.5 8.5L22 4.5H54.5L56.5 8.5Z', rodas: [16, 49], r: 5.5, ini: 4, fim: 61 },
  pickup: { corpo: 'M3 20V13Q3 11 6 10.5L13 10 19 4Q20 3 22.5 3H34Q35.5 3 36 4.5L37 10H61V20', janela: 'M17 9L21.5 4.5H33.5L34.5 9Z', rodas: [14, 50], r: 5, ini: 3, fim: 61 },
}

export function BodyIcon({ body, className = 'h-8 w-[72px]' }: { body: BodyType; className?: string }) {
  const p = PERFIS[body]
  const [a, b] = p.rodas
  const base = `M${p.ini} 20H${a - p.r - 1.5}M${a + p.r + 1.5} 20H${b - p.r - 1.5}M${b + p.r + 1.5} 20H${p.fim}`
  return (
    <svg viewBox="0 0 64 27" className={className} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={p.corpo} />
      <path d={p.janela} strokeWidth={1.3} />
      <path d={base} />
      <circle cx={a} cy={20} r={p.r} />
      <circle cx={b} cy={20} r={p.r} />
    </svg>
  )
}
