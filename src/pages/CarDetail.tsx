import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight, ChevronDown, Heart, Scale, Share2, Calendar, Gauge, Cog, Fuel, Check, Calculator, Zap, Ruler, Package,
  Palette, DoorOpen, Hash, Car as CarIcon, ShieldCheck, Repeat, BadgeCheck, Phone, MapPin,
} from 'lucide-react'
import { CARS, getCar, type Car } from '../data/cars'
import { BODY_LABEL, MODELS } from '../data/models'
import { PhotoGallery } from '../components/PhotoGallery'
import { CarCard } from '../components/CarCard'
import { useGarage } from '../lib/garage'
import { installment, km, money, money2, n } from '../lib/format'
import { toast } from '../lib/toast'
import { STORE, whatsappLink } from '../config'
import { WhatsAppIcon } from '../components/icons'

function Card({ title, children, id, className = '' }: { title?: string; children: React.ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-28 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-black/[0.04] sm:p-6 ${className}`}>
      {title && <h2 className="mb-4 text-lg font-extrabold tracking-tight">{title}</h2>}
      {children}
    </section>
  )
}

function Financing({ car }: { car: Car }) {
  const [down, setDown] = useState(Math.round((car.price * 0.3) / 1000) * 1000)
  const [months, setMonths] = useState(48)
  const rate = STORE.financingMonthlyRate
  const pmt = installment(car.price - down, rate, months)
  return (
    <Card id="financiamento">
      <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight"><Calculator className="size-5 text-brand" /> Simule seu financiamento</h2>
      <div className="mt-5 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm"><span className="text-slate-500">Entrada</span><span className="font-bold">{money(down)} <span className="font-medium text-slate-400">({Math.round((down / car.price) * 100)}%)</span></span></div>
            <input type="range" min={0} max={Math.round(car.price * 0.8)} step={1000} value={down} onChange={(e) => setDown(Number(e.target.value))} className="mt-2 w-full" aria-label="Valor de entrada" />
          </div>
          <div>
            <div className="text-sm text-slate-500">Parcelas</div>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {[12, 24, 36, 48, 60].map((m) => (
                <button key={m} type="button" onClick={() => setMonths(m)} className={`rounded-full border py-2 text-sm font-bold transition ${months === m ? 'border-graphite bg-graphite text-white' : 'border-line hover:border-slate-400'}`}>{m}x</button>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-ink p-5 text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{months}x de</div>
          <motion.div key={`${months}-${down}`} initial={{ scale: 0.96, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="text-3xl font-extrabold tracking-tight text-slate-900">{money2(pmt)}</motion.div>
          <div className="mt-1 text-[11px] leading-snug text-slate-500">Simulação ilustrativa, taxa de {(rate * 100).toFixed(2).replace('.', ',')}% a.m. Sujeita a análise de crédito.</div>
          <a href={whatsappLink(`Olá! Quero financiar o ${car.brand} ${car.model} ${car.yearModel} (${money(car.price)}) com entrada de ${money(down)} em ${months}x. Podem me passar uma proposta?`)}
            target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-graphite py-3 text-sm font-bold text-white transition hover:bg-brand">
            Pedir proposta
          </a>
        </div>
      </div>
    </Card>
  )
}

function TechSheet({ car }: { car: Car }) {
  const [open, setOpen] = useState(false)
  const shape = MODELS[car.shape]
  const s = car.specs
  const groups: { title: string; icon: typeof Zap; rows: [string, string][] }[] = [
    { title: 'Motor e desempenho', icon: Zap, rows: [['Motor', s.engine], ['Potência', s.power], ['Torque', s.torque], ['Câmbio', car.transmission], ['Tração', s.traction], ['Combustível', car.fuel]] },
    { title: 'Consumo (Inmetro)', icon: Fuel, rows: [['Cidade', `${s.consumption[0].toFixed(1).replace('.', ',')} km/l`], ['Estrada', `${s.consumption[1].toFixed(1).replace('.', ',')} km/l`], ['Tanque', `${s.tank} litros`], ['Autonomia estimada', `${n(Math.round(s.tank * s.consumption[1]))} km`]] },
    { title: 'Dimensões', icon: Ruler, rows: [['Comprimento', `${n(Math.round(shape.length * 1000))} mm`], ['Largura', `${n(Math.round(shape.width * 1000))} mm`], ['Altura', `${n(Math.round(shape.height * 1000))} mm`], ['Entre-eixos', `${n(Math.round(shape.wheelbase * 1000))} mm`], ['Rodas', `Aro ${shape.rim}"`]] },
    { title: 'Capacidades', icon: Package, rows: [[shape.body === 'pickup' ? 'Caçamba' : 'Porta-malas', `${n(s.trunk)} litros`], ['Portas', String(s.doors)], ['Lugares', String(s.seats)], ['Carroceria', BODY_LABEL[shape.body]]] },
  ]
  return (
    <Card>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between text-left" aria-expanded={open}>
        <h2 className="text-lg font-extrabold tracking-tight">Ficha técnica</h2>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500">{open ? 'Fechar' : 'Ver ficha completa'}<ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} /></span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-6 pt-5 sm:grid-cols-2">
              {groups.map((g) => (
                <div key={g.title}>
                  <h3 className="flex items-center gap-2 text-sm font-bold"><g.icon className="size-4 text-brand" />{g.title}</h3>
                  <dl className="mt-2 divide-y divide-line">
                    {g.rows.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

export default function CarDetail() {
  const { id = '' } = useParams()
  const car = getCar(id)
  const garage = useGarage()
  useEffect(() => { if (car) garage.pushRecent(car.id) }, [car?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (car) document.title = `${car.brand} ${car.model} ${car.yearModel} · ${STORE.name}` }, [car])

  const similar = useMemo(() => {
    if (!car) return []
    const body = MODELS[car.shape].body
    return CARS.filter((c) => c.id !== car.id)
      .map((c) => ({ c, score: (MODELS[c.shape].body === body ? 0 : 1) + Math.abs(c.price - car.price) / car.price }))
      .sort((a, b) => a.score - b.score).slice(0, 3).map((x) => x.c)
  }, [car])

  if (!car) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <CarIcon className="mx-auto size-12 text-slate-300" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Esse carro já foi vendido</h1>
        <p className="mt-2 text-slate-500">Mas temos outras ótimas opções no estoque.</p>
        <Link to="/estoque" className="mt-6 inline-block rounded-full bg-graphite px-6 py-3 font-bold text-white hover:bg-brand">Ver estoque</Link>
      </div>
    )
  }

  const fav = garage.isFav(car.id)
  const cmp = garage.inCompare(car.id)
  const msg = `Olá! Tenho interesse no ${car.brand} ${car.model} ${car.version} ${car.yearFab}/${car.yearModel} (${money(car.price)}) que vi no site.`
  const share = async () => {
    const data = { title: `${car.brand} ${car.model}`, text: `Olha esse ${car.brand} ${car.model} na Classe A Veículos`, url: location.href }
    if (navigator.share) await navigator.share(data).catch(() => undefined)
    else { await navigator.clipboard.writeText(location.href); toast('Link copiado!') }
  }
  const info = [
    { icon: Calendar, label: 'Ano', value: `${car.yearFab}/${car.yearModel}` },
    { icon: Gauge, label: 'Quilometragem', value: km(car.km) },
    { icon: Cog, label: 'Câmbio', value: car.transmission },
    { icon: Fuel, label: 'Combustível', value: car.fuel },
    { icon: Palette, label: 'Cor', value: car.colorName, swatch: car.colorHex },
    { icon: DoorOpen, label: 'Portas', value: `${car.specs.doors} portas` },
    { icon: CarIcon, label: 'Carroceria', value: BODY_LABEL[MODELS[car.shape].body] },
    { icon: Zap, label: 'Motor', value: car.specs.engine },
    { icon: Hash, label: 'Final da placa', value: car.plateEnd },
  ]
  const perks = [
    { icon: BadgeCheck, t: car.badges[0] ?? 'Procedência verificada' },
    { icon: ShieldCheck, t: car.badges[1] ?? 'Vistoriado' },
    { icon: Repeat, t: 'Aceita troca' },
  ]
  const allFeatures = Object.values(car.features).flat()

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:pb-0">
      <nav className="mb-4 flex items-center gap-1 text-xs text-slate-500" aria-label="Navegação">
        <Link to="/" className="hover:text-slate-900">Início</Link><ChevronRight className="size-3" />
        <Link to="/estoque" className="hover:text-slate-900">Estoque</Link><ChevronRight className="size-3" />
        <Link to={`/estoque?brand=${car.brand}`} className="hover:text-slate-900">{car.brand}</Link><ChevronRight className="size-3" />
        <span className="font-semibold text-slate-700">{car.model}</span>
      </nav>

      <PhotoGallery car={car} />

      <div className="mt-4 grid grid-cols-3 gap-2">
        {perks.map(({ icon: Icon, t }) => (
          <div key={t} className="flex items-center justify-center gap-2 rounded-xl bg-white px-2 py-2.5 text-center text-xs font-bold text-slate-700 shadow-soft ring-1 ring-black/[0.04] sm:text-sm">
            <Icon className="size-4 shrink-0 text-brand" /> {t}
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_370px]">
        <div className="min-w-0 space-y-5">
          {/* título + preço (no celular o resumo fica aqui) */}
          <Card>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-brand">{car.brand}</div>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{car.model}</h1>
                <p className="mt-0.5 text-slate-500">{car.version}</p>
              </div>
              <div className="text-right lg:hidden">
                {car.oldPrice && <div className="text-sm text-slate-400">de <span className="line-through">{money(car.oldPrice)}</span></div>}
                <div className="text-3xl font-extrabold tracking-tight">{money(car.price)}</div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {info.map((q) => (
                <div key={q.label} className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3">
                  <q.icon className="size-5 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500">{q.label}</div>
                    <div className="flex items-center gap-1.5 truncate text-sm font-bold">
                      {q.swatch && <span className="size-3 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: q.swatch }} />}
                      {q.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title={`Opcionais (${allFeatures.length})`}>
            <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
              {Object.entries(car.features).map(([cat, items]) => (
                <div key={cat}>
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{cat}</h3>
                  <ul className="mt-2.5 space-y-2">
                    {items.map((i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded bg-graphite text-white"><Check className="size-3" strokeWidth={3} /></span>{i}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Sobre este carro">
            <p className="leading-relaxed text-slate-600">{car.description}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {car.brand} {car.model} {car.version}, {car.yearFab}/{car.yearModel}, {km(car.km)}, cor {car.colorName.toLowerCase()}. Tire suas dúvidas pelo WhatsApp ou venha ver de perto na nossa loja em {STORE.city}/{STORE.state}.
            </p>
          </Card>

          <TechSheet car={car} />
          <Financing car={car} />
        </div>

        <aside>
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-black/[0.04]">
              <div className="hidden lg:block">
                {car.oldPrice && <div className="text-sm text-slate-400">de <span className="line-through">{money(car.oldPrice)}</span> <span className="ml-1 font-bold text-brand">−{money(car.oldPrice - car.price)}</span></div>}
                <div className="text-sm font-semibold text-slate-500">por</div>
                <div className="text-4xl font-extrabold tracking-tight">{money(car.price)}</div>
                <div className="mt-1 text-sm text-slate-500">ou 48x de <span className="font-bold text-slate-900">{money(installment(car.price * 0.7, STORE.financingMonthlyRate, 48))}</span> com 30% de entrada*</div>
              </div>
              <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25d366] py-3.5 font-bold text-white shadow-[0_10px_24px_-10px_rgba(37,211,102,0.7)] transition hover:brightness-105 lg:mt-6">
                <WhatsAppIcon /> Tenho interesse
              </a>
              <a href={whatsappLink(`Olá! Quero agendar uma visita para ver o ${car.brand} ${car.model} ${car.yearModel}.`)} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-full bg-graphite py-3.5 text-sm font-bold text-white transition hover:bg-brand">
                Agendar visita / test drive
              </a>
              <a href="#financiamento" className="mt-2 flex items-center justify-center gap-2 rounded-full border border-line py-3 text-sm font-bold transition hover:border-graphite">
                <Calculator className="size-4" /> Simular financiamento
              </a>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button type="button" onClick={() => toast(garage.toggleFav(car.id) ? 'Salvo nos favoritos' : 'Removido dos favoritos')}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition ${fav ? 'bg-brand-50 text-brand' : 'bg-ink text-slate-600 hover:bg-ink-3'}`}>
                  <Heart className={`size-4.5 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Salvo' : 'Salvar'}
                </button>
                <button type="button" onClick={() => { const r = garage.toggleCompare(car.id); toast(r === 'full' ? 'Compare até 3 carros' : r === 'added' ? 'Adicionado ao comparador' : 'Removido do comparador') }}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs font-semibold transition ${cmp ? 'bg-graphite text-white' : 'bg-ink text-slate-600 hover:bg-ink-3'}`}>
                  <Scale className="size-4.5" /> Comparar
                </button>
                <button type="button" onClick={share} className="flex flex-col items-center gap-1 rounded-xl bg-ink py-2.5 text-xs font-semibold text-slate-600 hover:bg-ink-3">
                  <Share2 className="size-4.5" /> Enviar
                </button>
              </div>
            </div>
            <div className="space-y-2.5 rounded-2xl bg-white p-5 text-sm text-slate-600 shadow-soft ring-1 ring-black/[0.04]">
              <a href={`tel:+${STORE.whatsapp}`} className="flex items-center gap-2.5 font-semibold hover:text-brand"><Phone className="size-4 text-brand" />{STORE.phoneLabel}</a>
              <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" />{STORE.address}</p>
            </div>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-center text-2xl font-extrabold tracking-tight sm:text-3xl">Você também pode gostar</h2>
          <span className="mx-auto mt-3 block h-1 w-12 rounded-full bg-brand" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        </section>
      )}

      {/* barra fixa no celular */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs text-slate-500">{car.brand} {car.model} {car.yearModel}</div>
          <div className="text-xl font-extrabold tracking-tight">{money(car.price)}</div>
        </div>
        <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-3 font-bold text-white">
          <WhatsAppIcon className="size-4.5" /> Tenho interesse
        </a>
      </div>
    </div>
  )
}
