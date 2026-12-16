import { useSyncExternalStore } from 'react'

export type Toast = { id: number; text: string }
let toasts: Toast[] = []
const ls = new Set<() => void>()
const emit = () => ls.forEach((l) => l())

export function toast(text: string) {
  const t = { id: Date.now() + Math.random(), text }
  toasts = [...toasts, t]
  emit()
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    emit()
  }, 2600)
}

export const useToasts = () =>
  useSyncExternalStore((l) => (ls.add(l), () => ls.delete(l)), () => toasts)
