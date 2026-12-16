import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Search, MapPin, Phone, Clock, ShieldCheck, Wrench, Repeat, Navigation, Coffee } from 'lucide-react'
import { CARS, belowFipe, bodyOf, getCar, type Car } from '../data/cars'
import { BODY_LABEL, type BodyType } from '../data/models'
import { CarCard } from '../components/CarCard'
import { useGarage } from '../lib/garage'
import { km, money } from '../lib/format'
import { STORE, referenceInstallment, whatsappLink } from '../config'
import { WhatsAppIcon } from '../components/icons'
import { mapsLink, storeStatus, weekRows } from '../lib/hours'
import { asset } from '../lib/asset'

const EASE = [0.16, 1, 0.3, 1] as const
const SLIDE_MS = 7000

const fromInstallment = referenceInstallment

function Hero() {
  const slides = useMemo(() => CARS.filter((c) => c.featured && c.photos.length), [])
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const car: Car | undefined = slides[i]
  useEffect(() => {
    if (paused || slides.length < 2) return
    const t = setTimeout(() => setI((v) => (v + 1) % slides.length), SLIDE_MS)
    return () => clearTimeout(t)
  }, [i, paused, slides.length])
  if (!car) return null
  const save = belowFipe(car)

  return (
    <section className="grain relative flex min-h-[640px] flex-col overflow-hidden bg-night text-white sm:min-h-[760px] lg:h-[100svh] lg:max-h-[940px]"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence initial={false}>
        <motion.div key={car.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: EASE }}>
          <motion.img
            src={car.photos[0]} alt="" fetchPriority="high"
            initial={{ scale: 1.12 }} animate={{ scale: 1.02 }} transition={{ duration: SLIDE_MS / 1000 + 1.5, ease: 'linear' }}
            className="absolute inset-0 size-full object-cover object-[60%_60%]"
          />
        </motion.div>
      </AnimatePresence>
      {/* véus para o texto ler bem sobre qualquer foto */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-black/0" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/45" />

      <div className="container-x relative flex flex-1 flex-col justify-end pb-10 pt-32 lg:pb-14">
        <div className="grid items-end gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="eyebrow text-white/70">
              Seminovos selecionados · {STORE.city}/{STORE.state}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.1, ease: EASE }}
              className="display mt-5 text-[52px] sm:text-[76px] xl:text-[92px]">
              Escolhidos a dedo.<br /><em className="text-white/60">Prontos para rodar.</em>
            </motion.h1>
            <motion.form initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
              onSubmit={(e) => { e.preventDefault(); nav(`/estoque${q ? `?q=${encodeURIComponent(q)}` : ''}`) }}
              className="mt-9 flex max-w-xl items-center rounded-full bg-white/10 p-1.5 ring-1 ring-white/20 backdrop-blur-md transition focus-within:bg-white/15 focus-within:ring-white/40">
              <Search className="ml-4 size-5 shrink-0 text-white/60" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Marca, modelo ou versão" aria-label="Buscar no estoque"
                className="h-12 w-full min-w-0 bg-transparent px-3 text-[15px] text-white outline-none placeholder:text-white/55" />
              <button className="btn-light shrink-0 px-5 py-3">Buscar</button>
            </motion.form>
          </div>

          {/* vitrine do carro em destaque: a referência FIPE vem antes do preço (âncora) */}
          <AnimatePresence mode="wait">
            <motion.div key={car.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EASE }}
              className="w-full max-w-md justify-self-start rounded-[26px] bg-white/[0.08] p-6 ring-1 ring-white/15 backdrop-blur-xl lg:justify-self-end">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-white/60">Destaque da semana</span>
                <span className="num text-xs text-white/50">{car.yearFab}/{car.yearModel} · {km(car.km)}</span>
              </div>
              <div className="mt-3 text-[26px] font-semibold leading-tight tracking-tight">{car.brand} {car.model}</div>
              <div className="text-sm text-white/65">{car.version}</div>
              <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/15 pt-5">
                <div>
                  {car.fipe && <div className="num text-xs text-white/50">Tabela FIPE {money(car.fipe)}</div>}
                  <div className="num text-[30px] font-semibold leading-none tracking-tight">{money(car.price)}</div>
                  {save > 0 && <div className="mt-2 text-xs font-medium text-emerald-300">{money(save)} abaixo da FIPE</div>}
                </div>
                <Link to={`/carro/${car.id}`} className="btn-light shrink-0 px-5 py-3">Ver carro <ArrowUpRight className="size-4" /></Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {slides.length > 1 && (
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {slides.map((c, k) => (
              <button key={c.id} type="button" onClick={() => setI(k)} className="group text-left" aria-label={`Ver ${c.brand} ${c.model}`} aria-current={k === i}>
                <span className="relative block h-px w-full overflow-hidden bg-white/25">
                  {k === i && (
                    <motion.span key={`${c.id}-${paused}`} className="absolute inset-y-0 left-0 bg-white" initial={{ width: paused ? '100%' : '0%' }} animate={{ width: '100%' }}
                      transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: 'linear' }} />
                  )}
                </span>
                <span className={`mt-3 block text-xs transition ${k === i ? 'text-white' : 'text-white/45 group-hover:text-white/75'}`}>
                  {c.brand} <b className="font-semibold">{c.model}</b>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/** Números tirados do próprio estoque: prova concreta, sem inventar nada. */
function Facts() {
  const below = CARS.filter((c) => belowFipe(c) > 0).length
  const min = Math.min(...CARS.map((c) => c.price))
  const items = [
    { v: String(CARS.length), l: 'carros no pátio hoje' },
    { v: String(below), l: 'abaixo da Tabela FIPE' },
    { v: money(min), l: 'é o preço de entrada' },
    { v: money(Math.round(fromInstallment(min))), l: 'parcela a partir de*' },
  ]
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-px bg-line lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.l} className="bg-white px-5 py-7 sm:px-8 sm:py-9">
            <div className="num display text-[34px] sm:text-[44px]">{it.v}</div>
            <div className="mt-1 text-sm text-muted">{it.l}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SectionHead({ eyebrow, title, em, children }: { eyebrow: string; title: string; em?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="eyebrow text-brand">{eyebrow}</p>
        <h2 className="display mt-3 text-[40px] sm:text-[56px]">{title}{em && <> <em className="text-muted">{em}</em></>}</h2>
      </div>
      {children}
    </div>
  )
}

const RANGES: { label: string; min?: number; max?: number }[] = [
  { label: 'Até R$ 100 mil', max: 100000 },
  { label: 'R$ 100 a 130 mil', min: 100000, max: 130000 },
  { label: 'R$ 130 a 160 mil', min: 130000, max: 160000 },
  { label: 'Acima de R$ 160 mil', min: 160000 },
]

/** Entrada por orçamento: poucas opções claras (lei de Hick) e a parcela como referência. */
function Budget() {
  const ranges = RANGES.map((r) => {
    const list = CARS.filter((c) => (r.min === undefined || c.price > r.min) && (r.max === undefined || c.price <= r.max))
    const cheapest = list.length ? Math.min(...list.map((c) => c.price)) : 0
    const qs = new URLSearchParams()
    if (r.min) qs.set('min', String(r.min))
    if (r.max) qs.set('max', String(r.max))
    return { ...r, n: list.length, cheapest, href: `/estoque?${qs}` }
  }).filter((r) => r.n > 0)
  const bodies = (Object.keys(BODY_LABEL) as BodyType[]).map((b) => ({ b, n: CARS.filter((c) => bodyOf(c) === b).length })).filter((x) => x.n > 0)

  return (
    <section className="container-x mt-24 sm:mt-32">
      <SectionHead eyebrow="Comece por aqui" title="Quanto você" em="quer investir?" />
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ranges.map((r) => (
          <Link key={r.label} to={r.href} className="group card relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-start justify-between">
              <div className="text-lg font-semibold tracking-tight">{r.label}</div>
              <ArrowUpRight className="size-5 text-muted transition group-hover:rotate-45 group-hover:text-night" />
            </div>
            <div className="mt-10 text-sm text-muted">{r.n} {r.n === 1 ? 'carro' : 'carros'} · parcelas desde</div>
            <div className="num mt-1 text-[28px] font-semibold tracking-tight">{money(Math.round(fromInstallment(r.cheapest)))}<span className="text-base font-medium text-muted">/mês*</span></div>
          </Link>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm text-muted">Ou pelo tipo:</span>
        {bodies.map(({ b, n }) => (
          <Link key={b} to={`/estoque?body=${b}`} className="chip">{BODY_LABEL[b]} <span className="text-muted">{n}</span></Link>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">*Simulação com 30% de entrada em 48x, taxa de {(STORE.financingMonthlyRate * 100).toFixed(2).replace('.', ',')}% a.m. Sujeita a análise de crédito.</p>
    </section>
  )
}

function Steps() {
  const steps = [
    { t: 'Escolha com calma', d: 'Fotos de vários ângulos, ficha técnica completa e o valor da Tabela FIPE em cada anúncio, para comparar sem pressa.' },
    { t: 'Veja de perto', d: 'Tire dúvidas pelo WhatsApp e agende uma visita ou test drive no horário que for melhor para você.' },
    { t: 'Saia dirigindo', d: 'Avaliamos seu usado na troca e cuidamos do financiamento e da transferência para você.' },
  ]
  return (
    <section className="container-x mt-24 sm:mt-32">
      <SectionHead eyebrow="Como funciona" title="Comprar aqui é" em="simples." />
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map((s, k) => (
          <motion.li key={s.t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: k * 0.1, ease: EASE }}
            className="border-t border-night pt-6">
            <span className="display text-[56px] text-muted/60">0{k + 1}</span>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">{s.t}</h3>
            <p className="mt-2 max-w-sm leading-relaxed text-muted">{s.d}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

function Promises() {
  const icons = [ShieldCheck, Wrench, Repeat]
  return (
    <section className="grain relative mt-24 overflow-hidden bg-night py-20 text-white sm:mt-32 sm:py-28">
      <div className="container-x relative grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <p className="eyebrow text-white/50">Nosso compromisso</p>
          <h2 className="display mt-4 text-[44px] sm:text-[64px]">Tranquilidade<br /><em className="text-white/55">antes e depois da compra.</em></h2>
          <a href={whatsappLink('Olá! Quero avaliar meu carro para usar na troca.')} target="_blank" rel="noreferrer" className="btn-light mt-9">
            Avaliar meu carro na troca <ArrowRight className="size-4" />
          </a>
        </div>
        <div className="grid gap-px overflow-hidden rounded-[26px] bg-white/10 ring-1 ring-white/10">
          {STORE.promises.map((p, k) => {
            const Icon = icons[k % icons.length]
            return (
              <div key={p.title} className="flex gap-5 bg-night-2 p-6 sm:p-8">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10"><Icon className="size-5" /></span>
                <div>
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <p className="mt-1 text-white/60">{p.text}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/**
 * Onde estamos: a fachada real da loja, com o status "aberto agora" e o caminho até lá.
 * Ver a porta de entrada antes de ir reduz a incerteza de visitar um lugar novo.
 */
function Visit() {
  const [status, setStatus] = useState(() => storeStatus())
  useEffect(() => {
    const t = setInterval(() => setStatus(storeStatus()), 60_000)
    return () => clearInterval(t)
  }, [])
  const rows = weekRows()
  const pill = (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-semibold text-night shadow-soft backdrop-blur">
      <span className="relative flex size-2">
        {status.open && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-70" />}
        <span className={`relative inline-flex size-2 rounded-full ${status.open ? 'bg-emerald-500' : 'bg-brand'}`} />
      </span>
      {status.label}
    </span>
  )

  return (
    <section id="visite" className="container-x mt-24 scroll-mt-24 sm:mt-32">
      <div className="overflow-hidden rounded-[30px] bg-white ring-1 ring-black/[0.05]">
        <div className="relative bg-night">
          <div className="relative h-[200px] overflow-hidden sm:h-[420px] lg:h-[440px]">
            <motion.img
              src={asset('brand/fachada.webp')} alt={`Fachada da ${STORE.name}, em ${STORE.city}`} loading="lazy"
              initial={{ scale: 1.08 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 2.4, ease: EASE }}
              className="absolute inset-0 size-full object-cover object-[42%_30%] sm:object-[42%_15%]"
            />
            {/* véu: no celular só funde a foto com o texto abaixo; nas telas maiores o texto fica sobre a foto */}
            <div className="absolute inset-0 bg-gradient-to-t from-night to-transparent to-35% sm:from-5% sm:via-night/40 sm:via-40% sm:to-65%" />
            <div className="absolute left-8 top-8 hidden sm:block">{pill}</div>
          </div>

          <div className="relative flex flex-col gap-6 px-6 pb-7 pt-2 text-white sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-5 sm:hidden">{pill}</div>
              <p className="eyebrow text-white/70">Onde estamos · {STORE.city}/{STORE.state}</p>
              <h2 className="display mt-3 text-[38px] sm:text-[60px]">Venha tomar <em className="text-white/65">um café com a gente.</em></h2>
            </div>
            <a href={mapsLink()} target="_blank" rel="noreferrer" className="btn-light shrink-0 self-start lg:self-auto">
              <Navigation className="size-4" /> Como chegar
            </a>
          </div>
        </div>

        <div className="grid gap-px bg-line md:grid-cols-3">
          <div className="bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-brand" /> Endereço</div>
            <p className="mt-3 text-[15px] leading-relaxed text-night/80">{STORE.address}<br /><span className="text-night/55">CEP {STORE.cep}</span></p>
            <a href={mapsLink()} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-line underline-offset-4 hover:decoration-night">
              Abrir no mapa <ArrowUpRight className="size-3.5" />
            </a>
          </div>
          <div className="bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold"><Clock className="size-4 text-brand" /> Horário</div>
            <dl className="mt-3 space-y-1.5 text-[15px]">
              {rows.map((r) => {
                const isToday = r.days.includes(status.today)
                return (
                  <div key={r.label} className={`flex justify-between gap-4 ${isToday ? 'font-semibold text-night' : 'text-night/70'}`}>
                    <dt>{r.label}{isToday && <span className="ml-2 rounded-full bg-paper-2 px-2 py-0.5 text-[11px] font-semibold">hoje</span>}</dt>
                    <dd className="num">{r.hours}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
          <div className="bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold"><Coffee className="size-4 text-brand" /> Avise que está vindo</div>
            <p className="mt-3 text-[15px] leading-relaxed text-night/70">Mande um oi antes: deixamos o carro que você quer ver separado e o café passado.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={whatsappLink('Olá! Quero agendar uma visita à loja.')} target="_blank" rel="noreferrer" className="btn-whatsapp px-5 py-3"><WhatsAppIcon className="size-4" /> Agendar visita</a>
              <a href={`tel:+${STORE.phone}`} className="btn-outline px-5 py-3"><Phone className="size-4" /> Ligar</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { recent } = useGarage()
  const featured = CARS.filter((c) => c.featured).slice(0, 3)
  const latest = [...CARS].filter((c) => !featured.includes(c)).sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 6)
  const recentCars = recent.map(getCar).filter(Boolean).slice(0, 3) as Car[]

  return (
    <>
      <Hero />
      <Facts />

      <section className="container-x mt-24 sm:mt-32">
        <SectionHead eyebrow="Escolhas da semana" title="Os mais" em="desejados do pátio.">
          <Link to="/estoque" className="btn-outline self-start md:self-auto">Ver todos os {CARS.length} <ArrowRight className="size-4" /></Link>
        </SectionHead>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((c, k) => <CarCard key={c.id} car={c} index={k} size="lg" />)}
        </div>
      </section>

      <Budget />

      <section className="container-x mt-24 sm:mt-32">
        <SectionHead eyebrow="Recém-chegados" title="Acabaram de" em="chegar." />
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
        </div>
        <div className="mt-14 flex justify-center">
          <Link to="/estoque" className="btn-dark px-8 py-4">Ver o estoque completo <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      {recentCars.length > 0 && (
        <section className="container-x mt-24">
          <h2 className="text-xl font-semibold tracking-tight">Continue de onde parou</h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {recentCars.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        </section>
      )}

      <Steps />
      <Promises />
      <Visit />
    </>
  )
}
