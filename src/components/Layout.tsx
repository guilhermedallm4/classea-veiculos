import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Scale, Menu, X, MapPin, Clock, Phone } from 'lucide-react'
import { STORE, whatsappLink } from '../config'
import { useGarage } from '../lib/garage'
import { useToasts } from '../lib/toast'
import { getCar } from '../data/cars'
import { InstagramIcon, Logo, WhatsAppIcon } from './icons'
import { CarPhoto } from './CarPhoto'

const HELLO = 'Olá! Vim pelo site da Classe A Veículos e gostaria de mais informações.'

function TopBar() {
  return (
    <div className="bg-graphite text-[12px] text-white/80">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 sm:justify-between sm:px-6">
        <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-brand" /><b className="font-semibold text-white">Horário:</b> {STORE.hours}</span>
        <span className="hidden items-center gap-5 sm:inline-flex">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-brand" />{STORE.city}/{STORE.state}</span>
          <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
            <InstagramIcon className="size-3.5" />@{STORE.instagram}
          </a>
        </span>
      </div>
    </div>
  )
}

function Header() {
  const { favorites, compare } = useGarage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname, loc.search])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const link = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-[13px] font-bold uppercase tracking-wide transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand after:transition ${isActive ? 'text-slate-900 after:scale-x-100' : 'text-slate-600 after:scale-x-0 hover:text-slate-900 hover:after:scale-x-100'}`
  const counter = (v: number) => v > 0 && <span className="absolute -right-3 -top-1 grid size-4.5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{v}</span>

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition ${scrolled ? 'border-line shadow-soft' : 'border-transparent'}`}>
      <div className={`mx-auto flex max-w-7xl items-center gap-6 px-4 transition-all sm:px-6 ${scrolled ? 'h-16' : 'h-20'}`}>
        <Link to="/" aria-label="Classe A Veículos — início" className="shrink-0">
          <Logo className={`transition-all ${scrolled ? 'h-11' : 'h-14'}`} />
        </Link>
        <nav className="ml-auto hidden items-center gap-7 lg:flex">
          <NavLink to="/" end className={link}>Início</NavLink>
          <NavLink to="/estoque" className={link}>Estoque</NavLink>
          <a href={whatsappLink('Olá! Quero vender/trocar meu carro. Podem avaliar?')} target="_blank" rel="noreferrer" className={link({ isActive: false })}>Venda seu carro</a>
          <a href={whatsappLink('Olá! Quero simular um financiamento.')} target="_blank" rel="noreferrer" className={link({ isActive: false })}>Financie</a>
          <NavLink to="/favoritos" className={link} title="Favoritos"><span className="relative inline-flex"><Heart className="size-4.5" />{counter(favorites.length)}</span></NavLink>
          <NavLink to="/comparar" className={link} title="Comparar"><span className="relative inline-flex"><Scale className="size-4.5" />{counter(compare.length)}</span></NavLink>
        </nav>
        <div className="ml-auto hidden items-center gap-4 lg:ml-0 lg:flex">
          <a href={`tel:+${STORE.whatsapp}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:text-brand">
            <Phone className="size-4" />{STORE.phoneLabel}
          </a>
          <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(37,211,102,0.7)] transition hover:brightness-105">
            <WhatsAppIcon className="size-4.5" /> WhatsApp
          </a>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} className="ml-auto grid size-11 place-items-center rounded-full bg-ink-3 lg:hidden" aria-label="Menu" aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line bg-white lg:hidden">
            <div className="flex flex-col p-3 text-[15px] font-semibold">
              {[
                ['Início', '/'],
                ['Estoque', '/estoque'],
                [`Favoritos (${favorites.length})`, '/favoritos'],
                [`Comparar (${compare.length})`, '/comparar'],
              ].map(([l, to]) => (
                <Link key={to} to={to} className="rounded-xl px-3 py-3 hover:bg-ink">{l}</Link>
              ))}
              <a href={whatsappLink('Olá! Quero vender/trocar meu carro. Podem avaliar?')} target="_blank" rel="noreferrer" className="rounded-xl px-3 py-3 hover:bg-ink">Venda seu carro</a>
              <a href={whatsappLink('Olá! Quero simular um financiamento.')} target="_blank" rel="noreferrer" className="rounded-xl px-3 py-3 hover:bg-ink">Financie</a>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <a href={`tel:+${STORE.whatsapp}`} className="flex items-center justify-center gap-2 rounded-xl border border-line py-3 text-sm"><Phone className="size-4" /> Ligar</a>
                <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#25d366] py-3 text-sm text-white"><WhatsAppIcon className="size-4" /> WhatsApp</a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-24 bg-graphite text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo tone="dark" className="h-16" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            Seminovos e usados selecionados em {STORE.city}/{STORE.state}. Veja as fotos, a ficha técnica e fale com a gente pelo WhatsApp.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-brand hover:text-white"><InstagramIcon className="size-4.5" /></a>
            <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-[#25d366] hover:text-white"><WhatsAppIcon className="size-4.5" /></a>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Contato</h4>
          <p className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" />{STORE.address}</p>
          <p className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-brand" />{STORE.phoneLabel}</p>
          <p className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-brand" />{STORE.hours}</p>
        </div>
        <div className="space-y-2.5 text-sm">
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">Navegue</h4>
          <Link to="/estoque" className="block hover:text-white">Estoque completo</Link>
          <Link to="/estoque?body=suv" className="block hover:text-white">SUVs</Link>
          <Link to="/estoque?body=pickup" className="block hover:text-white">Picapes</Link>
          <Link to="/estoque?body=hatch" className="block hover:text-white">Hatches</Link>
          <Link to="/favoritos" className="block hover:text-white">Meus favoritos</Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {STORE.name} · {STORE.city}/{STORE.state}. Preços e condições sujeitos a alteração sem aviso prévio. Financiamento sujeito a análise de crédito.
      </div>
    </footer>
  )
}

function Toaster() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[90] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: -12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}
            className="rounded-full bg-graphite px-4 py-2 text-sm font-medium text-white shadow-xl">
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function CompareBar() {
  const { compare, toggleCompare, clearCompare } = useGarage()
  const loc = useLocation()
  const show = compare.length > 0 && loc.pathname !== '/comparar' && !loc.pathname.startsWith('/carro/')
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: 'spring', damping: 24 }}
          className="fixed bottom-4 left-4 right-20 z-40 mx-auto max-w-xl sm:right-24">
          <div className="glass flex items-center gap-3 rounded-2xl border border-line p-2.5 shadow-lift">
            <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
              {compare.map((id) => {
                const c = getCar(id)
                return c ? (
                  <button key={id} type="button" onClick={() => toggleCompare(id)} title="Remover" className="flex shrink-0 items-center gap-2 rounded-xl bg-ink-3 py-1 pl-1 pr-2.5 text-xs font-semibold hover:bg-slate-200">
                    <CarPhoto car={c} className="h-8 w-11 rounded-lg" />
                    {c.model}<X className="size-3 text-slate-500" />
                  </button>
                ) : null
              })}
            </div>
            <button type="button" onClick={clearCompare} className="hidden text-xs text-slate-500 hover:text-slate-900 sm:block">Limpar</button>
            <Link to="/comparar" className="shrink-0 rounded-xl bg-graphite px-4 py-2.5 text-sm font-bold text-white hover:bg-brand">Comparar ({compare.length})</Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function FloatingWhatsApp() {
  const loc = useLocation()
  // na página do carro, no celular, já existe a barra fixa com o botão do WhatsApp
  const onCar = loc.pathname.startsWith('/carro/')
  return (
    <a
      href={whatsappLink(HELLO)}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      className={`fixed bottom-4 right-4 z-40 size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.65)] transition hover:scale-105 sm:bottom-6 sm:right-6 ${onCar ? 'hidden lg:grid' : 'grid'}`}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}

export default function Layout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [loc.pathname])
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <CompareBar />
      <FloatingWhatsApp />
    </div>
  )
}
