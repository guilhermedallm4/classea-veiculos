import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Rotate3d, Armchair, Images, Lightbulb, Maximize2, Minimize2, Hand, MapPin } from 'lucide-react'
import type { Car } from '../data/cars'
import type { ViewPreset } from './CarViewer'
import { Gallery } from './Gallery'

const CarViewer = lazy(() => import('./CarViewer'))

type Tab = 'exterior' | 'interior' | 'fotos'
const PRESETS: { id: ViewPreset; label: string }[] = [
  { id: 'front34', label: '3/4 frente' },
  { id: 'front', label: 'Frente' },
  { id: 'side', label: 'Lateral' },
  { id: 'rear34', label: 'Traseira' },
  { id: 'top', label: 'Cima' },
]

function Loader() {
  return (
    <div className="grid size-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-sm text-slate-500">
        <Rotate3d className="size-8 animate-spin text-brand [animation-duration:2s]" />
        Preparando o showroom 3D…
      </div>
    </div>
  )
}

function initialTab(): Tab {
  const m = new URLSearchParams(window.location.search).get('modo')
  return m === 'interior' || m === 'fotos' ? m : 'exterior'
}

export function CarStage({ car }: { car: Car }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [preset, setPreset] = useState<ViewPreset>(() => (initialTab() === 'interior' ? 'interior' : 'front34'))
  const [nonce, setNonce] = useState(0)
  const [lights, setLights] = useState(false)
  const [hint, setHint] = useState(true)
  const [full, setFull] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  const firstCar = useRef(car.id)
  useEffect(() => {
    if (firstCar.current === car.id) return
    firstCar.current = car.id
    setTab('exterior'); setPreset('front34'); setLights(false); setHint(true)
  }, [car.id])
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const choose = (t: Tab) => {
    setTab(t)
    if (t === 'interior') setPreset('interior')
    if (t === 'exterior') setPreset('front34')
    setNonce((n) => n + 1)
    setHint(true)
  }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())

  const tabBtn = (t: Tab, icon: React.ReactNode, label: string) => (
    <button type="button" onClick={() => choose(t)}
      className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${tab === t ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}>
      {tab === t && <motion.span layoutId="stage-tab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', damping: 26, stiffness: 300 }} />}
      <span className="relative inline-flex items-center gap-1.5">{icon}{label}</span>
    </button>
  )

  return (
    <div ref={box} className={`stage-bg relative overflow-hidden ${full ? 'h-dvh' : 'aspect-[4/5] rounded-3xl border border-line sm:aspect-[16/10]'} ${lights && tab !== 'fotos' ? 'brightness-[0.9]' : ''}`}>
      {tab === 'fotos' ? (
        <div className="absolute inset-0 pt-14"><Gallery car={car} /></div>
      ) : (
        <div className="absolute inset-0">
          <Suspense fallback={<Loader />}>
            <CarViewer car={car} preset={preset} presetNonce={nonce} lightsOn={lights} onInteract={() => setHint(false)} />
          </Suspense>
        </div>
      )}

      {/* abas */}
      <div className="absolute inset-x-0 top-3 flex justify-center px-3">
        <div className="glass flex gap-1 rounded-full border border-slate-200 p-1">
          {tabBtn('exterior', <Rotate3d className="size-4" />, '360°')}
          {tabBtn('interior', <Armchair className="size-4" />, 'Interior')}
          {tabBtn('fotos', <Images className="size-4" />, 'Fotos')}
        </div>
      </div>

      {tab !== 'fotos' && (
        <>
          <div className="absolute right-3 top-16 flex flex-col gap-2 sm:top-3">
            {tab === 'exterior' && (
              <button type="button" onClick={() => setLights((v) => !v)} aria-pressed={lights} title="Acender faróis"
                className={`grid size-10 place-items-center rounded-full border border-slate-200 transition ${lights ? 'bg-brand text-white shadow-[0_0_24px_rgba(10,166,184,0.6)]' : 'glass text-slate-700'}`}>
                <Lightbulb className="size-4.5" />
              </button>
            )}
            <button type="button" onClick={toggleFull} title="Tela cheia" className="glass grid size-10 place-items-center rounded-full border border-slate-200">
              {full ? <Minimize2 className="size-4.5" /> : <Maximize2 className="size-4.5" />}
            </button>
          </div>

          {tab === 'exterior' && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
              <div className="glass flex max-w-full gap-1 overflow-x-auto rounded-full border border-slate-200 p-1 no-scrollbar">
                {PRESETS.map((p) => (
                  <button key={p.id} type="button" onClick={() => { setPreset(p.id); setNonce((n) => n + 1) }}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${preset === p.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {tab === 'interior' && (
            <div className="glass absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-600">
              <MapPin className="size-3.5 text-brand" /> Você está no banco do motorista
            </div>
          )}

          <AnimatePresence>
            {hint && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.6 }}
                className="pointer-events-none absolute inset-0 grid place-items-center">
                <div className="glass flex flex-col items-center gap-2 rounded-2xl px-5 py-4 text-center">
                  <Hand className="drag-hint size-7 text-brand" />
                  <span className="text-sm font-semibold">{tab === 'interior' ? 'Arraste para olhar ao redor' : 'Arraste para girar 360°'}</span>
                  <span className="text-xs text-slate-500">{tab === 'interior' ? 'Veja painel, bancos e acabamento' : 'Toque nos pontos pulsantes para ver detalhes'}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
