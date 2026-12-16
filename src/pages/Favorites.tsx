import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { getCar, type Car } from '../data/cars'
import { useGarage } from '../lib/garage'
import { CarCard } from '../components/CarCard'

export default function Favorites() {
  const { favorites } = useGarage()
  const cars = favorites.map(getCar).filter(Boolean) as Car[]
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Meus favoritos</h1>
      <p className="mt-1 text-slate-500">Ficam salvos neste aparelho para você voltar quando quiser.</p>
      {cars.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cars.map((c, k) => <CarCard key={c.id} car={c} index={k} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-line p-14 text-center">
          <Heart className="mx-auto size-10 text-slate-400" />
          <p className="mt-4 font-display text-xl font-bold">Nenhum favorito ainda</p>
          <p className="mt-1 text-slate-500">Toque no coração de um carro para guardá-lo aqui.</p>
          <Link to="/estoque" className="mt-6 inline-block rounded-full bg-graphite px-6 py-3 font-bold text-white hover:bg-brand">Explorar estoque</Link>
        </div>
      )}
    </div>
  )
}
