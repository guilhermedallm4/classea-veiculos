import { Link } from 'react-router-dom'
import { Scale, X, Trophy } from 'lucide-react'
import { getCar, type Car } from '../data/cars'
import { BODY_LABEL, MODELS } from '../data/models'
import { useGarage } from '../lib/garage'
import { km, money, n } from '../lib/format'
import { CarPhoto } from '../components/CarPhoto'

type Row = { label: string; get: (c: Car) => string; num?: (c: Car) => number; better?: 'low' | 'high' }
const ROWS: Row[] = [
  { label: 'Preço', get: (c) => money(c.price), num: (c) => c.price, better: 'low' },
  { label: 'Ano', get: (c) => `${c.yearFab}/${c.yearModel}`, num: (c) => c.yearModel, better: 'high' },
  { label: 'Quilometragem', get: (c) => km(c.km), num: (c) => c.km, better: 'low' },
  { label: 'Carroceria', get: (c) => BODY_LABEL[MODELS[c.shape].body] },
  { label: 'Motor', get: (c) => c.specs.engine },
  { label: 'Potência', get: (c) => c.specs.power, num: (c) => parseFloat(c.specs.power), better: 'high' },
  { label: 'Câmbio', get: (c) => c.transmission },
  { label: 'Combustível', get: (c) => c.fuel },
  { label: 'Consumo cidade', get: (c) => `${c.specs.consumption[0].toFixed(1).replace('.', ',')} km/l`, num: (c) => c.specs.consumption[0], better: 'high' },
  { label: 'Consumo estrada', get: (c) => `${c.specs.consumption[1].toFixed(1).replace('.', ',')} km/l`, num: (c) => c.specs.consumption[1], better: 'high' },
  { label: 'Porta-malas / caçamba', get: (c) => `${n(c.specs.trunk)} L`, num: (c) => c.specs.trunk, better: 'high' },
  { label: 'Comprimento', get: (c) => `${n(Math.round(MODELS[c.shape].length * 1000))} mm` },
  { label: 'Itens de série', get: (c) => `${Object.values(c.features).flat().length} itens`, num: (c) => Object.values(c.features).flat().length, better: 'high' },
]

export default function Compare() {
  const { compare, toggleCompare } = useGarage()
  const cars = compare.map(getCar).filter(Boolean) as Car[]
  if (cars.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Scale className="mx-auto size-10 text-slate-400" />
        <h1 className="mt-4 font-display text-3xl font-bold">Compare lado a lado</h1>
        <p className="mt-2 text-slate-500">Toque no ícone de balança em até 3 carros para ver preço, consumo e espaço lado a lado.</p>
        <Link to="/estoque" className="mt-6 inline-block rounded-full bg-graphite px-6 py-3 font-bold text-white hover:bg-brand">Escolher carros</Link>
      </div>
    )
  }
  const best = (r: Row) => {
    if (!r.num || cars.length < 2) return null
    const vals = cars.map(r.num)
    const target = r.better === 'low' ? Math.min(...vals) : Math.max(...vals)
    return vals.filter((v) => v === target).length === 1 ? vals.indexOf(target) : null
  }
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Comparador</h1>
      <p className="mt-1 text-slate-500">O troféu marca o melhor valor em cada linha.</p>
      <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-ink-2 shadow-soft">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr>
              <th className="w-44 p-4" />
              {cars.map((c) => (
                <th key={c.id} className="p-4 text-left align-top font-normal">
                  <div className="relative">
                    <button type="button" onClick={() => toggleCompare(c.id)} aria-label="Remover" className="absolute right-0 top-0 grid size-7 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X className="size-3.5" /></button>
                    <Link to={`/carro/${c.id}`}>
                      <CarPhoto car={c} className="aspect-[4/3] w-full rounded-xl" />
                      <div className="mt-3 font-display text-lg font-bold">{c.brand} <span className="text-brand">{c.model}</span></div>
                      <div className="text-xs text-slate-500">{c.version}</div>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => {
              const b = best(r)
              return (
                <tr key={r.label} className="border-t border-line/70">
                  <td className="p-4 text-slate-500">{r.label}</td>
                  {cars.map((c, i) => (
                    <td key={c.id} className={`p-4 font-medium ${b === i ? 'text-brand' : ''}`}>
                      <span className="inline-flex items-center gap-1.5">{r.get(c)}{b === i && <Trophy className="size-3.5" />}</span>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
