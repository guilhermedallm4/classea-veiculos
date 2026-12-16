import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight, ChevronDown, Heart, Scale, Share2, Calendar, Gauge, Cog, Fuel, Check, Zap, Ruler, Package,
  Palette, Car as CarIcon, Phone, MapPin, TrendingDown, CalendarCheck, ArrowRight,
} from 'lucide-react'
import { CARS, belowFipe, bodyOf, getCar, type Car } from '../data/cars'
import { BODY_LABEL, MODELS } from '../data/models'
import { PhotoGallery } from '../components/PhotoGallery'
import { CarCard } from '../components/CarCard'
import { useGarage } from '../lib/garage'
import { arrivedLabel, dec, isNew, installment, km, money, money2, n } from '../lib/format'
import { toast } from '../lib/toast'
import { STORE, referenceDown, referenceInstallment, whatsappLink } from '../config'
import { WhatsAppIcon } from '../components/icons'
import { irPara } from '../lib/scroll'

const EASE = [0.16, 1, 0.3, 1] as const

function Block({ title, children, id, aside }: { title: string; children: React.ReactNode; id?: string; aside?: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line pt-10">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

/**
 * Bloco de preço. A ordem é proposital (ancoragem): primeiro a referência de mercado (FIPE),
 * depois o preço da loja, a diferença em reais e, por fim, a parcela, que traduz o valor
 * para o orçamento do mês. Tudo vem de dados reais do anúncio: nada de urgência inventada.
 */
function PricePanel({ car, msg }: { car: Car; msg: string }) {
  const garage = useGarage()
  const fav = garage.isFav(car.id)
  const cmp = garage.inCompare(car.id)
  const save = belowFipe(car)
  const pmt = referenceInstallment(car.price)
  const share = async () => {
    const data = { title: `${car.brand} ${car.model}`, text: `Olha esse ${car.brand} ${car.model} na Classe A Veículos`, url: location.href }
    if (navigator.share) await navigator.share(data).catch(() => undefined)
    else { await navigator.clipboard.writeText(location.href); toast('Link copiado!') }
  }

  return (
    <div className="card p-6 shadow-soft sm:p-7">
      <dl className="num space-y-2 text-sm">
        {car.fipe && (
          <div className="flex justify-between text-muted"><dt>Tabela FIPE</dt><dd>{money(car.fipe)}</dd></div>
        )}
        {car.oldPrice && car.oldPrice > car.price && (
          <div className="flex justify-between text-muted"><dt>Preço anterior</dt><dd className="line-through">{money(car.oldPrice)}</dd></div>
        )}
      </dl>
      <div className={`${car.fipe || car.oldPrice ? 'mt-4 border-t border-line pt-4' : ''}`}>
        <div className="text-sm font-medium">Preço Classe A</div>
        <div className="num mt-1 text-[44px] font-semibold leading-none tracking-tight">{money(car.price)}</div>
      </div>
      {save > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-save-50 px-3.5 py-2.5 text-sm font-medium text-save">
          <TrendingDown className="size-4 shrink-0" />
          <span><b className="num font-semibold">{money(save)}</b> abaixo da FIPE ({Math.round((save / car.fipe!) * 100)}%)</span>
        </div>
      )}
      <p className="mt-4 text-sm text-muted">
        ou <b className="num font-semibold text-night">48x de {money(pmt)}</b> com 30% de entrada.* <button type="button" onClick={() => irPara('financiamento')} className="underline decoration-line underline-offset-4 hover:decoration-night">Simular</button>
      </p>

      <div className="mt-6 space-y-2">
        <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full py-4 text-[15px]"><WhatsAppIcon className="size-5" /> Tenho interesse</a>
        <a href={whatsappLink(`Olá! Quero agendar uma visita para ver o ${car.brand} ${car.model} ${car.yearModel}.`)} target="_blank" rel="noreferrer" className="btn-outline w-full">
          <CalendarCheck className="size-4" /> Agendar visita ou test drive
        </a>
      </div>

      <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
        {STORE.promises.map((p) => (
          <li key={p.title} className="flex items-center gap-2.5"><Check className="size-4 shrink-0 text-save" strokeWidth={2.5} />{p.title}</li>
        ))}
      </ul>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => toast(garage.toggleFav(car.id) ? 'Salvo nos favoritos' : 'Removido dos favoritos')}
          className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs font-medium transition ${fav ? 'bg-brand-50 text-brand' : 'bg-paper text-muted hover:text-night'}`}>
          <Heart className={`size-[18px] ${fav ? 'fill-current' : ''}`} /> {fav ? 'Salvo' : 'Salvar'}
        </button>
        <button type="button" onClick={() => { const r = garage.toggleCompare(car.id); toast(r === 'full' ? 'Compare até 3 carros' : r === 'added' ? 'Adicionado ao comparador' : 'Removido do comparador') }}
          className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs font-medium transition ${cmp ? 'bg-night text-white' : 'bg-paper text-muted hover:text-night'}`}>
          <Scale className="size-[18px]" /> Comparar
        </button>
        <button type="button" onClick={share} className="flex flex-col items-center gap-1 rounded-xl bg-paper py-2.5 text-xs font-medium text-muted transition hover:text-night">
          <Share2 className="size-[18px]" /> Enviar
        </button>
      </div>
    </div>
  )
}

function Financing({ car }: { car: Car }) {
  const [down, setDown] = useState(referenceDown(car.price))
  const [months, setMonths] = useState(48)
  const rate = STORE.financingMonthlyRate
  const pmt = installment(car.price - down, rate, months)
  return (
    <Block id="financiamento" title="Simule o financiamento">
      <div className="grid gap-6 rounded-[22px] bg-white p-6 ring-1 ring-black/[0.05] sm:p-8 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div className="space-y-7">
          <div>
            <div className="flex justify-between text-sm"><span className="text-muted">Entrada</span><span className="num font-semibold">{money(down)} <span className="font-normal text-muted">({Math.round((down / car.price) * 100)}%)</span></span></div>
            <input type="range" min={0} max={Math.round(car.price * 0.8)} step={1000} value={down} onChange={(e) => setDown(Number(e.target.value))} className="mt-3 w-full" aria-label="Valor de entrada" />
          </div>
          <div>
            <div className="text-sm text-muted">Número de parcelas</div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {[12, 24, 36, 48, 60].map((m) => (
                <button key={m} type="button" onClick={() => setMonths(m)} className={`num rounded-full border py-2.5 text-sm font-semibold transition ${months === m ? 'border-night bg-night text-white' : 'border-line hover:border-night/40'}`}>{m}x</button>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-paper p-6 text-center">
          <div className="eyebrow text-muted">{months} parcelas de</div>
          <motion.div key={`${months}-${down}`} initial={{ y: 6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} className="num mt-2 text-[34px] font-semibold tracking-tight">{money2(pmt)}</motion.div>
          <div className="mt-1 text-[11px] leading-snug text-muted">Simulação ilustrativa, taxa de {(rate * 100).toFixed(2).replace('.', ',')}% a.m. Sujeita a análise de crédito.</div>
          <a href={whatsappLink(`Olá! Quero financiar o ${car.brand} ${car.model} ${car.yearModel} (${money(car.price)}) com entrada de ${money(down)} em ${months}x. Podem me passar uma proposta?`)}
            target="_blank" rel="noreferrer" className="btn-dark mt-5 w-full">
            Pedir esta proposta <ArrowRight className="size-4" />
          </a>
        </div>
      </div>
    </Block>
  )
}

function TechSheet({ car }: { car: Car }) {
  const [open, setOpen] = useState(false)
  const shape = MODELS[car.shape]
  const s = car.specs
  const groups: { title: string; icon: typeof Zap; rows: [string, string][] }[] = [
    { title: 'Motor e desempenho', icon: Zap, rows: [['Motor', s.engine], ['Potência', s.power], ['Torque', s.torque], ['Câmbio', car.transmission], ['Tração', s.traction], ['Combustível', car.fuel]] },
    { title: 'Consumo (Inmetro)', icon: Fuel, rows: [['Cidade', `${dec(s.consumption[0])} km/l`], ['Estrada', `${dec(s.consumption[1])} km/l`], ['Tanque', `${s.tank} litros`], ['Autonomia na estrada', `${n(Math.round(s.tank * s.consumption[1]))} km`]] },
    { title: 'Dimensões', icon: Ruler, rows: [['Comprimento', `${n(Math.round(shape.length * 1000))} mm`], ['Largura', `${n(Math.round(shape.width * 1000))} mm`], ['Altura', `${n(Math.round(shape.height * 1000))} mm`], ['Entre-eixos', `${n(Math.round(shape.wheelbase * 1000))} mm`], ['Rodas', `Aro ${shape.rim}"`]] },
    { title: 'Capacidades', icon: Package, rows: [[shape.body === 'pickup' ? 'Caçamba' : 'Porta-malas', `${n(s.trunk)} litros`], ['Portas', String(s.doors)], ['Lugares', String(s.seats)], ['Carroceria', BODY_LABEL[shape.body]]] },
  ]
  return (
    <Block title="Ficha técnica" aside={
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-night" aria-expanded={open}>
        {open ? 'Recolher' : 'Ver ficha completa'}<ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
    }>
      <div className="grid gap-x-10 sm:grid-cols-2">
        {(open ? groups : groups.slice(0, 2)).map((g) => (
          <div key={g.title} className="mb-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold"><g.icon className="size-4 text-muted" />{g.title}</h3>
            <dl className="mt-2 divide-y divide-line">
              {(open ? g.rows : g.rows.slice(0, 3)).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-muted">{k}</dt><dd className="num text-right font-medium">{v}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Block>
  )
}

export default function CarDetail() {
  const { id = '' } = useParams()
  const car = getCar(id)
  const garage = useGarage()
  useEffect(() => { if (car) garage.pushRecent(car.id) }, [car?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const similar = useMemo(() => {
    if (!car) return []
    const body = bodyOf(car)
    return CARS.filter((c) => c.id !== car.id)
      .map((c) => ({ c, score: (bodyOf(c) === body ? 0 : 1) + Math.abs(c.price - car.price) / car.price }))
      .sort((a, b) => a.score - b.score).slice(0, 3).map((x) => x.c)
  }, [car])

  if (!car) {
    return (
      <div className="container-x max-w-xl py-28 text-center">
        <CarIcon className="mx-auto size-12 text-muted" />
        <h1 className="display mt-6 text-[48px]">Esse carro já foi vendido</h1>
        <p className="mt-2 text-muted">Mas temos outras ótimas opções esperando por você.</p>
        <Link to="/estoque" className="btn-dark mt-8">Ver o estoque</Link>
      </div>
    )
  }

  const msg = `Olá! Tenho interesse no ${car.brand} ${car.model} ${car.version} ${car.yearFab}/${car.yearModel} (${money(car.price)}) que vi no site.`
  const facts = [
    { icon: Calendar, label: 'Ano', value: `${car.yearFab}/${car.yearModel}` },
    { icon: Gauge, label: 'Quilometragem', value: km(car.km) },
    { icon: Cog, label: 'Câmbio', value: car.transmission },
    { icon: Fuel, label: 'Combustível', value: car.fuel },
    { icon: Zap, label: 'Motor', value: `${car.specs.power} · ${car.specs.engine.split(' ')[0]}` },
    { icon: Palette, label: 'Cor', value: car.colorName, swatch: car.colorHex },
  ]

  return (
    <div className="container-x pb-32 pt-6 lg:pb-0">
      <nav className="mb-6 flex items-center gap-1 text-xs text-muted" aria-label="Navegação">
        <Link to="/" className="hover:text-night">Início</Link><ChevronRight className="size-3" />
        <Link to="/estoque" className="hover:text-night">Estoque</Link><ChevronRight className="size-3" />
        <Link to={`/estoque?brand=${encodeURIComponent(car.brand)}`} className="hover:text-night">{car.brand}</Link><ChevronRight className="size-3" />
        <span className="text-night">{car.model}</span>
      </nav>

      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <p className="eyebrow text-brand">{car.brand} · {BODY_LABEL[bodyOf(car)]}</p>
          <h1 className="display mt-2 text-[56px] sm:text-[80px]">{car.model}</h1>
          <p className="mt-1 text-lg text-muted">{car.version}</p>
        </div>
        <div className="num flex flex-wrap gap-2 text-sm">
          <span className="chip">{car.yearFab}/{car.yearModel}</span>
          <span className="chip">{km(car.km)}</span>
          {isNew(car.addedAt) ? <span className="chip">{arrivedLabel(car.addedAt)}</span> : <span className="chip">{car.transmission}</span>}
        </div>
      </motion.header>

      <PhotoGallery car={car} />

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
        <aside className="lg:order-last">
          <div className="lg:sticky lg:top-24">
            <PricePanel car={car} msg={msg} />
            <div className="mt-4 space-y-2.5 px-2 text-sm text-muted">
              <a href={`tel:+${STORE.phone}`} className="flex items-center gap-2.5 hover:text-night"><Phone className="size-4" />{STORE.phoneLabel}</a>
              <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0" />{STORE.address}</p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-12">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line ring-1 ring-line sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="bg-white p-5">
                <f.icon className="size-5 text-muted" />
                <div className="mt-4 text-xs text-muted">{f.label}</div>
                <div className="mt-0.5 flex items-center gap-2 font-semibold">
                  {f.swatch && <span className="size-3 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: f.swatch }} />}
                  <span className="num truncate">{f.value}</span>
                </div>
              </div>
            ))}
          </div>

          {car.highlights.length > 0 && (
            <section>
              <p className="eyebrow text-muted">Por que este carro</p>
              <ol className="mt-5 grid gap-6 sm:grid-cols-3">
                {car.highlights.slice(0, 3).map((h, k) => (
                  <li key={h} className="border-t border-night pt-4">
                    <span className="display text-[34px] text-muted/60">0{k + 1}</span>
                    <p className="mt-1 text-lg font-semibold leading-snug tracking-tight">{h}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <Block title="Sobre este carro">
            <p className="max-w-2xl text-[17px] leading-relaxed text-night/80">{car.description}</p>
            {car.badges.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {car.badges.map((b) => <span key={b} className="chip"><Check className="size-3.5 text-save" strokeWidth={2.5} />{b}</span>)}
              </div>
            )}
          </Block>

          <Block title="Itens e opcionais" aside={<span className="text-sm text-muted">{Object.values(car.features).flat().length} itens</span>}>
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {Object.entries(car.features).map(([cat, items]) => (
                <div key={cat}>
                  <h3 className="eyebrow text-muted">{cat}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {items.map((i) => (
                      <li key={i} className="flex items-start gap-2.5 text-[15px]">
                        <Check className="mt-0.5 size-4 shrink-0 text-night" strokeWidth={2.5} />{i}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Block>

          <TechSheet car={car} />
          <Financing car={car} />
          <p className="text-xs text-muted">*Parcela de referência com 30% de entrada em 48x, taxa de {(STORE.financingMonthlyRate * 100).toFixed(2).replace('.', ',')}% a.m. Valor FIPE de referência do mês. Condições sujeitas a análise de crédito.</p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-28">
          <p className="eyebrow text-brand">Na mesma faixa</p>
          <h2 className="display mt-3 text-[40px] sm:text-[52px]">Você também <em className="text-muted">pode gostar.</em></h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        </section>
      )}

      {/* barra fixa no celular: o botão principal sempre ao alcance do polegar */}
      <AnimatePresence>
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} transition={{ delay: 0.4, type: 'spring', damping: 26 }}
          className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="min-w-0 flex-1 pl-1">
            {belowFipe(car) > 0
              ? <div className="truncate text-xs font-medium text-save">{money(belowFipe(car))} abaixo da FIPE</div>
              : <div className="truncate text-xs text-muted">{car.brand} {car.model} {car.yearModel}</div>}
            <div className="num text-xl font-semibold tracking-tight">{money(car.price)}</div>
          </div>
          <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="btn-whatsapp px-5">
            <WhatsAppIcon className="size-4" /> Tenho interesse
          </a>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
