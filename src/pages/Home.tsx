import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Search, Calendar, Gauge, Repeat, Landmark, ShieldCheck, Camera, MapPin, Phone, Clock } from 'lucide-react'
import { CARS, getCar, type Car } from '../data/cars'
import { BODY_LABEL, MODELS, type BodyType } from '../data/models'
import { CarCard } from '../components/CarCard'
import { useGarage } from '../lib/garage'
import { km, money } from '../lib/format'
import { STORE, whatsappLink } from '../config'
import { InstagramIcon, WhatsAppIcon } from '../components/icons'

const BODY_ICON: Record<BodyType, string> = {
  suv: 'M3 15h18v-3l-2-1-3-4H8L5 11l-2 1v3Zm3 0a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0',
  pickup: 'M2 15h20v-3h-8V8H7l-3 4-2 .5V15Zm4 0a2 2 0 1 0 4 0m6 0a2 2 0 1 0 4 0',
  hatch: 'M3 15h18v-2l-3-1-3-4H8l-3 4-2 1v2Zm3 0a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0',
  sedan: 'M2 15h20v-2l-5-1-3-3H9l-3 3-4 1v2Zm4 0a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0',
}

/** Banner principal: uma foto grande por carro em destaque, trocando sozinho. */
function Hero() {
  const slides = useMemo(() => CARS.filter((c) => c.featured && c.photos.length), [])
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const car: Car | undefined = slides[i]
  useEffect(() => {
    if (paused || slides.length < 2) return
    const t = setTimeout(() => setI((v) => (v + 1) % slides.length), 6500)
    return () => clearTimeout(t)
  }, [i, paused, slides.length])
  if (!car) return null
  const go = (d: number) => setI((v) => (v + d + slides.length) % slides.length)

  return (
    <section className="relative h-[480px] overflow-hidden bg-graphite sm:h-[540px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={car.id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img src={car.photos[0]} alt="" className="absolute inset-0 size-full object-cover object-[70%_60%] sm:object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/0 sm:bg-gradient-to-r sm:from-black/80 sm:via-black/40 sm:to-black/0" />
        </motion.div>
      </AnimatePresence>

      <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-20 sm:items-center sm:px-6 sm:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={car.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, delay: 0.15 }} className="max-w-xl text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]">Destaque</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{car.brand} {car.model}</h1>
            <p className="mt-2 text-lg text-white/80">{car.version}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5"><Calendar className="size-4" />{car.yearFab}/{car.yearModel}</span>
              <span className="inline-flex items-center gap-1.5"><Gauge className="size-4" />{km(car.km)}</span>
              <span className="inline-flex items-center gap-1.5"><Camera className="size-4" />{car.photos.length} fotos</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="text-3xl font-extrabold tracking-tight sm:text-4xl">{money(car.price)}</div>
              <Link to={`/carro/${car.id}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition hover:bg-brand hover:text-white">
                Ver fotos e detalhes <ArrowRight className="size-4" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {slides.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Anterior" className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/50 lg:grid"><ChevronLeft className="size-5" /></button>
          <button type="button" onClick={() => go(1)} aria-label="Próximo" className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/50 lg:grid"><ChevronRight className="size-5" /></button>
          <div className="absolute inset-x-0 bottom-12 flex justify-center gap-2 sm:bottom-14">
            {slides.map((c, k) => (
              <button key={c.id} type="button" aria-label={`${c.brand} ${c.model}`} onClick={() => setI(k)} className="group py-2">
                <span className={`block h-1 rounded-full transition-all ${k === i ? 'w-10 bg-white' : 'w-5 bg-white/45 group-hover:bg-white/70'}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

function SearchPanel() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const brands = useMemo(() => {
    const m = new Map<string, number>()
    CARS.forEach((c) => m.set(c.brand, (m.get(c.brand) ?? 0) + 1))
    return [...m].sort((a, b) => a[0].localeCompare(b[0]))
  }, [])
  const bodies = (Object.keys(BODY_LABEL) as BodyType[]).map((b) => ({ b, n: CARS.filter((c) => MODELS[c.shape].body === b).length })).filter((x) => x.n > 0)

  return (
    <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6">
      <div className="rounded-3xl bg-white p-5 shadow-lift ring-1 ring-black/[0.04] sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:w-80">Qual carro você está procurando?</h2>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/estoque?q=${encodeURIComponent(q)}`) }} className="flex flex-1 overflow-hidden rounded-full border border-line bg-ink focus-within:border-slate-400">
            <Search className="ml-5 size-5 self-center text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Marca, modelo ou versão" className="h-13 w-full bg-transparent px-3 outline-none placeholder:text-slate-400" aria-label="Buscar no estoque" />
            <button className="m-1 rounded-full bg-graphite px-6 text-sm font-bold text-white transition hover:bg-brand">Buscar</button>
          </form>
          <Link to="/estoque" className="inline-flex items-center justify-center gap-2 rounded-full border border-graphite px-5 py-3 text-sm font-bold text-graphite transition hover:bg-graphite hover:text-white">
            Ver todo o estoque <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map(([b, n]) => (
            <Link key={b} to={`/estoque?brand=${encodeURIComponent(b)}`} className="group rounded-2xl border border-line px-4 py-3.5 text-center transition hover:-translate-y-0.5 hover:border-graphite hover:shadow-soft">
              <div className="text-sm font-extrabold tracking-tight text-slate-800 group-hover:text-brand">{b}</div>
              <div className="text-[11px] text-slate-500">{n} {n === 1 ? 'veículo' : 'veículos'}</div>
            </Link>
          ))}
          {bodies.map(({ b, n }) => (
            <Link key={b} to={`/estoque?body=${b}`} className="group flex items-center justify-center gap-2.5 rounded-2xl border border-line px-4 py-3 transition hover:-translate-y-0.5 hover:border-graphite hover:shadow-soft">
              <svg viewBox="0 0 24 24" className="size-7 shrink-0 text-slate-400 transition group-hover:text-brand" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"><path d={BODY_ICON[b]} /></svg>
              <div className="text-left">
                <div className="text-sm font-bold text-slate-800">{BODY_LABEL[b]}</div>
                <div className="text-[11px] text-slate-500">{n} {n === 1 ? 'veículo' : 'veículos'}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-2 max-w-xl text-slate-500">{subtitle}</p>}
      <span className="mx-auto mt-4 block h-1 w-12 rounded-full bg-brand" />
    </div>
  )
}

export default function Home() {
  const { recent } = useGarage()
  const recentCars = recent.map(getCar).filter(Boolean).slice(0, 3) as Car[]
  const latest = [...CARS].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 6)

  return (
    <>
      <Hero />
      <SearchPanel />

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <SectionTitle title="Últimas novidades" subtitle="Os carros que acabaram de chegar ao nosso pátio. Toque em um carro para ver todas as fotos." />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
        </div>
        <div className="mt-10 text-center">
          <Link to="/estoque" className="inline-flex items-center gap-2 rounded-full bg-graphite px-7 py-3.5 text-sm font-bold text-white transition hover:bg-brand">
            Ver todo o estoque <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {recentCars.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
          <h2 className="text-xl font-extrabold tracking-tight">Vistos recentemente</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentCars.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        </section>
      )}

      {/* diferenciais */}
      <section className="mt-24 bg-graphite py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Por que comprar na Classe A</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { icon: ShieldCheck, t: 'Procedência verificada', d: 'Cada carro passa por vistoria antes de entrar no nosso estoque.' },
              { icon: Repeat, t: 'Seu usado na troca', d: 'Avaliamos o seu carro e usamos o valor como entrada.' },
              { icon: Landmark, t: 'Financiamento facilitado', d: 'Trabalhamos com os principais bancos para buscar a melhor taxa.' },
            ].map(({ icon: Icon, t, d }, k) => (
              <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.08 }}
                className="rounded-2xl bg-white p-6 text-slate-800">
                <div className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand"><Icon className="size-6" /></div>
                <h3 className="mt-4 text-lg font-extrabold">{t}</h3>
                <p className="mt-1 text-sm text-slate-500">{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* venda/troca + financiamento, com foto real do pátio no meio */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-black/[0.04] lg:grid-cols-[1fr_1.1fr_1fr]">
          <div className="flex flex-col p-8">
            <Repeat className="size-7 text-brand" />
            <h3 className="mt-4 text-2xl font-extrabold tracking-tight">Venda ou troque seu carro</h3>
            <p className="mt-2 text-slate-500">Mande fotos do seu carro pelo WhatsApp e receba uma avaliação sem sair de casa.</p>
            <a href={whatsappLink('Olá! Quero avaliar meu carro para venda/troca.')} target="_blank" rel="noreferrer" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-graphite px-6 py-3 text-sm font-bold text-white transition hover:bg-brand">
              Avaliar meu carro
            </a>
          </div>
          <div className="relative min-h-60">
            <img src="/brand/patio-1.png" alt="Pátio da Classe A Veículos" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
          <div className="flex flex-col p-8">
            <Landmark className="size-7 text-brand" />
            <h3 className="mt-4 text-2xl font-extrabold tracking-tight">Financie seu próximo carro</h3>
            <p className="mt-2 text-slate-500">Simule as parcelas na página de cada carro ou fale com a gente para uma proposta.</p>
            <a href={whatsappLink('Olá! Quero fazer uma simulação de financiamento.')} target="_blank" rel="noreferrer" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-graphite px-6 py-3 text-sm font-bold text-white transition hover:bg-brand">
              Fazer uma simulação
            </a>
          </div>
        </div>
      </section>

      {/* contato */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <SectionTitle title="Venha nos visitar" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="relative min-h-64 overflow-hidden rounded-3xl">
            <img src="/brand/patio-2.png" alt="Carro no pátio da Classe A Veículos" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_70%]" />
          </div>
          <div className="flex flex-col justify-center rounded-3xl bg-white p-8 shadow-soft ring-1 ring-black/[0.04]">
            <h3 className="text-2xl font-extrabold tracking-tight">{STORE.name}</h3>
            <ul className="mt-5 space-y-3 text-slate-600">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-brand" />{STORE.address}</li>
              <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-brand" />{STORE.phoneLabel}</li>
              <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-brand" />{STORE.hours}</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={whatsappLink('Olá! Vim pelo site da Classe A Veículos.')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-sm font-bold text-white transition hover:brightness-105">
                <WhatsAppIcon className="size-4.5" /> Chamar no WhatsApp
              </a>
              <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-bold transition hover:border-graphite">
                <InstagramIcon className="size-4.5" /> @{STORE.instagram}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
