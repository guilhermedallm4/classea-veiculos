import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Scale, ArrowUpRight, TrendingDown } from 'lucide-react'
import { belowFipe, type Car } from '../data/cars'
import { useGarage } from '../lib/garage'
import { arrivedLabel, isNew, km, money } from '../lib/format'
import { toast } from '../lib/toast'
import { CarPhoto } from './CarPhoto'

/**
 * Card de anúncio, montado para a leitura rápida (Sistema 1):
 * foto → nome → preço → 3 fatos. Um único selo por card (efeito de isolamento):
 * se tudo for destaque, nada é destaque.
 */
function tagOf(car: Car): { text: string; tone: 'brand' | 'dark' } | null {
  if (car.oldPrice && car.oldPrice > car.price) return { text: 'Baixou o preço', tone: 'brand' }
  if (isNew(car.addedAt)) return { text: arrivedLabel(car.addedAt), tone: 'dark' }
  return car.badges[0] ? { text: car.badges[0], tone: 'dark' } : null
}

export function CarCard({ car, index = 0, size = 'md' }: { car: Car; index?: number; size?: 'md' | 'lg' }) {
  const garage = useGarage()
  const fav = garage.isFav(car.id)
  const cmp = garage.inCompare(car.id)
  const tag = tagOf(car)
  const save = belowFipe(car)

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: Math.min(index, 6) * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col"
    >
      <Link to={`/carro/${car.id}`} className="flex flex-1 flex-col outline-none" aria-label={`Ver ${car.brand} ${car.model} ${car.version}`}>
        <div className={`relative overflow-hidden rounded-[22px] bg-paper-2 ${size === 'lg' ? 'aspect-[4/3] sm:aspect-[5/4]' : 'aspect-[4/3]'}`}>
          <CarPhoto car={car} className="absolute inset-0 size-full transition duration-[1.2s] ease-out-expo group-hover:scale-[1.045]" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-80" />
          {tag && (
            <span className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1.5 text-[11px] font-semibold backdrop-blur ${tag.tone === 'brand' ? 'bg-brand text-white' : 'bg-white/90 text-night'}`}>
              {tag.text}
            </span>
          )}
          <span className="absolute bottom-3.5 left-3.5 text-[12px] font-medium text-white/90">{car.photos.length} fotos</span>
          <span className="absolute bottom-3.5 right-3.5 grid size-9 translate-y-2 place-items-center rounded-full bg-white text-night opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <div className="flex flex-1 flex-col px-1 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="min-w-0 truncate text-[19px] font-semibold tracking-tight">
              <span className="text-muted">{car.brand}</span> {car.model}
            </h3>
            <span className="num shrink-0 text-sm text-muted">{car.yearFab}/{car.yearModel}</span>
          </div>
          <p className="mt-0.5 truncate text-sm text-muted">{car.version}</p>

          <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
            <div className="min-w-0">
              {car.oldPrice && car.oldPrice > car.price && (
                <div className="num text-xs text-muted line-through">{money(car.oldPrice)}</div>
              )}
              <div className="num text-[22px] font-semibold leading-none tracking-tight">{money(car.price)}</div>
              {save > 0 ? (
                <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-save">
                  <TrendingDown className="size-3.5" /> {money(save)} abaixo da FIPE
                </div>
              ) : (
                <div className="mt-1.5 text-xs text-muted">Aceita troca e financiamento</div>
              )}
            </div>
            <ul className="num shrink-0 space-y-0.5 text-right text-xs text-muted">
              <li>{km(car.km)}</li>
              <li>{car.transmission === 'Manual' ? 'Manual' : 'Automático'}</li>
              <li>{car.fuel}</li>
            </ul>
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
          className={`grid size-9 place-items-center rounded-full backdrop-blur transition active:scale-90 ${cmp ? 'bg-night text-white' : 'bg-white/85 text-night opacity-100 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100'}`}
        >
          <Scale className="size-4" />
        </button>
        <button
          type="button"
          aria-pressed={fav}
          aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          title="Favoritar"
          onClick={() => toast(garage.toggleFav(car.id) ? `${car.model} salvo nos favoritos` : 'Removido dos favoritos')}
          className={`grid size-9 place-items-center rounded-full backdrop-blur transition active:scale-90 ${fav ? 'bg-brand text-white' : 'bg-white/85 text-night hover:bg-white'}`}
        >
          <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} />
        </button>
      </div>
    </motion.article>
  )
}
