import type { Nav } from '../App'
import { useStore } from '../store'
import { fmtDate, fmtDuration, rirLabel, setNumbers } from '../util'
import { workoutStats } from './HistoryScreen'
import { ask } from '../dialog'
import { prsIn } from '../progress'

export default function WorkoutDetail({ id, nav }: { id: string; nav: Nav }) {
  const { workouts, set, exById } = useStore()
  const w = workouts.find(x => x.id === id)
  if (!w) return <div className="screen"><p>No encontrado.</p><button className="btn" onClick={() => nav({ name: 'history' })}>Volver</button></div>
  const st = workoutStats(w)
  const prs = prsIn(workouts, w.id)
  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={() => nav({ name: 'history' })}>‹</button>
        <div className="grow">
          <strong>{w.dayName}</strong>
          <small className="muted">{w.routineName} · {fmtDate(w.startedAt)}</small>
        </div>
      </header>
      <div className="stats">
        <div><strong>{w.finishedAt ? fmtDuration(w.finishedAt - w.startedAt) : '–'}</strong><small>duración</small></div>
        <div><strong>{st.sets}</strong><small>series</small></div>
        <div><strong>{st.volume.toLocaleString('es-AR')}</strong><small>kg volumen</small></div>
        <div><strong>{prs.size || st.failures}</strong><small>{prs.size ? 'récords' : 'al fallo'}</small></div>
      </div>
      {w.note && <p className="card note-view"><b>Notas:</b> {w.note}</p>}
      {w.exercises.filter(e => e.sets.some(s => s.done)).map(e => (
        <section key={e.uid} className="card">
          <div className="row between"><h2>{exById(e.exerciseId)?.name ?? e.exerciseId}</h2>{prs.has(e.exerciseId) && <span className="pill pr-pill">Récord</span>}</div>
          <table className="detail">
            <tbody>
              {e.sets.map((s, i) => (
                <tr key={i} className={(s.done ? '' : 'skipped') + (s.kind ? ' k-' + s.kind : '')}>
                  <td className="muted">{setNumbers(e.sets)[i]}</td>
                  <td>{s.weight || '–'} kg</td>
                  <td>× {s.reps || '–'}</td>
                  <td className={s.rir === 0 ? 'fail' : ''}>{rirLabel(s.rir)}</td>
                  <td className="muted">{s.done ? '' : 'no hecha'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {e.note && <p className="note-view"><b>Nota:</b> {e.note}</p>}
        </section>
      ))}
      {w.exercises.some(e => !e.sets.some(s => s.done)) && (
        <p className="muted">Sin hacer: {w.exercises.filter(e => !e.sets.some(s => s.done)).map(e => exById(e.exerciseId)?.name).join(', ')}</p>
      )}
      <button className="btn danger full" onClick={async () => {
        if (await ask('¿Borrar este entreno del historial?', 'Borrar')) { set(s => ({ ...s, workouts: s.workouts.filter(x => x.id !== id) })); nav({ name: 'history' }) }
      }}>Borrar entreno</button>
    </div>
  )
}
