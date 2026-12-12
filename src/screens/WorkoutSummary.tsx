import { useEffect, useRef } from 'react'
import type { Nav } from '../App'
import { useStore } from '../store'
import { prsIn, exerciseHistory } from '../progress'
import { workoutStats } from './HistoryScreen'
import { CountUp, confettiFrom } from '../fx'
import { startOfWeek } from '../workout'

/** Para que el volumen se entienda: lo comparamos con cosas pesadas */
const THINGS: { kg: number; one: string; many: string }[] = [
  { kg: 12000, one: 'un colectivo', many: 'colectivos' },
  { kg: 5000, one: 'un elefante', many: 'elefantes' },
  { kg: 1200, one: 'un auto', many: 'autos' },
  { kg: 500, one: 'una vaca', many: 'vacas' },
  { kg: 250, one: 'un piano', many: 'pianos' },
  { kg: 1, one: 'un kilo de yerba', many: 'kilos de yerba' },
]
function compare(kg: number) {
  const t = THINGS.find(t => kg >= t.kg * 1.5) ?? THINGS.find(t => kg >= t.kg) ?? THINGS[THINGS.length - 1]
  const n = Math.round((kg / t.kg) * 10) / 10
  return n <= 1.05 ? t.one : `${n.toLocaleString('es-AR')} ${t.many}`
}

const LINES = [
  'Se terminó. Ahora a comer y a dormir.',
  'Otro ladrillo en la pared.',
  'Hoy sumaste. La constancia gana.',
  'Listo. Mañana te lo agradecés.',
  'Uno más en el cuaderno.',
]

export default function WorkoutSummary({ id, nav }: { id: string; nav: Nav }) {
  const { workouts, routines, exById } = useStore()
  const w = workouts.find(x => x.id === id)
  const stampRef = useRef<HTMLDivElement>(null)
  const prs = w ? prsIn(workouts, w.id) : new Set<string>()

  useEffect(() => {
    const t1 = setTimeout(() => confettiFrom(stampRef.current, { count: prs.size ? 90 : 50, power: 1.3, spread: 1.4 }), 380)
    const t2 = prs.size ? setTimeout(() => confettiFrom(stampRef.current, { count: 50, power: 1.1, spread: 2 }), 1300) : 0
    navigator.vibrate?.([30, 60, 30, 60, 120])
    return () => { clearTimeout(t1); clearTimeout(t2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!w) return <div className="screen"><button className="btn" onClick={() => nav({ name: 'home' })}>Inicio</button></div>

  const st = workoutStats(w)
  const min = w.finishedAt ? Math.max(1, Math.round((w.finishedAt - w.startedAt) / 60000)) : 0
  const idx = workouts.findIndex(x => x.id === w.id)
  const prevSame = [...workouts.slice(0, idx)].reverse().find(x => x.routineId === w.routineId && (w.dayUid ? x.dayUid === w.dayUid : x.dayName === w.dayName))
  const prevVol = prevSame ? workoutStats(prevSame).volume : 0
  const diff = prevVol ? Math.round(((st.volume - prevVol) / prevVol) * 100) : null
  const routine = routines.find(r => r.id === w.routineId)
  const planned = routine?.schedule?.filter(x => x !== null).length ?? routine?.days.length ?? 0
  const weekCount = workouts.filter(x => x.routineId === w.routineId && x.startedAt >= startOfWeek(w.startedAt) && x.startedAt <= w.startedAt).length
  const line = LINES[w.startedAt % LINES.length]

  const prList = [...prs].map(exId => {
    const h = exerciseHistory(workouts.slice(0, idx + 1), exId)
    const now = h.at(-1)!
    const before = Math.max(...h.slice(0, -1).map(p => p.e1rm))
    return { exId, name: exById(exId)?.name ?? exId, best: now.best, gain: Math.round((now.e1rm - before) * 10) / 10 }
  })

  return (
    <div className="screen summary">
      <div className="sum-stamp" ref={stampRef}>
        <span>Entreno</span>
        <strong>terminado</strong>
      </div>
      <p className="sum-day">{w.dayName}</p>
      <p className="muted sum-line">{line}</p>

      <div className="sum-grid">
        <div style={{ ['--i' as string]: 0 }}><strong><CountUp value={min} delay={500} /></strong><small>minutos</small></div>
        <div style={{ ['--i' as string]: 1 }}><strong><CountUp value={st.sets} delay={600} /></strong><small>series</small></div>
        <div style={{ ['--i' as string]: 2 }} className="wide">
          <strong><CountUp value={st.volume} delay={700} duration={1500} /> <em>kg</em></strong>
          <small>{st.volume > 0 ? <>movidos en total · como {compare(st.volume)}</> : 'volumen'}</small>
        </div>
        <div style={{ ['--i' as string]: 3 }}><strong className={st.failures ? 'red' : ''}><CountUp value={st.failures} delay={800} /></strong><small>al fallo</small></div>
        <div style={{ ['--i' as string]: 4 }}>
          {diff === null ? <><strong>1ª</strong><small>vez este día</small></> : <><strong className={diff >= 0 ? 'red' : ''}>{diff > 0 ? '+' : ''}<CountUp value={diff} delay={900} />%</strong><small>volumen vs. la última</small></>}
        </div>
      </div>

      {prList.length > 0 && (
        <section className="card sum-prs">
          <h2>{prList.length === 1 ? 'Récord nuevo' : `${prList.length} récords nuevos`}</h2>
          {prList.map((p, i) => (
            <div key={p.exId} className="sum-pr" style={{ ['--i' as string]: i }}>
              <span className="star">★</span>
              <div className="grow"><strong>{p.name}</strong><small className="muted">{p.best.w} kg × {p.best.r} · 1RM est. +{p.gain.toLocaleString('es-AR')} kg</small></div>
            </div>
          ))}
        </section>
      )}

      {planned > 0 && (
        <div className="sum-week">
          <small className="muted">Esta semana</small>
          <div className="sum-dots">
            {Array.from({ length: planned }, (_, i) => <i key={i} className={i < weekCount ? 'on' : ''} style={{ ['--i' as string]: i }} />)}
          </div>
          <small><b>{Math.min(weekCount, planned)} de {planned}</b>{weekCount >= planned ? ' · ¡semana completa!' : ''}</small>
        </div>
      )}

      <div className="sum-actions">
        <button className="btn primary full" onClick={() => nav({ name: 'home' })}>Listo</button>
        <button className="btn ghost full" onClick={() => nav({ name: 'workoutDetail', id: w.id })}>Ver detalle de las series</button>
      </div>
    </div>
  )
}
