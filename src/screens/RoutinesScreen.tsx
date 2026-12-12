import type { Nav } from '../App'
import { useStore } from '../store'

export default function RoutinesScreen({ nav }: { nav: Nav }) {
  const { routines, set } = useStore()
  const createBlank = () => nav({ name: 'routine', id: 'new' })
  return (
    <div className="screen">
      <header className="bar"><h1>Rutinas</h1></header>
      <button className="card promo" onClick={() => nav({ name: 'templates' })}>
        <strong>Programas probados</strong>
        <small>PPL, Arnold, PHUL, 5/3/1, Starting Strength, GZCLP… con calendario y cómo progresar</small>
        <span className="cta">Ver los 14 programas →</span>
      </button>
      <button className="btn full" onClick={createBlank}>+ Armar rutina desde cero</button>
      {routines.length > 0 && <h2 className="section-title">Mis rutinas</h2>}
      {routines.map((r, i) => (
        <div key={r.id} className="card list-item">
          <button className="plain-btn grow" onClick={() => nav({ name: 'routine', id: r.id })}>
            <strong>{r.name}</strong>
            <small className="muted">{r.schedule ? r.schedule.filter(x => x !== null).length : r.days.length} días/semana · {r.days.reduce((n, d) => n + d.exercises.length, 0)} ejercicios</small>
          </button>
          {i === 0 ? <span className="pill">Principal</span> : (
            <button className="btn sm" onClick={() => set(s => ({ ...s, routines: [r, ...s.routines.filter(x => x.id !== r.id)] }))}>Usar</button>
          )}
        </div>
      ))}
    </div>
  )
}
