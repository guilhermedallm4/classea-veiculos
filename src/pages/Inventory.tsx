import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { CARS, belowFipe, bodyOf } from '../data/cars'
import { BODY_LABEL, type BodyType } from '../data/models'
import { CarCard } from '../components/CarCard'
import { BrandMark } from '../components/BrandMark'
import { SortMenu } from '../components/SortMenu'
import { km, money } from '../lib/format'

type Sort = 'recent' | 'price-asc' | 'price-desc' | 'fipe' | 'km' | 'year'
const SORTS: Record<Sort, string> = {
  recent: 'Mais recentes',
  'price-asc': 'Menor preço',
  'price-desc': 'Maior preço',
  fipe: 'Mais abaixo da FIPE',
  km: 'Menor km',
  year: 'Mais novos',
}
const SORT_HINTS: Partial<Record<Sort, string>> = {
  recent: 'Os que chegaram por último',
  fipe: 'Maior economia sobre a tabela',
  km: 'Menos rodados primeiro',
  year: 'Ano-modelo mais recente',
}
const SORT_OPTIONS = (Object.keys(SORTS) as Sort[]).map((value) => ({ value, label: SORTS[value], hint: SORT_HINTS[value] }))

const PRICE_MAX = Math.ceil(Math.max(...CARS.map((c) => c.price)) / 10000) * 10000
const KM_MAX = Math.ceil(Math.max(...CARS.map((c) => c.km)) / 10000) * 10000
const YEAR_MIN = Math.min(...CARS.map((c) => c.yearModel))
const YEAR_MAX = Math.max(...CARS.map((c) => c.yearModel))
// só as marcas que existem no estoque, da que tem mais carros para a que tem menos
const BRANDS = Object.entries(CARS.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.brand]: (acc[c.brand] ?? 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
const BODIES = (Object.keys(BODY_LABEL) as BodyType[]).filter((b) => CARS.some((c) => bodyOf(c) === b))
const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Inventory() {
  const [sp, setSp] = useSearchParams()
  const [open, setOpen] = useState(false)

  const q = sp.get('q') ?? ''
  const body = (sp.get('body') ?? '') as BodyType | ''
  const brand = sp.get('brand') ?? ''
  const min = Number(sp.get('min') ?? 0)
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
      const hay = norm(`${c.brand} ${c.model} ${c.version} ${BODY_LABEL[bodyOf(c)]} ${c.fuel} ${c.transmission} ${c.colorName}`)
      return (
        terms.every((t) => hay.includes(t)) &&
        (!body || bodyOf(c) === body) &&
        (!brand || c.brand === brand) &&
        c.price > min && c.price <= max && c.km <= kmMax && c.yearModel >= yearMin &&
        (!trans || (trans === 'Automático' ? c.transmission !== 'Manual' : c.transmission === 'Manual')) &&
        (!fuel || c.fuel === fuel)
      )
    })
    const by: Record<Sort, (a: typeof CARS[0], b: typeof CARS[0]) => number> = {
      recent: (a, b) => b.addedAt.localeCompare(a.addedAt),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      fipe: (a, b) => belowFipe(b) - belowFipe(a),
      km: (a, b) => a.km - b.km,
      year: (a, b) => b.yearModel - a.yearModel,
    }
    return r.sort(by[sort])
  }, [q, body, brand, min, max, kmMax, yearMin, trans, fuel, sort])

  const chips: { k: string[]; label: string }[] = [
    q && { k: ['q'], label: `“${q}”` },
    brand && { k: ['brand'], label: brand },
    (sp.get('min') || sp.get('max')) && { k: ['min', 'max'], label: min ? `${money(min)} a ${money(max)}` : `até ${money(max)}` },
    sp.get('km') && { k: ['km'], label: `até ${km(kmMax)}` },
    sp.get('year') && { k: ['year'], label: `a partir de ${yearMin}` },
    trans && { k: ['trans'], label: trans },
    fuel && { k: ['fuel'], label: fuel },
  ].filter(Boolean) as { k: string[]; label: string }[]
  const clear = (keys: string[]) => { const next = new URLSearchParams(sp); keys.forEach((k) => next.delete(k)); setSp(next, { replace: true }) }

  const pill = (active: boolean) => `chip ${active ? 'border-night! bg-night! text-white!' : ''}`

  const filters = (
    <div className="space-y-8">
      <div>
        <div className="eyebrow text-muted">Marca</div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {BRANDS.map(([b, count]) => {
            const on = brand === b
            return (
              <button key={b} type="button" aria-pressed={on} title={`${b} · ${count} ${count > 1 ? 'carros' : 'carro'}`} onClick={() => set('brand', on ? null : b)}
                className={`group flex flex-col items-center gap-2 rounded-2xl border px-1.5 pb-2.5 pt-3.5 transition ${on ? 'border-night bg-night text-white' : 'border-line bg-white text-night/75 hover:border-night/40 hover:text-night'}`}>
                <BrandMark brand={b} className="size-8 transition group-hover:scale-105" />
                <span className="flex w-full items-baseline justify-center gap-1 text-[12px] font-medium leading-none">
                  <span className="truncate">{b}</span>
                  <span className={`num text-[11px] ${on ? 'text-white/55' : 'text-muted'}`}>{count}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <div className="flex justify-between"><span className="eyebrow text-muted">Preço máximo</span><span className="num text-sm font-semibold">{money(max)}</span></div>
        <input type="range" min={60000} max={PRICE_MAX} step={5000} value={max} onChange={(e) => set('max', Number(e.target.value) >= PRICE_MAX ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="flex justify-between"><span className="eyebrow text-muted">Km máxima</span><span className="num text-sm font-semibold">{km(kmMax)}</span></div>
        <input type="range" min={10000} max={KM_MAX} step={5000} value={kmMax} onChange={(e) => set('km', Number(e.target.value) >= KM_MAX ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="flex justify-between"><span className="eyebrow text-muted">Ano mínimo</span><span className="num text-sm font-semibold">{yearMin}</span></div>
        <input type="range" min={YEAR_MIN} max={YEAR_MAX} step={1} value={yearMin} onChange={(e) => set('year', Number(e.target.value) <= YEAR_MIN ? null : e.target.value)} className="mt-3 w-full" />
      </div>
      <div>
        <div className="eyebrow text-muted">Câmbio</div>
        <div className="mt-3 flex gap-2">
          {['Automático', 'Manual'].map((t) => <button key={t} type="button" className={pill(trans === t)} onClick={() => set('trans', trans === t ? null : t)}>{t}</button>)}
        </div>
      </div>
      <div>
        <div className="eyebrow text-muted">Combustível</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {['Flex', 'Diesel', 'Gasolina', 'Híbrido'].filter((f) => CARS.some((c) => c.fuel === f)).map((f) => (
            <button key={f} type="button" className={pill(fuel === f)} onClick={() => set('fuel', fuel === f ? null : f)}>{f}</button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="container-x pt-10 sm:pt-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-brand">Estoque</p>
          <h1 className="display mt-3 text-[52px] sm:text-[72px]">
            {list.length} {list.length === 1 ? 'carro' : 'carros'} <em className="text-muted">{chips.length || body ? 'para você.' : 'no pátio.'}</em>
          </h1>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <label className="flex flex-1 items-center gap-2 rounded-full border border-line bg-white px-5 focus-within:border-night/40 lg:w-96">
            <Search className="size-[18px] text-muted" />
            <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Marca, modelo, versão ou cor" className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-muted" aria-label="Pesquisar" />
            {q && <button type="button" onClick={() => set('q', null)} aria-label="Limpar busca"><X className="size-4 text-muted" /></button>}
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(true)} className="btn-outline flex-1 bg-white px-5 sm:flex-none">
              <SlidersHorizontal className="size-4" /> Filtros {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{chips.length}</span>}
            </button>
            <SortMenu value={sort} options={SORT_OPTIONS} onChange={(v) => set('sort', v === 'recent' ? null : v)} className="flex-1 sm:flex-none" />
          </div>
        </div>
      </div>

      <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto border-b border-line px-5 pb-5 sm:mx-0 sm:px-0">
        <button type="button" onClick={() => set('body', null)} className={`shrink-0 ${pill(!body)}`}>Todos</button>
        {BODIES.map((b) => {
          const count = CARS.filter((c) => bodyOf(c) === b).length
          return (
            <button key={b} type="button" onClick={() => set('body', body === b ? null : b)} className={`shrink-0 ${pill(body === b)}`}>
              {BODY_LABEL[b]} <span className={body === b ? 'text-white/60' : 'text-muted'}>{count}</span>
            </button>
          )
        })}
      </div>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button key={c.label} type="button" onClick={() => clear(c.k)} className="inline-flex items-center gap-1.5 rounded-full bg-night px-3 py-1.5 text-xs font-medium text-white hover:bg-night-3">
              {c.label} <X className="size-3" />
            </button>
          ))}
          <button type="button" onClick={() => setSp({}, { replace: true })} className="px-2 text-xs font-semibold text-brand hover:underline">Limpar tudo</button>
        </div>
      )}

      <div className="mt-10">
        {list.length ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
          </div>
        ) : (
          <div className="rounded-[26px] border border-dashed border-line bg-white p-14 text-center">
            <p className="display text-[36px]">Nenhum carro com esses filtros</p>
            <p className="mt-2 text-muted">Tente ampliar a faixa de preço ou remover algum filtro. Também podemos buscar o carro para você.</p>
            <button type="button" onClick={() => setSp({}, { replace: true })} className="btn-dark mt-7">Ver todo o estoque</button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-paper shadow-2xl" role="dialog" aria-label="Filtros">
              <div className="flex items-center justify-between border-b border-line px-6 py-5">
                <h2 className="display text-[32px]">Filtros</h2>
                <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full bg-white" aria-label="Fechar"><X className="size-[18px]" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">{filters}</div>
              <div className="flex gap-2 border-t border-line p-4">
                <button type="button" onClick={() => setSp({}, { replace: true })} className="btn-outline bg-white">Limpar</button>
                <button type="button" onClick={() => setOpen(false)} className="btn-dark flex-1">
                  Ver {list.length} {list.length === 1 ? 'carro' : 'carros'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
