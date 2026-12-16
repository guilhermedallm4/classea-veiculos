import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { SlidersHorizontal, X, Search, ArrowUpDown } from 'lucide-react'
import { CARS } from '../data/cars'
import { BODY_LABEL, MODELS, type BodyType } from '../data/models'
import { CarCard } from '../components/CarCard'
import { km, money } from '../lib/format'

type Sort = 'recent' | 'price-asc' | 'price-desc' | 'km' | 'year'
const SORTS: Record<Sort, string> = {
  recent: 'Mais recentes',
  'price-asc': 'Menor preço',
  'price-desc': 'Maior preço',
  km: 'Menor km',
  year: 'Mais novos',
}

const PRICE_MAX = Math.ceil(Math.max(...CARS.map((c) => c.price)) / 10000) * 10000
const KM_MAX = Math.ceil(Math.max(...CARS.map((c) => c.km)) / 10000) * 10000
const YEAR_MIN = Math.min(...CARS.map((c) => c.yearModel))
const YEAR_MAX = Math.max(...CARS.map((c) => c.yearModel))
const BRANDS = [...new Set(CARS.map((c) => c.brand))].sort()
const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Inventory() {
  const [sp, setSp] = useSearchParams()
  const [open, setOpen] = useState(false)

  const q = sp.get('q') ?? ''
  const body = (sp.get('body') ?? '') as BodyType | ''
  const brand = sp.get('brand') ?? ''
  const max = Number(sp.get('max') ?? PRICE_MAX)
  const kmMax = Number(sp.get('km') ?? KM_MAX)
  const yearMin = Number(sp.get('year') ?? YEAR_MIN)
  const trans = sp.get('trans') ?? ''
  const fuel = sp.get('fuel') ?? ''
  const sort = (sp.get('sort') ?? 'recent') as Sort

  const set = (k: string, v: string | number | null) => {
    const next = new URLSearchParams(sp)
    if (v === null || v === '') next.delete(k)
    else next.set(k, String(v))
    setSp(next, { replace: true })
  }

  const list = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean)
    const r = CARS.filter((c) => {
      const hay = norm(`${c.brand} ${c.model} ${c.version} ${BODY_LABEL[MODELS[c.shape].body]} ${c.fuel} ${c.transmission} ${c.colorName}`)
      return (
        terms.every((t) => hay.includes(t)) &&
        (!body || MODELS[c.shape].body === body) &&
        (!brand || c.brand === brand) &&
        c.price <= max && c.km <= kmMax && c.yearModel >= yearMin &&
        (!trans || (trans === 'Automático' ? c.transmission !== 'Manual' : c.transmission === 'Manual')) &&
        (!fuel || c.fuel === fuel)
      )
    })
    const by: Record<Sort, (a: typeof CARS[0], b: typeof CARS[0]) => number> = {
      recent: (a, b) => b.addedAt.localeCompare(a.addedAt),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      km: (a, b) => a.km - b.km,
      year: (a, b) => b.yearModel - a.yearModel,
    }
    return r.sort(by[sort])
  }, [q, body, brand, max, kmMax, yearMin, trans, fuel, sort])

  const chips: { k: string; label: string }[] = [
    q && { k: 'q', label: `“${q}”` },
    body && { k: 'body', label: BODY_LABEL[body] },
    brand && { k: 'brand', label: brand },
    sp.get('max') && { k: 'max', label: `até ${money(max)}` },
    sp.get('km') && { k: 'km', label: `até ${km(kmMax)}` },
    sp.get('year') && { k: 'year', label: `a partir de ${yearMin}` },
    trans && { k: 'trans', label: trans },
    fuel && { k: 'fuel', label: fuel },
  ].filter(Boolean) as { k: string; label: string }[]

  const pill = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition ${active ? 'border-graphite bg-graphite text-white font-semibold' : 'border-line text-slate-600 hover:border-slate-400'}`

  const filters = (
    <div className="space-y-7">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Carroceria</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={pill(!body)} onClick={() => set('body', null)}>Todas</button>
          {(Object.keys(BODY_LABEL) as BodyType[]).filter((b) => CARS.some((c) => MODELS[c.shape].body === b)).map((b) => (
            <button key={b} type="button" className={pill(body === b)} onClick={() => set('body', body === b ? null : b)}>{BODY_LABEL[b]}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Marca</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {BRANDS.map((b) => (
            <button key={b} type="button" className={pill(brand === b)} onClick={() => set('brand', brand === b ? null : b)}>{b}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs font-semibold uppercase tracking-widest text-slate-500"><span>Preço máximo</span><span className="text-slate-900 normal-case tracking-normal">{money(max)}</span></div>
        <input type="range" min={40000} max={PRICE_MAX} step={5000} value={max} onChange={(e) => set('max', Number(e.target.value) >= PRICE_MAX ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="flex justify-between text-xs font-semibold uppercase tracking-widest text-slate-500"><span>Km máxima</span><span className="text-slate-900 normal-case tracking-normal">{km(kmMax)}</span></div>
        <input type="range" min={10000} max={KM_MAX} step={5000} value={kmMax} onChange={(e) => set('km', Number(e.target.value) >= KM_MAX ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="flex justify-between text-xs font-semibold uppercase tracking-widest text-slate-500"><span>Ano mínimo</span><span className="text-slate-900">{yearMin}</span></div>
        <input type="range" min={YEAR_MIN} max={YEAR_MAX} step={1} value={yearMin} onChange={(e) => set('year', Number(e.target.value) <= YEAR_MIN ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Câmbio</div>
        <div className="mt-2 flex gap-2">
          {['Automático', 'Manual'].map((t) => <button key={t} type="button" className={pill(trans === t)} onClick={() => set('trans', trans === t ? null : t)}>{t}</button>)}
        </div>
      </div>
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Combustível</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {['Flex', 'Diesel', 'Gasolina', 'Híbrido'].filter((f) => CARS.some((c) => c.fuel === f)).map((f) => (
            <button key={f} type="button" className={pill(fuel === f)} onClick={() => set('fuel', fuel === f ? null : f)}>{f}</button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-black/[0.04] sm:p-6">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" onClick={() => set('brand', null)} className={`shrink-0 rounded-2xl border px-5 py-3 text-sm font-extrabold transition ${!brand ? 'border-graphite bg-graphite text-white' : 'border-line hover:border-graphite'}`}>
            Todas
          </button>
          {BRANDS.map((b) => {
            const count = CARS.filter((c) => c.brand === b).length
            return (
              <button key={b} type="button" onClick={() => set('brand', brand === b ? null : b)}
                className={`shrink-0 rounded-2xl border px-5 py-2 text-left transition ${brand === b ? 'border-graphite bg-graphite text-white' : 'border-line hover:border-graphite'}`}>
                <div className="text-sm font-extrabold">{b}</div>
                <div className={`text-[11px] ${brand === b ? 'text-white/70' : 'text-slate-500'}`}>{count} {count === 1 ? 'veículo' : 'veículos'}</div>
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-line bg-ink px-4 focus-within:border-slate-400">
            <Search className="size-4.5 text-slate-400" />
            <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Pesquisar marca, modelo, versão ou cor" className="h-12 w-full bg-transparent text-sm outline-none" aria-label="Pesquisar" />
            {q && <button type="button" onClick={() => set('q', null)} aria-label="Limpar busca"><X className="size-4 text-slate-400" /></button>}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(true)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-graphite px-5 py-3 text-sm font-bold transition hover:bg-graphite hover:text-white sm:flex-none">
              <SlidersHorizontal className="size-4" /> Filtrar {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{chips.length}</span>}
            </button>
            <label className="relative inline-flex flex-1 cursor-pointer items-center gap-2 rounded-full border border-graphite px-5 py-3 text-sm font-bold sm:flex-none">
              <ArrowUpDown className="size-4" />
              <select value={sort} onChange={(e) => set('sort', e.target.value === 'recent' ? null : e.target.value)} className="cursor-pointer appearance-none bg-transparent outline-none" aria-label="Ordenar por">
                {(Object.keys(SORTS) as Sort[]).map((s) => <option key={s} value={s}>{SORTS[s]}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <p className="mr-2 text-sm text-slate-600"><span className="font-extrabold text-slate-900">{list.length}</span> {list.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}</p>
        {chips.map((c) => (
          <button key={c.k} type="button" onClick={() => set(c.k, null)} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm ring-1 ring-line hover:ring-slate-400">
            {c.label} <X className="size-3" />
          </button>
        ))}
        {chips.length > 0 && <button type="button" onClick={() => setSp({}, { replace: true })} className="px-2 text-xs font-bold text-brand hover:underline">Limpar tudo</button>}
      </div>

      <div className="mt-5">
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-xl font-extrabold">Nenhum carro com esses filtros</p>
            <p className="mt-1 text-slate-500">Tente ampliar a faixa de preço ou remover algum filtro.</p>
            <button type="button" onClick={() => setSp({}, { replace: true })} className="mt-5 rounded-full bg-graphite px-6 py-3 text-sm font-bold text-white hover:bg-brand">Ver todo o estoque</button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-2xl" role="dialog" aria-label="Filtros">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="text-lg font-extrabold">Filtrar</h2>
                <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full bg-ink-3" aria-label="Fechar"><X className="size-4.5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filters}</div>
              <div className="flex gap-2 border-t border-line p-4">
                <button type="button" onClick={() => setSp({}, { replace: true })} className="rounded-full border border-line px-5 py-3 text-sm font-bold">Limpar</button>
                <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-graphite py-3 text-sm font-bold text-white hover:bg-brand">
                  Ver {list.length} {list.length === 1 ? 'veículo' : 'veículos'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
