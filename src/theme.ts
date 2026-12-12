import { flushSync } from 'react-dom'

type DocVT = Document & { startViewTransition?: (cb: () => void) => unknown }

/** Cambia el modo con un círculo que se expande desde el botón (si el navegador lo soporta). */
export function switchTheme(apply: () => void, from?: HTMLElement | null) {
  const doc = document as DocVT
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (from) {
    const r = from.getBoundingClientRect()
    document.documentElement.style.setProperty('--vx', `${r.left + r.width / 2}px`)
    document.documentElement.style.setProperty('--vy', `${r.top + r.height / 2}px`)
  }
  if (!doc.startViewTransition || reduce) { apply(); return }
  doc.startViewTransition(() => flushSync(apply))
}
