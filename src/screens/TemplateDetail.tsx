import { useState } from 'react'
import type { Nav } from '../App'
import { useStore } from '../store'
import { TEMPLATES, routineFromTemplate, type TemplateDay } from '../data/templates'
import { ExercisePicker } from '../components'
import { WeekStrip } from '../week'
import { fmtRest, rirLabel } from '../util'

export default function TemplateDetail({ id, nav }: { id: string; nav: Nav }) {
  const { set, exById } = useStore()
  const t = TEMPLATES.find(x => x.id === id)
  const [week, setWeek] = useState<(string | null)[]>(() => t?.week ?? [])
  const [days, setDays] = useState<TemplateDay[]>(() => t?.days ?? [])
  // picker: día y posición a reemplazar (null = agregar al final)
  const [picker, setPicker] = useState<{ day: string; idx: number | null } | null>(null)
  if (!t) return null
  const changed = week.join() !== t.week.join()
  const daysChanged = JSON.stringify(days) !== JSON.stringify(t.days)
  const editDay = (key: string, fn: (d: TemplateDay) => TemplateDay) => setDays(ds => ds.map(d => (d.key === key ? fn(d) : d)))
  const use = () => {
    const r = routineFromTemplate({ ...t, days }, week)
    set(s => ({ ...s, routines: [r, ...s.routines] }))
    nav({ name: 'home' })
  }
  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={() => nav({ name: 'templates' })}>‹</button>
        <div className="grow"><strong>{t.name}</strong><small className="muted">{t.author}</small></div>
      </header>

      <div className="stats">
        <div><strong>{t.daysPerWeek}</strong><small>días por semana</small></div>
        <div><strong>{t.level}</strong><small>nivel</small></div>
        <div><strong>{t.duration}</strong><small>por sesión</small></div>
      </div>
      <p>{t.summary}</p>
      <p className="freq">{t.frequency}</p>

      <section className="card">
        <div className="row between"><h2>Tu semana</h2>{changed && <button className="btn ghost sm" onClick={() => setWeek(t.week)}>Restablecer</button>}</div>
        <WeekStrip labels={week.map(k => (k ? t.days.find(d => d.key === k)!.short : null))} showToday={false}
          onSwap={(a, b) => setWeek(w => { const n = [...w]; [n[a], n[b]] = [n[b], n[a]]; return n })} />
        <p className="week-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9l-3 3 3 3M19 9l3 3-3 3M2 12h20" /></svg>Arrastrá un día sobre otro para moverlo (también los descansos).</p>
      </section>

      <section className="card">
        <h2>Cómo se usa</h2>
        <ul className="bullets">{t.howTo.map((h, i) => <li key={i}>{h}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Cómo progresar</h2>
        <ul className="bullets">{t.progression.map((h, i) => <li key={i}>{h}</li>)}</ul>
      </section>

      <div className="row between section-row">
        <h2 className="section-title">Los entrenamientos</h2>
        {daysChanged && <button className="btn ghost sm" onClick={() => setDays(t.days)}>Restablecer</button>}
      </div>
      <p className="muted small">Tocá <b>Cambiar</b> para usar otro ejercicio (por ejemplo, en Smith o en máquina), la <b>×</b> para sacarlo, o agregá los que quieras.</p>
      {days.map(d => (
        <section key={d.key} className="card">
          <div className="row between"><h2>{d.name}</h2>{d.short.toLowerCase() !== d.name.toLowerCase() && <span className="pill soft">{d.short}</span>}</div>
          <small className="muted">{d.focus}</small>
          <ul className="tex-list">
            {d.ex.map(([exId, sets, rMin, rMax, rest, rir, note], i) => (
              <li key={exId + i} className="tex">
                <div className="tex-main">
                  <strong>{exById(exId)?.name}</strong>
                  <small className="muted num">{sets}×{rMin === rMax ? rMin : `${rMin}–${rMax}`} · {fmtRest(rest)} · {rirLabel(rir)}</small>
                  {note && <small className="hint">{note}</small>}
                </div>
                <button className="btn sm ghost" onClick={() => setPicker({ day: d.key, idx: i })}>Cambiar</button>
                <button className="icon-btn" aria-label={`Sacar ${exById(exId)?.name}`} onClick={() => editDay(d.key, x => ({ ...x, ex: x.ex.filter((_, j) => j !== i) }))}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </li>
            ))}
          </ul>
          <button className="btn ghost full sm add-ex" onClick={() => setPicker({ day: d.key, idx: null })}>+ Agregar ejercicio</button>
        </section>
      ))}

      <p className="muted small">Fuente: <a href={t.source.url} target="_blank" rel="noreferrer">{t.source.label}</a>. Los nombres de ejercicios están en castellano y el RIR objetivo sigue las indicaciones del programa.</p>
      {picker && (() => {
        const cur = picker.idx !== null ? days.find(d => d.key === picker.day)?.ex[picker.idx] : undefined
        const curEx = cur ? exById(cur[0]) : undefined
        return (
          <ExercisePicker
            title={cur ? 'Cambiar ejercicio' : 'Agregar ejercicio'}
            replacing={curEx?.name}
            initialMuscle={curEx?.muscle ?? ''}
            onClose={() => setPicker(null)}
            onPick={ex => {
              editDay(picker.day, d => {
                const list = [...d.ex]
                if (picker.idx !== null) { const old = list[picker.idx]; list[picker.idx] = [ex.id, old[1], old[2], old[3], old[4], old[5], old[6]] }
                else list.push([ex.id, 3, 8, 12, 90, 1])
                return { ...d, ex: list }
              })
              setPicker(null)
            }}
          />
        )
      })()}
      <div className="sticky-cta">
        <button className="btn primary full" onClick={use}>Usar este programa</button>
      </div>
    </div>
  )
}
