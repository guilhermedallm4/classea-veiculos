import { brandColor, brandLogo } from '../data/brandLogos'

/**
 * Logo da fabricante. Com `colored`, usa a cor oficial da marca; sem, herda a cor do texto.
 * Sem logo disponível, mostra um monograma.
 */
export function BrandMark({ brand, className = 'size-7', colored = false }: { brand: string; className?: string; colored?: boolean }) {
  const d = brandLogo(brand)
  if (d) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" role="img" aria-label={brand} style={colored ? { color: brandColor(brand) } : undefined}>
        <path d={d} />
      </svg>
    )
  }
  const words = brand.split(/[\s-]+/).filter(Boolean)
  const mono = words.length > 1 ? words.map((w) => w[0]).join('') : brand.slice(0, 3)
  return (
    <span role="img" aria-label={brand} className={`${className} grid place-items-center rounded-full border-[1.5px] border-current text-[10px] font-bold uppercase tracking-tight`}>
      {mono}
    </span>
  )
}
