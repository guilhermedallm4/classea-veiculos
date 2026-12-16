import { Link } from 'react-router-dom'
import { Scale, X, Trophy } from 'lucide-react'
import { belowFipe, getCar, type Car } from '../data/cars'
import { BODY_LABEL, MODELS } from '../data/models'
import { useGarage } from '../lib/garage'
import { dec, km, money, n } from '../lib/format'
import { CarPhoto } from '../components/CarPhoto'

type Row = { label: string; get: (c: Car) => string; num?: (c: Car) => number; better?: 'low' | 'high' }
const ROWS: Row[] = [
  { label: 'Preço', get: (c) => money(c.price), num: (c) => c.price, better: 'low' },
  { label: 'Tabela FIPE', get: (c) => (c.fipe ? money(c.fipe) : '—') },
  { label: 'Abaixo da FIPE', get: (c) => (belowFipe(c) ? money(belowFipe(c)) : '—'), num: (c) => belowFipe(c), better: 'high' },
  { label: 'Ano', get: (c) => `${c.yearFab}/${c.yearModel}`, num: (c) => c.yearModel, better: 'high' },
  { label: 'Quilometragem', get: (c) => km(c.km), num: (c) => c.km, better: 'low' },
  { label: 'Carroceria', get: (c) => BODY_LABEL[MODELS[c.shape].body] },
  { label: 'Motor', get: (c) => c.specs.engine },
  { label: 'Potência', get: (c) => c.specs.power, num: (c) => parseFloat(c.specs.power), better: 'high' },
  { label: 'Câmbio', get: (c) => c.transmission },
  { label: 'Combustível', get: (c) => c.fuel },
  { label: 'Consumo cidade', get: (c) => `${dec(c.specs.consumption[0])} km/l`, num: (c) => c.specs.consumption[0], better: 'high' },
  { label: 'Consumo estrada', get: (c) => `${dec(c.specs.consumption[1])} km/l`, num: (c) => c.specs.consumption[1], better: 'high' },
  { label: 'Porta-malas / caçamba', get: (c) => `${n(c.specs.trunk)} L`, num: (c) => c.specs.trunk, better: 'high' },
  { label: 'Comprimento', get: (c) => `${n(Math.round(MODELS[c.shape].length * 1000))} mm` },
  { label: 'Itens de série', get: (c) => `${Object.values(c.features).flat().length} itens`, num: (c) => Object.values(c.features).flat().length, better: 'high' },
]

export default function Compare() {
  const { compare, toggleCompare } = useGarage()
  const cars = compare.map(getCar).filter(Boolean) as Car[]
  if (cars.length === 0) {
    return (
      <div className="container-x max-w-xl py-28 text-center">
        <Scale className="mx-auto size-10 text-muted" />
        <h1 className="display mt-6 text-[48px]">Compare lado a lado</h1>
        <p className="mt-2 text-muted">Toque no ícone de balança em até 3 carros para ver preço, consumo e espaço lado a lado.</p>
        <Link to="/estoque" className="btn-dark mt-8">Escolher carros</Link>
      </div>
    )
  }
  const best = (r: Row) => {
    if (!r.num || cars.length < 2) return null
    const vals = cars.map(r.num)
    const target = r.better === 'low' ? Math.min(...vals) : Math.max(...vals)
    return target > 0 && vals.filter((v) => v === target).length === 1 ? vals.indexOf(target) : null
  }
  return (
    <div className="container-x pt-10 sm:pt-14">
      <p className="eyebrow text-brand">Comparador</p>
      <h1 className="display mt-3 text-[52px] sm:text-[72px]">Lado a <em className="text-muted">lado.</em></h1>
      <p className="mt-2 text-muted">O troféu marca o melhor valor em cada linha.</p>
      <div className="mt-10 overflow-x-auto rounded-[26px] bg-white ring-1 ring-black/[0.05]">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr>
              <th className="w-48 p-5" />
              {cars.map((c) => (
                <th key={c.id} className="p-5 text-left align-top font-normal">
                  <div className="relative">
                    <button type="button" onClick={() => toggleCompare(c.id)} aria-label="Remover" className="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-white/90 hover:bg-white"><X className="size-3.5" /></button>
                    <Link to={`/carro/${c.id}`} className="group">
                      <div className="overflow-hidden rounded-2xl"><CarPhoto car={c} className="aspect-[4/3] w-full transition duration-700 group-hover:scale-[1.03]" /></div>
                      <div className="mt-4 text-lg font-semibold tracking-tight"><span className="text-muted">{c.brand}</span> {c.model}</div>
                      <div className="text-xs text-muted">{c.version}</div>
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
                <tr key={r.label} className="border-t border-line">
                  <td className="p-5 text-muted">{r.label}</td>
                  {cars.map((c, i) => (
                    <td key={c.id} className={`num p-5 font-medium ${b === i ? 'text-save' : ''}`}>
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
