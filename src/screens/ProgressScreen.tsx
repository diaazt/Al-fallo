import { useState } from 'react'
import type { Nav } from '../App'
import { useStore } from '../store'
import { exerciseHistory, type Point } from '../progress'
import { MUSCLES } from '../data/exercises'
import { fmtDate } from '../util'
import { startOfWeek } from '../workout'
import { TrainingCalendar } from '../calendar'

export function Spark({ pts, h = 36 }: { pts: Point[]; h?: number }) {
  if (pts.length < 2) return <div className="spark-empty" style={{ height: h }} />
  const vals = pts.map(p => p.e1rm), min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1
  const d = vals.map((v, i) => `${(i / (vals.length - 1)) * 100},${h - 4 - ((v - min) / span) * (h - 8)}`).join(' ')
  return (
    <svg className="spark" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" style={{ height: h }}>
      <polyline points={d} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export default function ProgressScreen({ nav }: { nav: Nav }) {
  const { workouts, allExercises, body = [] } = useStore()
  const weights = [...body].sort((a, b) => a.date - b.date).filter(e => e.weight !== undefined)
  const wNow = weights.at(-1)?.weight, wFirst = weights[0]?.weight
  const [muscle, setMuscle] = useState('')

  // series efectivas por músculo esta semana
  const wk = startOfWeek()
  const setsByMuscle = new Map<string, number>()
  for (const w of workouts.filter(w => w.startedAt >= wk))
    for (const e of w.exercises) {
      const m = allExercises.find(x => x.id === e.exerciseId)?.muscle
      if (m) setsByMuscle.set(m, (setsByMuscle.get(m) ?? 0) + e.sets.filter(s => s.done && s.kind !== 'warm').length)
    }

  const logged = allExercises
    .map(ex => ({ ex, pts: exerciseHistory(workouts, ex.id) }))
    .filter(x => x.pts.length && (!muscle || x.ex.muscle === muscle))
    .sort((a, b) => b.pts.at(-1)!.date - a.pts.at(-1)!.date)

  return (
    <div className="screen">
      <header className="bar"><h1>Progreso</h1></header>

      <TrainingCalendar workouts={workouts} onOpen={id => nav({ name: 'workoutDetail', id })} />

      <button className="card body-card" onClick={() => nav({ name: 'body' })}>
        <div className="grow">
          <small className="muted">Cuerpo</small>
          {wNow !== undefined ? (
            <h2>{wNow.toLocaleString('es-AR')} kg {weights.length > 1 && <span className="muted body-delta">{wNow - wFirst! > 0 ? '+' : ''}{(wNow - wFirst!).toLocaleString('es-AR', { maximumFractionDigits: 1 })} kg</span>}</h2>
          ) : <h2>Anotá tu peso y medidas</h2>}
        </div>
        <span className="chev">›</span>
      </button>

      <section className="card">
        <h2>Series por músculo esta semana</h2>
        <small className="muted">Referencia habitual para hipertrofia: 10–20 series por músculo por semana.</small>
        <div className="mbars">
          {MUSCLES.map(m => {
            const n = setsByMuscle.get(m) ?? 0
            return (
              <div key={m} className="mbar">
                <span>{m}</span>
                <div className="track"><div className={n >= 10 ? 'ok' : ''} style={{ width: `${Math.min(100, (n / 20) * 100)}%` }} /><i style={{ left: '50%' }} /></div>
                <b className="num">{n}</b>
              </div>
            )
          })}
        </div>
      </section>

      <h2 className="section-title">Ejercicios</h2>
      <div className="chips">
        <button className={!muscle ? 'chip on' : 'chip'} onClick={() => setMuscle('')}>Todos</button>
        {MUSCLES.map(m => <button key={m} className={muscle === m ? 'chip on' : 'chip'} onClick={() => setMuscle(m)}>{m}</button>)}
      </div>
      {!logged.length && <p className="muted center">Cuando registres series, acá vas a ver tu evolución por ejercicio.</p>}
      {logged.map(({ ex, pts }) => {
        const first = pts[0].e1rm, lastP = pts.at(-1)!, best = Math.max(...pts.map(p => p.e1rm))
        const diff = first ? Math.round(((lastP.e1rm - first) / first) * 100) : 0
        return (
          <button key={ex.id} className="card prog-item" onClick={() => nav({ name: 'exercise', id: ex.id })}>
            <div className="grow">
              <strong>{ex.name}</strong>
              <small className="muted">{pts.length} sesiones · último {fmtDate(lastP.date)} · última: {lastP.best.w} kg × {lastP.best.r}</small>
            </div>
            <div className="prog-right">
              <Spark pts={pts} />
              <small className="num">{best} kg 1RM est.{pts.length > 1 && <em className={diff >= 0 ? 'up' : 'down'}> {diff >= 0 ? '+' : ''}{diff}%</em>}</small>
            </div>
          </button>
        )
      })}
    </div>
  )
}
