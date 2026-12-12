import { useState } from 'react'
import type { Nav } from '../App'
import { useStore } from '../store'
import type { Routine, RoutineDay, RoutineExercise } from '../types'
import { ExercisePicker, Stepper } from '../components'
import { fmtRest, rirLabel, toggleGroup, uid } from '../util'
import { ask } from '../dialog'
import { templateById } from '../data/templates'
import { WeekStrip, shortName } from '../week'

const swapIdx = (sc: (number | null)[] | undefined, a: number, b: number) => sc?.map(x => (x === a ? b : x === b ? a : x))

export default function RoutineEditor({ id, nav }: { id: string; nav: Nav }) {
  const { routines, set, exById } = useStore()
  // Una rutina nueva es un borrador: solo se guarda cuando tocás "Guardar rutina"
  const isNew = id === 'new'
  const [draft, setDraft] = useState<Routine | null>(() => isNew
    ? { id: uid(), name: 'Mi rutina', days: [{ uid: uid(), name: 'Día 1', exercises: [] }], createdAt: Date.now(), schedule: [0, null, null, null, null, null, null] }
    : null)
  const routine = isNew ? draft : routines.find(r => r.id === id)
  const [picker, setPicker] = useState<string | null>(null) // day uid
  const [replace, setReplace] = useState<{ day: string; ex: string } | null>(null)
  const [openDay, setOpenDay] = useState<string | null>(routine?.days[0]?.uid ?? null)
  const [expanded, setExpanded] = useState<string | null>(null)
  if (!routine) return <div className="screen"><p>Rutina no encontrada.</p><button className="btn" onClick={() => nav({ name: 'routines' })}>Volver</button></div>

  const update = (fn: (r: Routine) => Routine) => isNew
    ? setDraft(r => (r ? fn(r) : r))
    : set(s => ({ ...s, routines: s.routines.map(r => (r.id === id ? fn(r) : r)) }))
  const touched = isNew && (routine.days.some(d => d.exercises.length > 0) || routine.days.length > 1 || routine.name !== 'Mi rutina')
  const save = () => {
    const r = { ...routine, createdAt: Date.now() }
    set(s => ({ ...s, routines: [r, ...s.routines] }))
    nav({ name: 'routines' })
  }
  const back = async () => {
    if (touched && !(await ask('¿Salir sin guardar? Esta rutina no se va a guardar.', 'Salir'))) return
    nav({ name: 'routines' })
  }
  const updateDay = (dayUid: string, fn: (d: RoutineDay) => RoutineDay) => update(r => ({ ...r, days: r.days.map(d => (d.uid === dayUid ? fn(d) : d)) }))
  const updateEx = (dayUid: string, exUid: string, patch: Partial<RoutineExercise>) =>
    updateDay(dayUid, d => ({ ...d, exercises: d.exercises.map(e => (e.uid === exUid ? { ...e, ...patch } : e)) }))
  const move = <T,>(arr: T[], i: number, dir: number) => {
    const j = i + dir
    if (j < 0 || j >= arr.length) return arr
    const a = [...arr];[a[i], a[j]] = [a[j], a[i]]
    return a
  }

  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={back}>‹</button>
        <input className="title-input" value={routine.name} onChange={e => update(r => ({ ...r, name: e.target.value }))} />
        {isNew && <button className="btn primary sm" onClick={save}>Guardar</button>}
      </header>

      <section className="card">
        <div className="row between">
          <h2>Calendario semanal</h2>
          {templateById(routine.templateId) && <button className="btn ghost sm" onClick={() => nav({ name: 'template', id: routine.templateId! })}>Ver guía</button>}
        </div>
        <small className="muted">Arrastrá un día sobre otro para moverlo. Tocalo para cambiar qué entrenás o dejarlo de descanso.</small>
        <WeekStrip showToday={false}
          labels={(routine.schedule ?? Array(7).fill(null)).map((v: number | null) => (v === null ? null : routine.days[v]?.short ?? shortName(routine.days[v]?.name ?? '')))}
          onSwap={(x, y) => update(r => { const sc = [...(r.schedule ?? Array(7).fill(null))]; [sc[x], sc[y]] = [sc[y], sc[x]]; return { ...r, schedule: sc } })}
          onTap={i => update(r => {
            const sc = [...(r.schedule ?? Array(7).fill(null))]
            const cur = sc[i]
            sc[i] = cur === null ? 0 : cur + 1 >= r.days.length ? null : cur + 1
            return { ...r, schedule: sc }
          })} />
      </section>

      {routine.days.map((day, di) => (
        <section key={day.uid} className="card">
          <div className="row between" onClick={() => setOpenDay(openDay === day.uid ? null : day.uid)}>
            <input className="day-input" value={day.name} onClick={e => e.stopPropagation()}
              onChange={e => updateDay(day.uid, d => ({ ...d, name: e.target.value }))} />
            <span className="muted">{day.exercises.length} ej. {openDay === day.uid ? '▴' : '▾'}</span>
          </div>

          {openDay === day.uid && (
            <>
              {day.exercises.map((re, i) => {
                const ex = exById(re.exerciseId)
                const isOpen = expanded === re.uid
                return (
                  <div key={re.uid} className={'rex' + (re.group && (day.exercises[i - 1]?.group === re.group || day.exercises[i + 1]?.group === re.group) ? ' rex-ss' : '')}>
                    <button className="rex-head" onClick={() => setExpanded(isOpen ? null : re.uid)}>
                      <div>
                        <strong>{ex?.name ?? re.exerciseId}</strong>
                        <small className="muted">
                          {re.sets} × {re.repsMin === re.repsMax ? re.repsMin : `${re.repsMin}-${re.repsMax}`} · desc. {fmtRest(re.restSec)} · {rirLabel(re.targetRir)}
                        </small>
                        {re.note && <small className="hint">{re.note}</small>}
                      </div>
                      <span className="chev">{isOpen ? '▴' : '✎'}</span>
                    </button>
                    {isOpen && (
                      <div className="rex-body">
                        <label>Series<Stepper value={re.sets} min={1} max={10} onChange={v => updateEx(day.uid, re.uid, { sets: v })} /></label>
                        <label>Reps mín.<Stepper value={re.repsMin} min={1} max={100} onChange={v => updateEx(day.uid, re.uid, { repsMin: v, repsMax: Math.max(v, re.repsMax) })} /></label>
                        <label>Reps máx.<Stepper value={re.repsMax} min={1} max={100} onChange={v => updateEx(day.uid, re.uid, { repsMax: v, repsMin: Math.min(v, re.repsMin) })} /></label>
                        <label>Descanso<Stepper value={re.restSec} min={15} max={600} step={15} format={fmtRest} onChange={v => updateEx(day.uid, re.uid, { restSec: v })} /></label>
                        <label>Objetivo<Stepper value={re.targetRir} min={0} max={3} format={v => rirLabel(v)} onChange={v => updateEx(day.uid, re.uid, { targetRir: v })} /></label>
                        <input className="input sm" placeholder="Indicación (ej: última serie AMRAP)" value={re.note ?? ''} onChange={e => updateEx(day.uid, re.uid, { note: e.target.value })} />
                        <div className="row gap">
                          <button className="btn sm" onClick={() => updateDay(day.uid, d => ({ ...d, exercises: move(d.exercises, i, -1) }))}>↑</button>
                          <button className="btn sm" onClick={() => updateDay(day.uid, d => ({ ...d, exercises: move(d.exercises, i, 1) }))}>↓</button>
                          <button className="btn sm grow" onClick={() => setReplace({ day: day.uid, ex: re.uid })}>Cambiar</button>
                          <button className="btn sm danger grow" onClick={() => updateDay(day.uid, d => ({ ...d, exercises: d.exercises.filter(e => e.uid !== re.uid) }))}>Quitar</button>
                        </div>
                        {i < day.exercises.length - 1 && (
                          <button className={'ss-link' + (re.group && day.exercises[i + 1].group === re.group ? ' on' : '')} onClick={() => updateDay(day.uid, d => ({ ...d, exercises: toggleGroup(d.exercises, i) }))}>
                            {re.group && day.exercises[i + 1].group === re.group ? 'En superserie con el siguiente · separar' : '+ Superserie con el siguiente'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
              <div className="row gap">
                <button className="btn primary grow" onClick={() => setPicker(day.uid)}>+ Ejercicio</button>
                <button className="btn sm" disabled={di === 0} onClick={() => update(r => ({ ...r, days: move(r.days, di, -1), schedule: swapIdx(r.schedule, di, di - 1) }))}>↑</button>
                <button className="btn sm" disabled={di === routine.days.length - 1} onClick={() => update(r => ({ ...r, days: move(r.days, di, 1), schedule: swapIdx(r.schedule, di, di + 1) }))}>↓</button>
                <button className="btn sm danger" onClick={async () => { if (await ask(`¿Borrar "${day.name}"?`, 'Borrar')) update(r => ({ ...r, days: r.days.filter(d => d.uid !== day.uid), schedule: r.schedule?.map(x => (x === null || x === di ? null : x > di ? x - 1 : x)) })) }}>Borrar día</button>
              </div>
            </>
          )}
        </section>
      ))}

      <button className="btn ghost full" onClick={() => {
        const d = { uid: uid(), name: `Día ${routine.days.length + 1}`, exercises: [] }
        update(r => ({ ...r, days: [...r.days, d] }))
        setOpenDay(d.uid)
      }}>+ Agregar día</button>

      {isNew ? (
        <div className="row gap" style={{ marginTop: 24 }}>
          <button className="btn primary grow" onClick={save}>Guardar rutina</button>
          <button className="btn" onClick={back}>Cancelar</button>
        </div>
      ) : <div className="row gap" style={{ marginTop: 24 }}>
        <button className="btn primary grow" onClick={() => nav({ name: 'home' })}>Listo</button>
        <button className="btn danger" onClick={async () => {
          if (await ask(`¿Borrar la rutina "${routine.name}"? Tu historial se mantiene.`, 'Borrar')) {
            set(s => ({ ...s, routines: s.routines.filter(r => r.id !== id) }))
            nav({ name: 'routines' })
          }
        }}>Borrar rutina</button>
      </div>}

      {replace && (() => {
        const re = routine.days.find(d => d.uid === replace.day)?.exercises.find(e => e.uid === replace.ex)
        const cur = re ? exById(re.exerciseId) : undefined
        return (
          <ExercisePicker title="Cambiar ejercicio" replacing={cur?.name} initialMuscle={cur?.muscle ?? ''}
            onClose={() => setReplace(null)}
            onPick={ex => { updateEx(replace.day, replace.ex, { exerciseId: ex.id }); setReplace(null) }} />
        )
      })()}
      {picker && (
        <ExercisePicker
          onClose={() => setPicker(null)}
          onPick={ex => {
            updateDay(picker, d => ({ ...d, exercises: [...d.exercises, { uid: uid(), exerciseId: ex.id, sets: 3, repsMin: 8, repsMax: 12, restSec: 90, targetRir: 1 }] }))
            setPicker(null)
          }}
        />
      )}
    </div>
  )
}
