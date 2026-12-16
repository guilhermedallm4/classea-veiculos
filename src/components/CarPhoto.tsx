import { useState } from 'react'
import { Car as CarIcon } from 'lucide-react'
import type { Car } from '../data/cars'

/** Foto de um carro, com carregamento suave e fallback quando o carro ainda não tem fotos. */
export function CarPhoto({ car, index = 0, className = '', eager = false, sizes }: { car: Car; index?: number; className?: string; eager?: boolean; sizes?: string }) {
  const src = car.photos[index] ?? car.photos[0]
  const [loaded, setLoaded] = useState(false)
  if (!src) {
    return (
      <div className={`grid place-items-center bg-paper-2 text-muted ${className}`}>
        <div className="flex flex-col items-center gap-1 text-xs"><CarIcon className="size-8" />Fotos em breve</div>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={`${car.brand} ${car.model} ${car.version} — foto ${index + 1}`}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      sizes={sizes}
      draggable={false}
      onLoad={() => setLoaded(true)}
      className={`object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'photo opacity-90'} ${className}`}
    />
  )
}
