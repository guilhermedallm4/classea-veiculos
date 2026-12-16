import credits from '../data/photoCredits.json'
import { asset } from '../lib/asset'

const LICENSE_URL: Record<string, string> = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/deed.pt_BR',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/deed.pt_BR',
  'CC BY-SA 3.0 de': 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.pt_BR',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/deed.pt_BR',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.pt_BR',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/deed.pt_BR',
}

/** Créditos das fotos ilustrativas (exigidos pelas licenças Creative Commons). */
export default function Credits() {
  return (
    <div className="container-x max-w-4xl pt-10 sm:pt-14">
      <p className="eyebrow text-brand">Créditos</p>
      <h1 className="display mt-3 text-[52px] sm:text-[64px]">Fotos <em className="text-muted">ilustrativas.</em></h1>
      <p className="mt-3 max-w-2xl text-muted">
        As fotos dos anúncios são ilustrativas e vêm do Wikimedia Commons, usadas conforme as licenças abaixo. Algumas foram redimensionadas.
        Os carros, preços e quilometragens deste site são exemplos.
      </p>
      <ul className="mt-10 divide-y divide-line rounded-[22px] bg-white px-6 ring-1 ring-black/[0.05]">
        {credits.map((c) => (
          <li key={c.file} className="flex flex-col gap-1 py-4 text-sm sm:flex-row sm:items-center sm:gap-5">
            <img src={asset(c.file)} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <a href={c.source} target="_blank" rel="noreferrer" className="block truncate font-medium hover:underline">{c.title}</a>
              <div className="text-muted">
                {c.author || 'Autor desconhecido'} ·{' '}
                {LICENSE_URL[c.license] ? <a href={LICENSE_URL[c.license]} target="_blank" rel="noreferrer" className="hover:underline">{c.license}</a> : c.license}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
