import { useRef, useState } from 'react'
import { WEEKDAYS } from './data/templates'
import { weekdayIdx } from './workout'

/**
 * Tira semanal L..D. Con onSwap se puede arrastrar un día sobre otro para intercambiarlos.
 * Con onTap, tocar un día (sin arrastrar) hace otra acción (ej. cambiar qué se entrena).
 */
export function WeekStrip({ labels, trained, showToday = true, onSwap, onTap }: {
  labels: (string | null)[]; trained?: boolean[]; showToday?: boolean
  onSwap?: (a: number, b: number) => void; onTap?: (i: number) => void
}) {
  const today = weekdayIdx()
  const [drag, setDrag] = useState<{ from: number; dx: number; dy: number; over: number | null } | null>(null)
  const start = useRef<{ i: number; x: number; y: number; moved: boolean; box: { l: number; t: number; w: number; h: number } } | null>(null)
  const [landed, setLanded] = useState<number[]>([])
  const editable = !!(onSwap || onTap)

  const down = (i: number) => (e: React.PointerEvent) => {
    if (!editable) return
    const el = e.currentTarget as HTMLElement
    start.current = { i, x: e.clientX, y: e.clientY, moved: false, box: { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } }
    el.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    const st = start.current
    if (!st || !onSwap) return
    const dx = e.clientX - st.x, dy = e.clientY - st.y
    if (!st.moved && Math.hypot(dx, dy) < 6) return
    st.moved = true
    const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => (n as HTMLElement).dataset?.wd !== undefined && Number((n as HTMLElement).dataset.wd) !== st.i) as HTMLElement | undefined
    setDrag({ from: st.i, dx, dy, over: el ? Number(el.dataset.wd) : null })
  }
  const up = () => {
    const st = start.current
    start.current = null
    if (!st) return
    if (st.moved && drag && drag.over !== null && onSwap) {
      onSwap(st.i, drag.over)
      setLanded([st.i, drag.over])
      setTimeout(() => setLanded([]), 500)
      navigator.vibrate?.(20)
    } else if (!st.moved && onTap) onTap(st.i)
    setDrag(null)
  }

  return (
    <div className={'week' + (editable ? ' edit' : '') + (drag ? ' dragging' : '')}>
      {WEEKDAYS.map((d, i) => {
        const isFrom = drag?.from === i
        return (
          <div key={i} data-wd={i}
            className={'wd' + (labels[i] ? ' train' : ' rest') + (showToday && i === today ? ' today' : '') + (trained?.[i] ? ' did' : '')
              + (isFrom ? ' source' : '') + (drag?.over === i ? ' target' : '') + (landed.includes(i) ? ' landed' : '')}
            onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { start.current = null; setDrag(null) }}
            role={editable ? 'button' : undefined} tabIndex={editable ? 0 : undefined}
            onKeyDown={e => { if (onTap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onTap(i) } }}>
            <span className="wd-l">{d}</span>
            <span className="wd-t">{(labels[i] ?? 'Desc.').replace('+', '+\u200b')}</span>
          </div>
        )
      })}
      {drag && start.current && (
        <div className={'wd ghost' + (labels[drag.from] ? ' train' : ' rest')} aria-hidden
          style={{ left: start.current.box.l, top: start.current.box.t, width: start.current.box.w, height: start.current.box.h, transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.12) rotate(-4deg)` }}>
          <span className="wd-t">{(labels[drag.from] ?? 'Desc.').replace('+', '+\u200b')}</span>
        </div>
      )}
    </div>
  )
}

/** Etiqueta corta para un día: "Push (banca)" → "Push", "Superior 1" → "Sup 1" */
export function shortName(name: string) {
  const base = name.replace(/\s*\(.*\)\s*/g, ' ').trim()
  const words = base.split(/\s+/)
  if (words.length === 1) return words[0].slice(0, 7)
  if (/^\d+$|^[A-Z]$/.test(words.at(-1)!)) return words[0].slice(0, 4) + ' ' + words.at(-1)
  return words[0].slice(0, 7)
}
