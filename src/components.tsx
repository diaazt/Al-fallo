import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from './store'
import { MUSCLES } from './data/exercises'
import type { Exercise } from './types'
import { uid } from './util'

export function Stepper({ value, onChange, min = 0, max = 999, step = 1, format }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; format?: (v: number) => string
}) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(Math.max(min, value - step))} aria-label="menos">−</button>
      <span>{format ? format(value) : value}</span>
      <button onClick={() => onChange(Math.min(max, value + step))} aria-label="más">+</button>
    </div>
  )
}

const EQUIP = ['Barra', 'Mancuernas', 'Máquina', 'Polea', 'Smith', 'Peso corporal']

export function ExercisePicker({ onPick, onClose, title = 'Agregar ejercicio', initialMuscle = '', replacing }: { onPick: (e: Exercise) => void; onClose: () => void; title?: string; initialMuscle?: string; replacing?: string }) {
  const { allExercises, set } = useStore()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<string>(initialMuscle)
  const [closing, setClosing] = useState(false)
  const [dragY, setDragY] = useState(0)
  const drag = useRef<{ y: number } | null>(null)
  const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const [equip, setEquip] = useState('')
  const words = norm(q).split(/\s+/).filter(Boolean)
  const list = allExercises.filter(e => {
    if (muscle && e.muscle !== muscle) return false
    if (equip && e.equipment !== equip) return false
    if (e.name === replacing) return false
    const hay = norm(e.name + ' ' + e.equipment + ' ' + e.muscle)
    return words.every(w => hay.includes(w))
  })
  const groups = MUSCLES.map(m => ({ m, items: list.filter(e => e.muscle === m) })).filter(g => g.items.length)

  // Cierra con animación y después avisa
  const close = (then?: () => void) => {
    if (closing) return
    setClosing(true)
    setTimeout(() => (then ?? onClose)(), 260)
  }
  const pick = (e: Exercise) => close(() => onPick(e))
  const createCustom = () => {
    const ex: Exercise = { id: 'c-' + uid(), name: q.trim(), muscle: (muscle || 'Core') as Exercise['muscle'], equipment: 'Otro', custom: true }
    set(s => ({ ...s, customExercises: [...s.customExercises, ex] }))
    pick(ex)
  }
  // Bloquea el scroll de atrás mientras está abierto
  useEffect(() => { document.body.classList.add('no-scroll'); return () => document.body.classList.remove('no-scroll') }, [])

  // Deslizar hacia abajo desde la manija o el título para cerrar
  const onDown = (e: React.PointerEvent) => { drag.current = { y: e.clientY }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
  const onMove = (e: React.PointerEvent) => { if (drag.current) setDragY(Math.max(0, e.clientY - drag.current.y)) }
  const onUp = () => { if (!drag.current) return; drag.current = null; if (dragY > 110) close(); else setDragY(0) }

  return createPortal(
    <div className={'sheet-bg' + (closing ? ' closing' : '')} onClick={() => close()}>
      <div className={'sheet' + (closing ? ' closing' : '') + (dragY ? ' dragging' : '')} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true"
        style={dragY && !closing ? { transform: `translateY(${dragY}px)` } : undefined}>
        <div className="sheet-top" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="sheet-grab" />
          <div className="sheet-head">
            <div><h2>{title}</h2>{replacing && <small className="muted">En lugar de: {replacing}</small>}</div>
            <button className="btn ghost sm" onPointerDown={e => e.stopPropagation()} onClick={() => close()}>Cerrar</button>
          </div>
        </div>
        <input className="input" placeholder="Buscar…" value={q} onChange={e => setQ(e.target.value)} />
        <div className="chips">
          <button className={!muscle ? 'chip on' : 'chip'} onClick={() => setMuscle('')}>Todos</button>
          {MUSCLES.map(m => (
            <button key={m} className={muscle === m ? 'chip on' : 'chip'} onClick={() => setMuscle(m)}>{m}</button>
          ))}
        </div>
        <div className="chips chips-sub">
          {EQUIP.map(q => (
            <button key={q} className={equip === q ? 'chip sm on' : 'chip sm'} onClick={() => setEquip(equip === q ? '' : q)}>{q}</button>
          ))}
        </div>
        <div className="picker-list">
          {!list.length && !q.trim() && <p className="muted pick-empty">No hay ejercicios con ese filtro.</p>}
          {groups.map(g => (
            <div key={g.m} className="pick-group">
              {!muscle && <div className="pick-head">{g.m}</div>}
              {g.items.map(e => (
                <button key={e.id} className="list-item plain" onClick={() => pick(e)}>
                  <div><strong>{e.name}</strong><small className="muted">{e.equipment}</small></div>
                  <span className="chev">+</span>
                </button>
              ))}
            </div>
          ))}
          {q.trim() && list.length < 3 && !list.some(e => norm(e.name) === norm(q)) && (
            <button className="btn ghost full" onClick={createCustom}>+ Crear "{q.trim()}"{muscle && ` (${muscle})`}</button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
