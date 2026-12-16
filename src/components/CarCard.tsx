import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Scale, Gauge, Calendar, Camera, ArrowRight } from 'lucide-react'
import type { Car } from '../data/cars'
import { useGarage } from '../lib/garage'
import { isNew, km, money } from '../lib/format'
import { toast } from '../lib/toast'
import { CarPhoto } from './CarPhoto'

export function CarCard({ car, index = 0 }: { car: Car; index?: number }) {
  const garage = useGarage()
  const fav = garage.isFav(car.id)
  const cmp = garage.inCompare(car.id)
  const tag = isNew(car.addedAt) ? 'Chegou agora' : car.badges[0]
  const hasSecond = car.photos.length > 1

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index, 6) * 0.05 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-black/[0.04] transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <Link to={`/carro/${car.id}`} className="flex flex-1 flex-col" aria-label={`Ver ${car.brand} ${car.model} ${car.version}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-ink-3">
          <CarPhoto car={car} className="absolute inset-0 size-full transition duration-700 group-hover:scale-[1.04]" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
          {hasSecond && (
            <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
              <CarPhoto car={car} index={1} className="size-full" />
            </div>
          )}
          {tag && (
            <span className="absolute left-3 top-3 rounded-full bg-graphite/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{tag}</span>
          )}
          {car.photos.length > 0 && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">
              <Camera className="size-3" /> {car.photos.length}
            </span>
          )}
          {car.oldPrice && (
            <span className="absolute bottom-3 right-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">Baixou o preço</span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">{car.brand}</div>
          <h3 className="mt-0.5 text-lg font-extrabold leading-tight tracking-tight text-slate-900">{car.model}</h3>
          <p className="mt-0.5 truncate text-sm text-slate-500">{car.version}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" />{car.yearFab}/{car.yearModel}</span>
            <span className="inline-flex items-center gap-1.5"><Gauge className="size-3.5" />{km(car.km)}</span>
            <span>{car.transmission}</span>
          </div>
          <div className="min-h-4 flex-1" />
          <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
            <div>
              {car.oldPrice && <div className="text-xs text-slate-400 line-through">{money(car.oldPrice)}</div>}
              <div className="text-xl font-extrabold tracking-tight text-slate-900">{money(car.price)}</div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-graphite px-4 py-2 text-xs font-bold text-white transition group-hover:bg-brand">
              Ver mais <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3 flex gap-1.5">
        <button
          type="button"
          aria-pressed={cmp}
          aria-label={cmp ? 'Remover da comparação' : 'Adicionar à comparação'}
          title="Comparar"
          onClick={() => {
            const r = garage.toggleCompare(car.id)
            toast(r === 'full' ? 'Compare até 3 carros por vez' : r === 'added' ? `${car.model} adicionado ao comparador` : 'Removido do comparador')
          }}
          className={`grid size-9 place-items-center rounded-full shadow-sm backdrop-blur transition active:scale-90 ${cmp ? 'bg-graphite text-white' : 'bg-white/90 text-slate-700 hover:bg-white'}`}
        >
          <Scale className="size-4" />
        </button>
        <button
          type="button"
          aria-pressed={fav}
          aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          title="Favoritar"
          onClick={() => toast(garage.toggleFav(car.id) ? `${car.model} salvo nos favoritos` : 'Removido dos favoritos')}
          className={`grid size-9 place-items-center rounded-full shadow-sm backdrop-blur transition active:scale-90 ${fav ? 'bg-brand text-white' : 'bg-white/90 text-slate-700 hover:bg-white'}`}
        >
          <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} />
        </button>
      </div>
    </motion.article>
  )
}
