import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, Info } from 'lucide-react'
import type { Car } from '../data/cars'
import { SNAPSHOT_LABEL, type SnapshotView } from '../three/views'
import { useSnapshot } from './CarImage'

const VIEWS: SnapshotView[] = ['front34', 'side', 'rear34', 'interior', 'top']

type Item = { key: string; label: string; src: string | null }

function useItems(car: Car): Item[] {
  const snaps = VIEWS.map((v) => ({ v, url: useSnapshot(car, v, car.photos.length === 0, 1200, 750) }))
  if (car.photos.length) return car.photos.map((src, i) => ({ key: src, label: `Foto ${i + 1}`, src }))
  return snaps.map(({ v, url }) => ({ key: v, label: SNAPSHOT_LABEL[v], src: url }))
}

export function Gallery({ car }: { car: Car }) {
  const items = useItems(car)
  const [idx, setIdx] = useState(0)
  const [zoom, setZoom] = useState(false)
  const go = useCallback((d: number) => setIdx((i) => (i + d + items.length) % items.length), [items.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Escape') setZoom(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const cur = items[idx]
  return (
    <div className="flex size-full flex-col">
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={cur.key} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}
            className="absolute inset-0 grid cursor-zoom-in place-items-center"
            drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && go(info.offset.x < 0 ? 1 : -1)}
            onClick={() => setZoom(true)}>
            {cur.src ? <img src={cur.src} alt={cur.label} draggable={false} className="max-h-full max-w-full select-none object-contain" /> : <div className="size-24 animate-pulse rounded-full bg-slate-100" />}
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={() => go(-1)} aria-label="Anterior" className="glass absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full"><ChevronLeft /></button>
        <button type="button" onClick={() => go(1)} aria-label="Próxima" className="glass absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full"><ChevronRight /></button>
        <div className="glass absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium">{cur.label} · {idx + 1}/{items.length}</div>
        {car.photos.length === 0 && (
          <div className="glass absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] text-slate-600">
            <Info className="size-3.5" /> Imagens ilustrativas · fotos reais em breve
          </div>
        )}
      </div>
      <div className="flex gap-2 overflow-x-auto p-3 no-scrollbar">
        {items.map((it, i) => (
          <button key={it.key} type="button" onClick={() => setIdx(i)}
            className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-100 transition ${i === idx ? 'border-brand' : 'border-transparent opacity-60 hover:opacity-100'}`}>
            {it.src && <img src={it.src} alt={it.label} className="size-full object-cover" />}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {zoom && cur.src && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] grid place-items-center bg-black/95 p-4" onClick={() => setZoom(false)}>
            <img src={cur.src} alt={cur.label} className="max-h-full max-w-full object-contain" />
            <button type="button" aria-label="Fechar" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-slate-200"><X /></button>
            <button type="button" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); go(-1) }} className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-slate-200"><ChevronLeft /></button>
            <button type="button" aria-label="Próxima" onClick={(e) => { e.stopPropagation(); go(1) }} className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-slate-200"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
