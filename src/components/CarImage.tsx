import { useEffect, useState } from 'react'
import type { Car } from '../data/cars'
import type { SnapshotView } from '../three/views'

/** Gera (uma vez) e devolve a URL da renderização do carro numa vista. */
export function useSnapshot(car: Car, view: SnapshotView, enabled = true, w?: number, h?: number) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled) return
    let alive = true
    import('../three/snapshot').then(({ carSnapshot }) => carSnapshot(car, view, w, h)).then((u) => alive && setUrl(u))
    return () => {
      alive = false
    }
  }, [car, view, enabled, w, h])
  return url
}

export function CarImage({ car, view = 'front34', className = '', alt }: { car: Car; view?: SnapshotView; className?: string; alt?: string }) {
  const photo = view === 'front34' ? car.photos[0] : undefined
  const snap = useSnapshot(car, view, !photo)
  const src = photo ?? snap
  return src ? (
    <img src={src} alt={alt ?? `${car.brand} ${car.model} ${car.version}`} loading="lazy" draggable={false} className={`select-none ${className}`} />
  ) : (
    <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />
  )
}
