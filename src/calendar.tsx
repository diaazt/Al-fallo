import { useState } from 'react'
import type { Workout } from './types'

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Calendario del mes con los días entrenados sellados en rojo */
export function TrainingCalendar({ workouts, onOpen }: { workouts: Workout[]; onOpen?: (id: string) => void }) {
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const first = new Date(ym.y, ym.m, 1)
  const days = new Date(ym.y, ym.m + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const byDay = new Map<number, Workout[]>()
  for (const w of workouts) {
    const d = new Date(w.startedAt)
    if (d.getFullYear() === ym.y && d.getMonth() === ym.m) byDay.set(d.getDate(), [...(byDay.get(d.getDate()) ?? []), w])
  }
  const isThisMonth = ym.y === now.getFullYear() && ym.m === now.getMonth()
  const shift = (k: number) => setYm(({ y, m }) => { const d = new Date(y, m + k, 1); return { y: d.getFullYear(), m: d.getMonth() } })
  const count = [...byDay.values()].reduce((n, l) => n + l.length, 0)

  return (
    <section className="card cal">
      <div className="row between">
        <button className="cal-nav" onClick={() => shift(-1)} aria-label="Mes anterior">‹</button>
        <div className="cal-title">
          <h2>{MONTHS[ym.m]} <span className="muted">{ym.y !== now.getFullYear() ? ym.y : ''}</span></h2>
          <small className="muted">{count ? `${count} ${count === 1 ? 'entreno' : 'entrenos'}` : 'Sin entrenos'}</small>
        </div>
        <button className="cal-nav" onClick={() => shift(1)} disabled={isThisMonth} aria-label="Mes siguiente">›</button>
      </div>
      <div className="cal-grid" key={`${ym.y}-${ym.m}`}>
        {DOW.map(d => <span key={d} className="cal-dow">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1
          const ws = byDay.get(day)
          const today = isThisMonth && day === now.getDate()
          return (
            <button key={day} className={'cal-day' + (ws ? ' on' : '') + (today ? ' today' : '')} style={{ ['--i' as string]: i }}
              disabled={!ws} onClick={() => ws && onOpen?.(ws[ws.length - 1].id)} title={ws?.map(w => w.dayName).join(', ')}>
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}
