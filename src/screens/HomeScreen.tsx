import type { Nav } from '../App'
import { useStore } from '../store'
import { nextDayIndex, startOfWeek, startWorkout, weekdayIdx } from '../workout'
import { WeekStrip, shortName } from '../week'
import { fmtDate, fmtRest } from '../util'
import { switchTheme } from '../theme'

export default function HomeScreen({ nav }: { nav: Nav }) {
  const { routines, workouts, active, set, exById, theme } = useStore()
  const dark = theme === 'dark'
  const routine = routines[0]
  const wk = startOfWeek()
  const thisWeek = workouts.filter(w => w.startedAt >= wk)
  const trained = Array.from({ length: 7 }, (_, i) => thisWeek.some(w => weekdayIdx(w.startedAt) === i))
  const last = workouts.at(-1)

  // racha: semanas seguidas con al menos un entreno (la semana actual no la corta si todavía no entrenaste)
  const W = 7 * 864e5
  const hasIn = (from: number) => workouts.some(w => w.startedAt >= from && w.startedAt < from + W)
  let streak = 0
  for (let s = hasIn(wk) ? wk : wk - W; hasIn(s); s -= W) streak++

  const start = (dayIdx: number) => {
    if (!routine) return
    set(s => ({ ...s, active: startWorkout(routine, routine.days[dayIdx], s.workouts, exById) }))
    nav({ name: 'workout' })
  }

  const next = routine ? nextDayIndex(routine, workouts) : 0
  const nextDay = routine?.days[next]
  const lbl = (i: number) => routine?.days[i]?.short ?? shortName(routine?.days[i]?.name ?? '')
  // En programas que alternan (A/B…), proyecta la rotación sobre los días que quedan de la semana
  const weekLabels: (string | null)[] = !routine?.schedule ? Array(7).fill('·') : (() => {
    if (!routine.rotating) return routine.schedule!.map(i => (i === null ? null : lbl(i)))
    const today = weekdayIdx()
    let k = next
    return routine.schedule!.map((i, d) => {
      if (i === null) return null
      const done = thisWeek.find(w => weekdayIdx(w.startedAt) === d)
      if (done) { const j = routine.days.findIndex(x => x.uid === done.dayUid); return j >= 0 ? lbl(j) : lbl(i) }
      if (d < today) return lbl(i)
      const out = lbl(k); k = (k + 1) % routine.days.length; return out
    })
  })()
  const planned = routine?.schedule?.filter(x => x !== null).length ?? routine?.days.length ?? 0
  const totalSets = nextDay?.exercises.reduce((n, e) => n + e.sets, 0) ?? 0
  const estMin = nextDay ? Math.round(nextDay.exercises.reduce((n, e) => n + e.sets * (45 + e.restSec), 0) / 60) : 0

  return (
    <div className="screen">
      <header className="hero">
        <div>
          <h1>Al fallo<span>.</span></h1>
          <p className="muted">
            {last ? `Último entreno: ${fmtDate(last.startedAt)}` : 'Registrá cada serie. Llevalo al fallo.'}
          </p>
        </div>
        <button className="theme-btn" aria-label={dark ? 'Pasar a modo claro' : 'Pasar a modo noche'}
          onClick={e => { const el = e.currentTarget; switchTheme(() => set(s => ({ ...s, theme: dark ? 'light' : 'dark' })), el) }}>
          {dark ? (
            <svg key="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          ) : (
            <svg key="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
          )}
        </button>
      </header>

      {active && (
        <button className="card resume" onClick={() => nav({ name: 'workout' })}>
          <div className="label">Entreno en curso</div>
          <strong>{active.dayName}</strong>
          <span className="cta">Continuar →</span>
        </button>
      )}

      {!routine && (
        <div className="card empty">
          <h2>Elegí tu programa</h2>
          <p className="muted">Push Pull Legs, Arnold, PHUL, PHAT, 5×5 y más, con su calendario y cómo progresar.</p>
          <button className="btn primary" onClick={() => nav({ name: 'templates' })}>Ver programas</button>
          <button className="btn ghost" onClick={() => nav({ name: 'routines' })}>Armar la mía desde cero</button>
        </div>
      )}

      {routine && (
        <>
          <section className={'card week-card' + (planned && thisWeek.length >= planned ? ' complete' : '')}>
            {planned > 0 && thisWeek.length >= planned && <div className="week-stamp" aria-label="Semana completa">Semana<br />completa</div>}
            <div className="row between">
              <div>
                <small className="muted">Esta semana · {routine.name}</small>
                <h2>{thisWeek.length} de {planned} entrenos</h2>
              </div>
              {streak > 1 && <span className="pill soft">{streak} semanas seguidas</span>}
            </div>
            <div className="meter"><div style={{ width: `${Math.min(100, (thisWeek.length / Math.max(1, planned)) * 100)}%` }} /></div>
            <WeekStrip
              labels={weekLabels}
              trained={trained}
              onSwap={routine.schedule ? (a, b) => set(s => ({ ...s, routines: s.routines.map(r => r.id === routine.id && r.schedule ? { ...r, schedule: (() => { const n = [...r.schedule!]; [n[a], n[b]] = [n[b], n[a]]; return n })() } : r) })) : undefined}
            />
          </section>

          {!active && nextDay && (
            <section className="card next-card">
              <small className="label">Te toca</small>
              <h2 className="next-title">{nextDay.name}</h2>
              <small className="muted">{nextDay.exercises.length} ejercicios · {totalSets} series · ~{estMin} min</small>
              <ol className="next-list">
                {nextDay.exercises.map(e => (
                  <li key={e.uid}>
                    <span>{exById(e.exerciseId)?.name}</span>
                    <span className="muted num">{e.sets}×{e.repsMin === e.repsMax ? e.repsMin : `${e.repsMin}-${e.repsMax}`} · {fmtRest(e.restSec)}</span>
                  </li>
                ))}
              </ol>
              <button className="btn primary full big" onClick={() => start(next)} disabled={!nextDay.exercises.length}>Empezar entreno</button>
            </section>
          )}

          {!active && routine.days.length > 1 && (
            <section>
              <small className="muted">¿Hoy hacés otro día?</small>
              <div className="chips wrap">
                {routine.days.map((d, i) => i !== next && (
                  <button key={d.uid} className="chip" onClick={() => start(i)}>{d.name}</button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
