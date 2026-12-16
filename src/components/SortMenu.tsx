import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react'

type Option<T extends string> = { value: T; label: string; hint?: string }

/**
 * Menu de ordenação no lugar do <select> nativo (cuja lista abre quadrada e sem estilo).
 * Teclado: ↑/↓ navegam, Enter/Espaço escolhem, Esc fecha, Home/End vão às pontas.
 */
export function SortMenu<T extends string>({ value, options, onChange, className = '' }: {
  value: T; options: Option<T>[]; onChange: (v: T) => void; className?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()
  const current = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    requestAnimationFrame(() => list.current?.focus())
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', out)
    return () => document.removeEventListener('pointerdown', out)
  }, [open, options, value])

  const pick = (i: number) => { onChange(options[i].value); setOpen(false); root.current?.querySelector('button')?.focus() }
  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => (a >= last ? 0 : a + 1)),
      ArrowUp: () => setActive((a) => (a <= 0 ? last : a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => pick(active),
      ' ': () => pick(active),
      Escape: () => { setOpen(false); root.current?.querySelector('button')?.focus() },
      Tab: () => setOpen(false),
    }
    if (moves[e.key]) { if (e.key !== 'Tab') e.preventDefault(); moves[e.key]() }
  }

  return (
    <div ref={root} className={`relative ${className}`}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true) } }}
        className={`btn-outline w-full justify-between gap-2.5 bg-white px-5 ${open ? 'border-night' : ''}`}>
        <span className="flex min-w-0 items-center gap-2.5">
          <ArrowUpDown className="size-4 shrink-0 text-muted" />
          <span className="truncate"><span className="hidden text-muted sm:inline">Ordenar: </span>{current.label}</span>
        </span>
        <ChevronDown className={`size-4 shrink-0 transition duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul ref={list} id={id} role="listbox" tabIndex={-1} aria-label="Ordenar por" aria-activedescendant={`${id}-${active}`} onKeyDown={onKey}
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.16 }}
            className="absolute right-0 top-[calc(100%+8px)] z-30 w-[min(300px,calc(100vw-40px))] origin-top-right rounded-[22px] border border-line bg-white p-1.5 shadow-lift outline-none">
            <li className="eyebrow px-3.5 pb-1.5 pt-2.5 text-muted" role="presentation">Ordenar por</li>
            {options.map((o, i) => {
              const sel = o.value === value
              return (
                <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={sel} onPointerEnter={() => setActive(i)} onClick={() => pick(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors ${i === active ? 'bg-paper' : ''}`}>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[14px] ${sel ? 'font-semibold' : 'font-medium text-night/80'}`}>{o.label}</span>
                    {o.hint && <span className="block text-[12px] text-muted">{o.hint}</span>}
                  </span>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full transition ${sel ? 'bg-night text-white' : 'text-transparent'}`}><Check className="size-3.5" /></span>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
