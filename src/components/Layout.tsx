import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Scale, Menu, X, MapPin, Clock, Phone, ArrowUpRight } from 'lucide-react'
import { STORE, whatsappLink, type Seller } from '../config'
import { useGarage } from '../lib/garage'
import { irPara } from '../lib/scroll'
import { useToasts } from '../lib/toast'
import { getCar } from '../data/cars'
import { InstagramIcon, Logo, WhatsAppIcon } from './icons'
import { CarPhoto } from './CarPhoto'
import photoCredits from '../data/photoCredits.json'

const HELLO = 'Olá! Vim pelo site da Classe A Veículos e gostaria de mais informações.'
const SELL = 'Olá! Quero vender/trocar meu carro. Podem avaliar?'
const FINANCE = 'Olá! Quero simular um financiamento.'

function Header() {
  const { favorites, compare } = useGarage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname, loc.search])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // na página inicial o cabeçalho flutua transparente sobre a foto do banner
  const clear = loc.pathname === '/' && !scrolled && !open
  const tone = clear ? 'text-white' : 'text-night'
  const link = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-[14px] font-medium transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition after:duration-300 ${isActive ? 'after:scale-x-100' : 'opacity-80 after:scale-x-0 hover:opacity-100 hover:after:scale-x-100'}`
  const counter = (v: number) => v > 0 && <span className="absolute -right-2.5 -top-1.5 grid size-4 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{v}</span>

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${clear ? 'bg-transparent' : 'glass border-b border-black/[0.06]'} ${tone}`}>
      <div className="container-x flex h-[72px] items-center gap-8">
        <Link to="/" aria-label="Classe A Veículos — início" className="shrink-0">
          <Logo tone={clear ? 'dark' : 'light'} className="h-11" />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          <NavLink to="/estoque" className={link}>Estoque</NavLink>
          <a href={whatsappLink(SELL)} target="_blank" rel="noreferrer" className={link({ isActive: false })}>Venda seu carro</a>
          <a href={whatsappLink(FINANCE)} target="_blank" rel="noreferrer" className={link({ isActive: false })}>Financiamento</a>
          <Link to="/" state={{ secao: 'visite' }} className={link({ isActive: false })}>Onde estamos</Link>
        </nav>
        <div className="ml-auto hidden items-center gap-6 lg:flex">
          <NavLink to="/favoritos" className={link} title="Favoritos" aria-label="Favoritos"><span className="relative inline-flex"><Heart className="size-[18px]" />{counter(favorites.length)}</span></NavLink>
          <NavLink to="/comparar" className={link} title="Comparar" aria-label="Comparar"><span className="relative inline-flex"><Scale className="size-[18px]" />{counter(compare.length)}</span></NavLink>
          <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" className={`btn px-5 py-2.5 ${clear ? 'bg-white text-night hover:bg-white/90' : 'bg-night text-white hover:bg-night-3'}`}>
            <WhatsAppIcon className="size-4" /> Falar com a loja
          </a>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} className={`ml-auto grid size-11 place-items-center rounded-full lg:hidden ${clear ? 'bg-white/15 backdrop-blur' : 'bg-paper-2'}`} aria-label="Menu" aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line bg-white lg:hidden">
            <div className="container-x flex flex-col py-3 text-[17px] font-medium">
              {[
                ['Início', '/'],
                ['Estoque completo', '/estoque'],
                [`Favoritos (${favorites.length})`, '/favoritos'],
                [`Comparar (${compare.length})`, '/comparar'],
              ].map(([l, to]) => (
                <Link key={to} to={to} className="border-b border-line py-3.5">{l}</Link>
              ))}
              <a href={whatsappLink(SELL)} target="_blank" rel="noreferrer" className="border-b border-line py-3.5">Venda seu carro</a>
              <a href={whatsappLink(FINANCE)} target="_blank" rel="noreferrer" className="py-3.5">Financiamento</a>
              <div className="mt-2 grid grid-cols-2 gap-2 pb-2">
                <a href={`tel:+${STORE.phone}`} className="btn-outline py-3"><Phone className="size-4" /> Ligar</a>
                <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" className="btn-whatsapp py-3"><WhatsAppIcon className="size-4" /> WhatsApp</a>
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
    <footer className="grain relative mt-28 overflow-hidden bg-night text-white">
      <div className="container-x relative py-20">
        <div className="grid gap-10 border-b border-white/10 pb-16 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 className="display text-[44px] sm:text-[64px] lg:text-[80px]">
            Seu próximo carro<br /><em className="text-white/55">está em {STORE.city}.</em>
          </h2>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/estoque" className="btn-light">Ver o estoque <ArrowUpRight className="size-4" /></Link>
            <a href={whatsappLink(HELLO)} target="_blank" rel="noreferrer" className="btn-whatsapp"><WhatsAppIcon className="size-4" /> Chamar no WhatsApp</a>
          </div>
        </div>
        <div className="grid gap-10 pt-14 text-sm text-white/60 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="dark" className="h-14" />
            <p className="mt-5 max-w-xs leading-relaxed">Seminovos selecionados em {STORE.city}/{STORE.state}, com laudo, procedência e atendimento de perto.</p>
          </div>
          <div className="space-y-3">
            <h4 className="eyebrow text-white/40">Visite</h4>
            <p className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-white/40" /><span>{STORE.address}<br />CEP {STORE.cep}</span></p>
            <p className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-white/40" />{STORE.hours}</p>
          </div>
          <div className="space-y-3">
            <h4 className="eyebrow text-white/40">Fale com a gente</h4>
            <a href={`tel:+${STORE.phone}`} className="flex gap-2.5 hover:text-white"><Phone className="mt-0.5 size-4 shrink-0 text-white/40" />{STORE.phoneLabel}</a>
            {STORE.sellers.map((s) => (
              <a key={s.whatsapp} data-direct href={whatsappLink(HELLO, s)} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-white"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-white/40" /><span>{s.name} <span className="text-white/40">· {s.label}</span></span></a>
            ))}
            <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-white"><InstagramIcon className="mt-0.5 size-4 shrink-0 text-white/40" />@{STORE.instagram}</a>
          </div>
          <div className="space-y-3">
            <h4 className="eyebrow text-white/40">Navegue</h4>
            <Link to="/estoque" className="block hover:text-white">Estoque</Link>
            <a href={whatsappLink(SELL)} target="_blank" rel="noreferrer" className="block hover:text-white">Venda seu carro</a>
            <a href={whatsappLink(FINANCE)} target="_blank" rel="noreferrer" className="block hover:text-white">Financiamento</a>
            <Link to="/" state={{ secao: 'visite' }} className="block hover:text-white">Onde estamos</Link>
            <Link to="/favoritos" className="block hover:text-white">Favoritos</Link>
            <Link to="/comparar" className="block hover:text-white">Comparar</Link>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/35 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {STORE.name}. Preços e condições sujeitos a alteração. Financiamento sujeito a análise de crédito.</span>
          {photoCredits.length > 0 && <Link to="/creditos" className="hover:text-white/70">Fotos ilustrativas · créditos</Link>}
        </div>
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
            className="rounded-full bg-night px-4 py-2.5 text-sm font-medium text-white shadow-xl">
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
                  <button key={id} type="button" onClick={() => toggleCompare(id)} title="Remover" className="flex shrink-0 items-center gap-2 rounded-xl bg-paper-2 py-1 pl-1 pr-2.5 text-xs font-semibold hover:bg-line">
                    <CarPhoto car={c} className="h-8 w-11 rounded-lg" />
                    {c.model}<X className="size-3 text-muted" />
                  </button>
                ) : null
              })}
            </div>
            <button type="button" onClick={clearCompare} className="hidden text-xs text-muted hover:text-night sm:block">Limpar</button>
            <Link to="/comparar" className="btn-dark shrink-0 rounded-xl px-4 py-2.5">Comparar ({compare.length})</Link>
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
      className={`fixed bottom-4 right-4 z-40 size-14 place-items-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.65)] transition hover:scale-105 sm:bottom-6 sm:right-6 ${onCar ? 'hidden lg:grid' : 'grid'}`}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}

/**
 * A loja atende por mais de um WhatsApp. Qualquer link wa.me do site passa por aqui:
 * em vez de abrir direto, pergunta com quem a pessoa quer falar e mantém a mensagem pronta.
 * Links com `data-direct` (já apontam para um vendedor) abrem direto.
 */
function SellerPicker() {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    if (STORE.sellers.length < 2) return
    const on = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]') as HTMLAnchorElement | null
      if (!a || a.dataset.direct !== undefined) return
      e.preventDefault()
      setText(new URL(a.href).searchParams.get('text') ?? '')
    }
    document.addEventListener('click', on)
    return () => document.removeEventListener('click', on)
  }, [])
  useEffect(() => {
    if (text === null) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setText(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [text])
  const close = () => setText(null)
  const href = (s: Seller) => `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(text ?? '')}`
  return (
    <AnimatePresence>
      {text !== null && (
        <motion.div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Fechar" onClick={close} className="absolute inset-0 bg-night/55 backdrop-blur-[2px]" />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="seller-title"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-md rounded-t-[28px] bg-white p-6 pb-8 shadow-lift sm:rounded-[28px] sm:p-8">
            <button type="button" onClick={close} aria-label="Fechar" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-paper-2 text-muted hover:text-night"><X className="size-4" /></button>
            <p className="eyebrow text-muted">WhatsApp</p>
            <h2 id="seller-title" className="display mt-2 text-[34px]">Com quem você <em className="text-muted">quer falar?</em></h2>
            <p className="mt-2 text-sm text-muted">Os dois atendem pelo WhatsApp. A mensagem já vai pronta, é só enviar.</p>
            <div className="mt-6 space-y-2.5">
              {STORE.sellers.map((s) => (
                <a key={s.whatsapp} data-direct href={href(s)} target="_blank" rel="noreferrer" onClick={close}
                  className="group flex items-center gap-4 rounded-2xl border border-line p-3.5 pr-4 transition hover:border-night hover:bg-paper">
                  <span className="display grid size-12 shrink-0 place-items-center rounded-full bg-night text-[22px] text-white">{s.name[0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{s.name}</span>
                    <span className="num block text-sm text-muted">{s.label}</span>
                  </span>
                  <span className="grid size-10 place-items-center rounded-full bg-whatsapp text-white transition group-hover:scale-105"><WhatsAppIcon className="size-5" /></span>
                </a>
              ))}
            </div>
            <a href={`tel:+${STORE.phone}`} className="mt-5 flex items-center justify-center gap-2 text-sm text-muted hover:text-night">
              <Phone className="size-4" /> Prefere ligar? <span className="num font-semibold text-night">{STORE.phoneLabel}</span>
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Layout() {
  const loc = useLocation()
  const navigate = useNavigate()
  // seção de destino vem no "state" da navegação (não aparece no endereço)
  const secao = (loc.state as { secao?: string } | null)?.secao
  useEffect(() => {
    if (loc.hash) {
      // link antigo com #secao: tira o # do endereço e rola até a seção
      navigate({ pathname: loc.pathname, search: loc.search }, { replace: true, state: { secao: decodeURIComponent(loc.hash.slice(1)) } })
      return
    }
    if (secao) return void setTimeout(() => irPara(secao), 50)
    window.scrollTo({ top: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname, loc.hash, secao ? loc.key : ''])
  const home = loc.pathname === '/'
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className={`flex-1 ${home ? '' : 'pt-[72px]'}`}>
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <CompareBar />
      <FloatingWhatsApp />
      <SellerPicker />
    </div>
  )
}
