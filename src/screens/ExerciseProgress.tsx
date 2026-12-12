import type { Nav } from '../App'
import { useStore } from '../store'
import { exerciseHistory } from '../progress'
import { fmtDate, rirLabel } from '../util'

export default function ExerciseProgress({ id, nav }: { id: string; nav: Nav }) {
  const { workouts, exById } = useStore()
  const ex = exById(id)
  const pts = exerciseHistory(workouts, id)
  if (!ex) return null
  const best = pts.reduce((a, p) => (p.e1rm > a.e1rm ? p : a), pts[0])
  const heaviest = Math.max(0, ...pts.map(p => p.best.w))
  const maxVol = Math.max(0, ...pts.map(p => p.volume))

  const H = 160, vals = pts.map(p => p.e1rm)
  const min = Math.min(...vals) * 0.97, max = Math.max(...vals) * 1.03, span = max - min || 1
  const xy = (v: number, i: number) => [pts.length > 1 ? 4 + (i / (pts.length - 1)) * 92 : 50, H - 10 - ((v - min) / span) * (H - 20)]

  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={() => nav({ name: 'progress' })}>‹</button>
        <div className="grow"><strong>{ex.name}</strong><small className="muted">{ex.muscle} · {ex.equipment}</small></div>
      </header>
      <div className="stats">
        <div><strong>{best?.e1rm ?? '–'}</strong><small>1RM estimado</small></div>
        <div><strong>{heaviest}</strong><small>kg más pesado</small></div>
        <div><strong>{maxVol.toLocaleString('es-AR')}</strong><small>kg volumen máx.</small></div>
      </div>
      <section className="card">
        <h2>1RM estimado por sesión</h2>
        <small className="muted">Calculado con la fórmula de Epley a partir de tu mejor serie de cada día.</small>
        {pts.length > 1 ? (
          <div className="chart">
            <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none">
              <polyline points={vals.map((v, i) => xy(v, i).join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </svg>
            {vals.map((v, i) => { const [x, y] = xy(v, i); return <span key={i} className="dot" style={{ left: `${x}%`, top: y }} title={`${v} kg`} /> })}
            <span className="ax top">{Math.round(max)} kg</span><span className="ax bot">{Math.round(min)} kg</span>
          </div>
        ) : <p className="muted">Con 2 sesiones o más vas a ver la curva.</p>}
      </section>
      <h2 className="section-title">Historial</h2>
      {[...pts].reverse().map(p => {
        const w = workouts.find(x => x.id === p.workoutId)!
        const sets = w.exercises.filter(e => e.exerciseId === id).flatMap(e => e.sets.filter(s => s.done && s.kind !== 'warm'))
        return (
          <button key={p.workoutId} className="card list-item" onClick={() => nav({ name: 'workoutDetail', id: p.workoutId })}>
            <div>
              <small className="muted">{fmtDate(p.date)} · {w.dayName}</small>
              <strong className="setlist">{sets.map(s => `${s.weight}×${s.reps}${s.rir === 0 ? ' F' : s.rir !== null ? ` ${rirLabel(s.rir).replace('RIR ', 'R')}` : ''}`).join('  ·  ')}</strong>
            </div>
            <span className="num muted">{p.e1rm}</span>
          </button>
        )
      })}
    </div>
  )
}
