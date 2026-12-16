import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, Images, Expand, ZoomIn, ZoomOut } from 'lucide-react'
import type { Car } from '../data/cars'
import { CarPhoto } from './CarPhoto'

/**
 * Galeria de fotos do carro.
 * - Computador: mosaico (1 foto grande + 4 menores) e "Ver todas as fotos".
 * - Celular: carrossel com arrastar e contador.
 * - Clique em qualquer foto: tela cheia com setas, teclado, arrastar, zoom e miniaturas.
 */
export function PhotoGallery({ car }: { car: Car }) {
  const [open, setOpen] = useState<number | null>(null)
  const photos = car.photos
  if (photos.length === 0) {
    return <CarPhoto car={car} className="aspect-[16/9] w-full rounded-[26px]" />
  }
  const tiles = photos.slice(1, 5)
  const extra = photos.length - 5
  // o mosaico se ajusta ao número de fotos: 1 grande + até 4 menores
  const cols = tiles.length === 0 ? 'md:grid-cols-1' : tiles.length === 1 ? 'md:grid-cols-2' : tiles.length === 2 ? 'md:grid-cols-3' : 'md:grid-cols-4'
  const big = tiles.length === 0 ? '' : tiles.length === 1 ? 'row-span-2' : 'col-span-2 row-span-2'

  return (
    <>
      {/* mosaico — telas médias e grandes */}
      <div className={`hidden gap-2 overflow-hidden rounded-[26px] md:grid md:h-[460px] md:grid-rows-2 lg:h-[560px] ${cols}`}>
        <Tile car={car} i={0} onOpen={setOpen} className={big} eager />
        {tiles.map((_, k) => {
          const i = k + 1
          const last = k === tiles.length - 1
          const span = tiles.length === 1 ? 'row-span-2' : tiles.length === 3 && last ? 'col-span-2' : ''
          return (
            <Tile key={i} car={car} i={i} onOpen={setOpen} className={span}>
              {last && (
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-night shadow-soft transition group-hover:bg-paper">
                  <Images className="size-4" /> Ver as {photos.length} fotos{extra > 0 ? ` (+${extra})` : ''}
                </span>
              )}
            </Tile>
          )
        })}
      </div>

      {/* carrossel — celular */}
      <MobileCarousel car={car} onOpen={setOpen} />

      <AnimatePresence>{open !== null && <Lightbox car={car} start={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  )
}

function Tile({ car, i, onOpen, className = '', eager, children }: { car: Car; i: number; onOpen: (i: number) => void; className?: string; eager?: boolean; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => onOpen(i)} className={`group relative overflow-hidden bg-paper-2 outline-none focus-visible:ring-4 focus-visible:ring-night/30 ${className}`} aria-label={`Abrir foto ${i + 1}`}>
      <CarPhoto car={car} index={i} eager={eager} className="absolute inset-0 size-full transition duration-[1.2s] ease-out-expo group-hover:scale-[1.03]" />
      {i === 0 && (
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-night opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
          <Expand className="size-3.5" /> Ampliar
        </span>
      )}
      {children}
    </button>
  )
}

function MobileCarousel({ car, onOpen }: { car: Car; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(0)
  const onScroll = () => {
    const el = ref.current
    if (el) setCur(Math.round(el.scrollLeft / el.clientWidth))
  }
  return (
    <div className="relative -mx-5 sm:-mx-8 md:hidden">
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {car.photos.map((_, i) => (
          <button key={i} type="button" onClick={() => onOpen(i)} className="relative aspect-[4/3] w-full shrink-0 snap-center bg-paper-2" aria-label={`Abrir foto ${i + 1}`}>
            <CarPhoto car={car} index={i} eager={i === 0} className="absolute inset-0 size-full" />
          </button>
        ))}
      </div>
      <span className="pointer-events-none absolute bottom-3 right-4 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
        <Images className="size-3.5" /> {cur + 1}/{car.photos.length}
      </span>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {car.photos.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === cur ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />)}
      </div>
    </div>
  )
}

function Lightbox({ car, start, onClose }: { car: Car; start: number; onClose: () => void }) {
  const n = car.photos.length
  const [[i, dir], setState] = useState<[number, number]>([start, 0])
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const thumbs = useRef<HTMLDivElement>(null)

  const go = useCallback((d: number) => {
    setZoom(false)
    setState(([v]) => [(v + d + n) % n, d])
  }, [n])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [go, onClose])

  useEffect(() => {
    thumbs.current?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [i])

  const toggleZoom = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
    setZoom((z) => !z)
  }

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[80] flex flex-col bg-night text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos do ${car.brand} ${car.model}`}
    >
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <div className="truncate text-sm font-bold">{car.brand} {car.model} <span className="font-medium text-white/60">{car.version}</span></div>
          <div className="text-xs text-white/50">{car.yearFab}/{car.yearModel}</div>
        </div>
        <div className="ml-auto rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tabular-nums">{i + 1} / {n}</div>
        <button type="button" onClick={() => setZoom((z) => !z)} className="hidden size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 sm:grid" aria-label={zoom ? 'Diminuir zoom' : 'Aumentar zoom'}>
          {zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
        </button>
        <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Fechar">
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={i}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d === 0 ? 0 : d > 0 ? '30%' : '-30%', opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d > 0 ? '-30%' : '30%', opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            drag={zoom ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -400) go(1)
              else if (info.offset.x > 70 || info.velocity.x > 400) go(-1)
            }}
            className="absolute inset-0 flex items-center justify-center p-2 sm:px-20 sm:py-4"
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
          >
            <img
              src={car.photos[i]}
              alt={`${car.brand} ${car.model} — foto ${i + 1} de ${n}`}
              draggable={false}
              onClick={toggleZoom}
              style={{ transformOrigin: origin }}
              className={`max-h-full max-w-full select-none rounded-lg object-contain transition-transform duration-300 ${zoom ? 'scale-[2.2] cursor-zoom-out' : 'cursor-zoom-in'}`}
            />
          </motion.div>
        </AnimatePresence>
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className="absolute left-3 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/25 sm:grid" aria-label="Foto anterior">
              <ChevronLeft className="size-6" />
            </button>
            <button type="button" onClick={() => go(1)} className="absolute right-3 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/25 sm:grid" aria-label="Próxima foto">
              <ChevronRight className="size-6" />
            </button>
          </>
        )}
      </div>

      <div ref={thumbs} className="no-scrollbar flex justify-start gap-2 overflow-x-auto px-4 py-3 sm:justify-center">
        {car.photos.map((src, k) => (
          <button
            key={src + k}
            type="button"
            onClick={() => { setZoom(false); setState([k, k > i ? 1 : -1]) }}
            className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md transition sm:h-16 sm:w-24 ${k === i ? 'opacity-100 ring-2 ring-white' : 'opacity-45 hover:opacity-80'}`}
            aria-label={`Foto ${k + 1}`}
            aria-current={k === i}
          >
            <img src={src} alt="" loading="lazy" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>,
    document.body,
  )
}
