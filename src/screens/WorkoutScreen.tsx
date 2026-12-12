import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Nav } from '../App'
import { lastPerformance, useStore } from '../store'
import type { LoggedExercise, LoggedSet, Rir, Workout } from '../types'
import { ExercisePicker } from '../components'
import { ask, notify } from '../dialog'
import { e1rm, exerciseHistory, suggestWeight } from '../progress'
import { confettiFrom } from '../fx'
import { PlateCalc } from '../plates'
import { setNumbers, toggleGroup } from '../util'
import { fmtClock, fmtRest, rirLabel, uid } from '../util'

const RIRS: { v: Rir; label: string }[] = [
  { v: 0, label: 'F' }, { v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3+' },
]

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return now
}

export default function WorkoutScreen({ nav }: { nav: Nav }) {
  const { active, workouts, set, exById } = useStore()
  const now = useNow()
  const [rest, setRest] = useState<{ endAt: number; total: number; label: string } | null>(null)
  const [picker, setPicker] = useState(false)
  const [plates, setPlates] = useState<number | null>(null)
  const [buzzed, setBuzzed] = useState(false)
  const [fx, setFx] = useState<{ key: string; text: string; kind: 'done' | 'fail' | 'pr' } | null>(null)

  const restLeft = rest ? Math.ceil((rest.endAt - now) / 1000) : 0
  useEffect(() => {
    if (rest && restLeft <= 0 && !buzzed) {
      setBuzzed(true)
      navigator.vibrate?.([300, 150, 300])
    }
  }, [rest, restLeft, buzzed])

  if (!active) {
    return (
      <div className="screen">
        <p>No hay un entreno en curso.</p>
        <button className="btn primary" onClick={() => nav({ name: 'home' })}>Ir al inicio</button>
      </div>
    )
  }

  const upd = (fn: (w: Workout) => Workout) => set(s => (s.active ? { ...s, active: fn(s.active) } : s))
  const updEx = (exUid: string, fn: (e: LoggedExercise) => LoggedExercise) =>
    upd(w => ({ ...w, exercises: w.exercises.map(e => (e.uid === exUid ? fn(e) : e)) }))
  const updSet = (exUid: string, i: number, patch: Partial<LoggedSet>) =>
    updEx(exUid, e => ({ ...e, sets: e.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))

  const startRest = (sec: number, label: string) => { setBuzzed(false); setRest({ endAt: Date.now() + sec * 1000, total: sec, label }) }

  const doneSets = active.exercises.reduce((n, e) => n + e.sets.filter(s => s.done).length, 0)
  const totalSets = active.exercises.reduce((n, e) => n + e.sets.length, 0)

  const finish = async () => {
    if (!(await ask(doneSets ? '¿Terminar el entreno?' : 'No marcaste ninguna serie. ¿Terminar igual?', 'Terminar'))) return
    const w = { ...active, finishedAt: Date.now() }
    set(s => ({ ...s, active: null, workouts: [...s.workouts, w] }))
    nav({ name: 'summary', id: w.id })
  }
  const discard = async () => {
    if (await ask('¿Descartar este entreno? No se va a guardar.', 'Descartar')) {
      set(s => ({ ...s, active: null }))
      nav({ name: 'home' })
    }
  }

  /** Tocar un RIR marca la serie como hecha y arranca el descanso. Tocar el mismo otra vez la desmarca. */
  const pickRir = (le: LoggedExercise, i: number, r: Rir, label: string, prevBest: number, lastRef: LoggedSet | undefined, el: HTMLElement) => {
    const s = le.sets[i]
    if (s.done && s.rir === r) { updSet(le.uid, i, { rir: null, done: false }); return }
    const patch: Partial<LoggedSet> = { rir: r, done: true }
    const reps = s.reps || lastRef?.reps || String(s.kind === 'warm' ? '' : le.repsMax)
    const weight = s.weight || lastRef?.weight || ''
    patch.reps = reps; patch.weight = weight
    updSet(le.uid, i, patch)
    const isPr = s.kind !== 'warm' && prevBest > 0 && e1rm(parseFloat(weight) || 0, parseInt(reps) || 0) > prevBest
    const key = `${le.uid}-${i}`
    setFx({ key, kind: isPr ? 'pr' : r === 0 ? 'fail' : 'done', text: isPr ? '¡Récord!' : r === 0 ? '¡Al fallo!' : '¡Hecha!' })
    setTimeout(() => setFx(f => (f?.key === key ? null : f)), 1000)
    navigator.vibrate?.(isPr ? [30, 40, 30, 40, 90] : r === 0 ? [40, 40, 80] : 30)
    if (isPr) confettiFrom(el, { count: 44, power: 0.8 })
    // Última serie del ejercicio: pequeño festejo
    else if (!s.done && le.sets.every((x, j) => j === i || x.done)) confettiFrom(el, { count: 16, power: 0.55, spread: 0.8 })
    if (s.done) return
    // Superserie: si el siguiente ejercicio va pegado, no hay descanso; vas directo
    const idx = active.exercises.findIndex(e => e.uid === le.uid)
    const nextEx = active.exercises[idx + 1]
    if (le.group && nextEx?.group === le.group) {
      setFx({ key, kind: 'done', text: '¡Al siguiente!' })
      setTimeout(() => document.getElementById('ex-' + nextEx.uid)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
      return
    }
    // Último de una superserie: descansás y volvés al primero del grupo
    if (le.group) {
      const first = active.exercises.find(e => e.group === le.group)
      if (first && first.uid !== le.uid && first.sets.some(x => !x.done)) setTimeout(() => document.getElementById('ex-' + first.uid)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
    }
    startRest(s.kind === 'warm' ? Math.min(60, le.restSec) : le.restSec, label)
  }

  /** Series de calentamiento según el peso de trabajo (rampa clásica de 40/60/80%) */
  const addWarmups = (le: LoggedExercise, target: number, isBar: boolean) => {
    if (!target) { notify('Poné primero el peso de tu serie de trabajo y te calculo el calentamiento.'); return }
    const round = (x: number) => Math.round(x / 2.5) * 2.5
    const steps: [number, number][] = isBar ? [[0, 10], [0.4, 5], [0.6, 3], [0.8, 2]] : [[0.5, 8], [0.75, 4]]
    const seen = new Set<number>()
    const warm: LoggedSet[] = []
    for (const [pct, reps] of steps) {
      const w = pct === 0 ? 20 : Math.max(isBar ? 20 : 0, round(target * pct))
      if (w <= 0 || w >= target || seen.has(w) || (pct === 0 && target < 50)) continue
      seen.add(w)
      warm.push({ weight: String(w), reps: String(reps), rir: null, done: false, kind: 'warm' })
    }
    if (!warm.length) { notify('Con ese peso no hace falta calentar con series aparte.'); return }
    updEx(le.uid, e => ({ ...e, sets: [...warm, ...e.sets.filter(x => x.kind !== 'warm')] }))
  }
  const cycleKind = (le: LoggedExercise, i: number) => {
    const k = le.sets[i].kind
    updSet(le.uid, i, { kind: k === undefined ? 'warm' : k === 'warm' ? 'drop' : undefined })
  }
  const toggleSuperset = (ei: number) => upd(w => ({ ...w, exercises: toggleGroup(w.exercises, ei) }))

  return (
    <div className={'screen workout' + (rest ? ' resting' : '')}>
      <header className="bar sticky">
        <button className="back" onClick={() => nav({ name: 'home' })} aria-label="Minimizar">‹</button>
        <div className="grow">
          <strong>{active.dayName}</strong>
          <small className="muted">{doneSets}/{totalSets} series hechas</small>
        </div>
        <span className="clock">{fmtClock(Math.floor((now - active.startedAt) / 1000))}</span>
        <button className={'btn primary sm' + (totalSets && doneSets === totalSets ? ' ready' : '')} onClick={finish}>Terminar</button>
      </header>
      <div className="wk-prog"><i style={{ width: `${totalSets ? (doneSets / totalSets) * 100 : 0}%` }} /></div>

      {active.exercises.map((le, ei) => {
        const ex = exById(le.exerciseId)
        const last = lastPerformance(workouts, le.exerciseId)
        const lastSets = last?.exercise.sets.filter(s => s.done && s.kind !== 'warm')
        const nums = setNumbers(le.sets)
        const lastFor = (i: number) => (le.sets[i].kind === 'warm' ? undefined : lastSets?.[le.sets.slice(0, i).filter(x => x.kind !== 'warm').length])
        const inGroup = !!le.group && (active.exercises[ei - 1]?.group === le.group || active.exercises[ei + 1]?.group === le.group)
        const groupStart = inGroup && active.exercises[ei - 1]?.group !== le.group
        const groupEnd = inGroup && active.exercises[ei + 1]?.group !== le.group
        const linkedNext = !!le.group && active.exercises[ei + 1]?.group === le.group
        const isBar = ex?.equipment === 'Barra' || ex?.equipment === 'Smith'
        const firstWork = le.sets.find(x => x.kind !== 'warm')
        const sug = suggestWeight(last?.exercise, le.repsMax, ex)
        const prevBest = Math.max(0, ...exerciseHistory(workouts, le.exerciseId).map(p => p.e1rm))
        const reps = le.repsMin === le.repsMax ? `${le.repsMin}` : `${le.repsMin}–${le.repsMax}`
        return (
          <section key={le.uid} id={'ex-' + le.uid} className={'card wex' + (inGroup ? ' ss' : '') + (groupStart ? ' ss-start' : '') + (groupEnd ? ' ss-end' : '')}>
            {groupStart && <span className="ss-tag">Superserie</span>}
            <div className="row between gap">
              <h2>{ex?.name ?? le.exerciseId}</h2>
              <button className="icon-btn" aria-label="Quitar ejercicio" onClick={async () => { if (await ask('¿Quitar este ejercicio del entreno?', 'Quitar')) upd(w => ({ ...w, exercises: w.exercises.filter((_, j) => j !== ei) })) }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div className="tgt">
              <span>{le.sets.filter(x => x.kind !== 'warm').length} × {reps}</span>
              <span>{rirLabel(le.targetRir)}</span>
              <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 8v4l2.5 1.5M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M10 2h4" /></svg>{fmtRest(le.restSec)}</span>
              {(ex?.equipment === 'Barra' || ex?.equipment === 'Smith') && (
                <button className="plates-btn" onClick={() => {
                  const next = le.sets.find(x => !x.done) ?? le.sets.at(-1)
                  setPlates(parseFloat(next?.weight || '') || parseFloat(sug?.weight || '') || parseFloat(lastSets?.[0]?.weight || '') || 0)
                }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M2 12h20M6 7v10M9 5v14M15 5v14M18 7v10" /></svg>Discos
                </button>
              )}
            </div>
            {lastSets && lastSets.length > 0 && (
              <small className="last">Última vez: <b>{lastSets.map(s => `${s.weight || '–'}×${s.reps || '–'}${s.rir === 0 ? ' F' : ''}`).join(' · ')}</b></small>
            )}
            {sug && <small className="sug">{sug.reason}</small>}
            {le.hint && <small className="hint">{le.hint}</small>}

            <div className="sets">
              <div className="set-row head"><span></span><span>kg</span><span>reps</span><span>RIR · tocá = serie hecha</span></div>
              {le.sets.map((s, i) => {
                const key = `${le.uid}-${i}`
                const pr = s.done && s.kind !== 'warm' && prevBest > 0 && e1rm(parseFloat(s.weight) || 0, parseInt(s.reps) || 0) > prevBest
                return (
                  <div key={i} className={'set-row' + (s.done ? ' done' : '') + (s.kind ? ' k-' + s.kind : '') + (fx?.key === key ? (fx.kind === 'fail' ? ' just-fail' : ' just-done') : '')}>
                    <button className="n" onClick={() => cycleKind(le, i)} aria-label={`Tipo de serie ${nums[i]}: tocá para cambiar entre normal, calentamiento y drop`}>{pr ? '★' : nums[i]}</button>
                    <input inputMode="decimal" aria-label={`Kilos serie ${i + 1}`} placeholder={lastFor(i)?.weight || 'kg'} value={s.weight}
                      onChange={e => updSet(le.uid, i, { weight: e.target.value.replace(',', '.') })} />
                    <input inputMode="numeric" aria-label={`Reps serie ${i + 1}`} placeholder={lastFor(i)?.reps || (s.kind === 'warm' ? 'reps' : String(le.repsMax))} value={s.reps}
                      onChange={e => updSet(le.uid, i, { reps: e.target.value.replace(/\D/g, '') })} />
                    <div className="rir" role="group" aria-label="RIR">
                      {RIRS.map(r => (
                        <button key={r.label} className={s.done && s.rir === r.v ? 'on' + (r.v === 0 ? ' f' : '') : ''}
                          aria-label={r.v === 0 ? 'Al fallo' : `RIR ${r.label}`}
                          onClick={e => pickRir(le, i, r.v, `${ex?.name ?? ''} · ${s.kind === 'warm' ? 'calentamiento' : 'serie ' + nums[i]}`, prevBest, lastFor(i), e.currentTarget)}>{r.label}</button>
                      ))}
                    </div>
                    {fx?.key === key && <span className={'fx ' + fx.kind}>{fx.text}</span>}
                  </div>
                )
              })}
            </div>
            <div className="add-sets">
              <button onClick={() => updEx(le.uid, e => ({ ...e, sets: [...e.sets, { weight: e.sets.at(-1)?.weight ?? '', reps: '', rir: null, done: false }] }))}>+ serie</button>
              <button disabled={le.sets.length <= 1} onClick={() => updEx(le.uid, e => ({ ...e, sets: e.sets.slice(0, -1) }))}>− serie</button>
              <button onClick={() => addWarmups(le, parseFloat(firstWork?.weight || '') || parseFloat(sug?.weight || '') || parseFloat(lastSets?.[0]?.weight || '') || 0, isBar)}>
                {le.sets.some(x => x.kind === 'warm') ? '↻ calentar' : '+ calentar'}
              </button>
            </div>
            {ei < active.exercises.length - 1 && (
              <button className={'ss-link' + (linkedNext ? ' on' : '')} onClick={() => toggleSuperset(ei)}>
                {linkedNext ? 'En superserie con el siguiente · separar' : '+ Superserie con el siguiente'}
              </button>
            )}
            <textarea className="note" rows={1} placeholder="Notas: me morí en la última…" value={le.note}
              onChange={e => updEx(le.uid, x => ({ ...x, note: e.target.value }))} />
          </section>
        )
      })}

      <button className="btn ghost full" onClick={() => setPicker(true)}>+ Agregar ejercicio</button>
      <textarea className="note big" rows={3} placeholder="Notas del entreno: cómo te sentiste, si dormiste mal…" value={active.note}
        onChange={e => upd(w => ({ ...w, note: e.target.value }))} />
      <div className="row gap" style={{ marginTop: 16 }}>
        <button className={'btn primary grow' + (totalSets && doneSets === totalSets ? ' ready' : '')} onClick={finish}>Terminar entreno</button>
        <button className="btn danger" onClick={discard}>Descartar</button>
      </div>

      {rest && createPortal(
        <div className={'rest-bar' + (restLeft <= 0 ? ' over' : restLeft <= 5 ? ' ending' : '')}>
          <div className="rest-progress" style={{ width: `${Math.max(0, Math.min(100, (restLeft / rest.total) * 100))}%` }} />
          <div className="rest-content">
            <div className="rest-left">
              <svg className="rest-ring" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="18" className="track" />
                <circle cx="22" cy="22" r="18" className="arc" pathLength={100}
                  style={{ strokeDashoffset: 100 - Math.max(0, Math.min(100, (restLeft / rest.total) * 100)) }} />
              </svg>
              <div>
                <small>{restLeft > 0 ? rest.label || 'Descanso' : '¡Dale, siguiente serie!'}</small>
                <strong>{restLeft > 0 ? fmtClock(restLeft) : `+${fmtClock(-restLeft)}`}</strong>
              </div>
            </div>
            <div className="row gap">
              <button className="btn sm" onClick={() => setRest(r => r && { ...r, endAt: r.endAt - 15000 })}>−15</button>
              <button className="btn sm" onClick={() => setRest(r => r && { ...r, endAt: r.endAt + 15000, total: r.total + 15 })}>+15</button>
              <button className="btn sm" onClick={() => setRest(null)}>{restLeft > 0 ? 'Saltar' : 'OK'}</button>
            </div>
          </div>
        </div>, document.body
      )}

      {plates !== null && <PlateCalc initial={plates} onClose={() => setPlates(null)} />}

      {picker && (
        <ExercisePicker onClose={() => setPicker(false)} onPick={ex => {
          upd(w => ({ ...w, exercises: [...w.exercises, {
            uid: uid(), exerciseId: ex.id, restSec: 90, repsMin: 8, repsMax: 12, targetRir: 1, note: '',
            sets: Array.from({ length: 3 }, () => ({ weight: '', reps: '', rir: null, done: false })),
          }] }))
          setPicker(false)
        }} />
      )}
    </div>
  )
}
