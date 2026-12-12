import type { Nav } from '../App'
import { useStore } from '../store'
import type { Workout } from '../types'
import { fmtDate, fmtDuration } from '../util'
import { ask, notify } from '../dialog'

export const workoutStats = (w: Workout) => {
  const sets = w.exercises.flatMap(e => e.sets.filter(s => s.done && s.kind !== 'warm'))
  const volume = sets.reduce((v, s) => v + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0), 0)
  const failures = sets.filter(s => s.rir === 0).length
  return { sets: sets.length, volume: Math.round(volume), failures }
}

export default function HistoryScreen({ nav }: { nav: Nav }) {
  const store = useStore()
  const { workouts, set } = store
  const exportData = () => {
    const data = JSON.stringify({ routines: store.routines, workouts, customExercises: store.customExercises }, null, 2)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    a.download = `al-fallo-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importData = (file: File) => {
    file.text().then(async t => {
      try {
        const d = JSON.parse(t)
        if (!Array.isArray(d.workouts) || !Array.isArray(d.routines)) throw new Error()
        if (await ask('Esto reemplaza tus rutinas e historial actuales. ¿Seguir?', 'Reemplazar'))
          set(s => ({ ...s, routines: d.routines, workouts: d.workouts, customExercises: d.customExercises ?? [] }))
      } catch { notify('El archivo no es un backup válido de Al fallo.') }
    })
  }
  return (
    <div className="screen">
      <header className="bar"><h1>Historial</h1></header>
      {!workouts.length && <p className="muted center">Cuando termines tu primer entreno, aparece acá.</p>}
      {[...workouts].reverse().map(w => {
        const st = workoutStats(w)
        return (
          <button key={w.id} className="card list-item" onClick={() => nav({ name: 'workoutDetail', id: w.id })}>
            <div>
              <small className="muted">{fmtDate(w.startedAt)}{w.finishedAt && ` · ${fmtDuration(w.finishedAt - w.startedAt)}`}</small>
              <strong>{w.dayName}</strong>
              <small className="muted">{st.sets} series · {st.volume.toLocaleString('es-AR')} kg{st.failures ? ` · ${st.failures} al fallo` : ''}</small>
            </div>
            <span className="chev">›</span>
          </button>
        )
      })}
      <div className="backup">
        <small className="muted">Tus datos se guardan solo en este dispositivo. Hacé un backup de vez en cuando.</small>
        <div className="row gap">
          <button className="btn sm grow" onClick={exportData}>Exportar backup</button>
          <label className="btn sm grow">Importar<input type="file" accept="application/json" hidden onChange={e => e.target.files?.[0] && importData(e.target.files[0])} /></label>
        </div>
      </div>
    </div>
  )
}
