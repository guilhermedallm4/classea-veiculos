import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { getCar, type Car } from '../data/cars'
import { useGarage } from '../lib/garage'
import { CarCard } from '../components/CarCard'

export default function Favorites() {
  const { favorites } = useGarage()
  const cars = favorites.map(getCar).filter(Boolean) as Car[]
  return (
    <div className="container-x pt-10 sm:pt-14">
      <p className="eyebrow text-brand">Favoritos</p>
      <h1 className="display mt-3 text-[52px] sm:text-[72px]">Sua <em className="text-muted">garagem.</em></h1>
      <p className="mt-2 text-muted">Os carros que você salvou ficam guardados neste aparelho.</p>
      {cars.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
        </div>
      ) : (
        <div className="mt-12 rounded-[26px] border border-dashed border-line bg-white p-14 text-center">
          <Heart className="mx-auto size-10 text-muted" />
          <p className="display mt-5 text-[36px]">Nenhum favorito ainda</p>
          <p className="mt-2 text-muted">Toque no coração de um carro para guardá-lo aqui.</p>
          <Link to="/estoque" className="btn-dark mt-7">Explorar o estoque</Link>
        </div>
      )}
    </div>
  )
}
