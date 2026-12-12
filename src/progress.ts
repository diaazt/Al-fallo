import type { Exercise, LoggedExercise, Workout } from './types'

/** 1RM estimado (Epley). Con 1 rep es el peso mismo. */
export const e1rm = (w: number, r: number) => (r <= 1 ? w : w * (1 + r / 30))
const num = (s: string) => parseFloat(s) || 0

export interface Point { date: number; workoutId: string; e1rm: number; best: { w: number; r: number }; volume: number; sets: number }

export function exerciseHistory(workouts: Workout[], exerciseId: string): Point[] {
  const out: Point[] = []
  for (const w of workouts) {
    const sets = w.exercises.filter(e => e.exerciseId === exerciseId).flatMap(e => e.sets.filter(s => s.done && s.kind !== 'warm' && num(s.reps) > 0))
    if (!sets.length) continue
    let best = { w: 0, r: 0 }, top = 0, volume = 0
    for (const s of sets) {
      const W = num(s.weight), R = num(s.reps)
      volume += W * R
      const v = e1rm(W, R)
      if (v > top || (v === top && W > best.w)) { top = v; best = { w: W, r: R } }
    }
    out.push({ date: w.startedAt, workoutId: w.id, e1rm: Math.round(top * 10) / 10, best, volume: Math.round(volume), sets: sets.length })
  }
  return out
}

/** Ejercicios de un entreno que superaron su mejor 1RM estimado previo. */
export function prsIn(workouts: Workout[], workoutId: string): Set<string> {
  const idx = workouts.findIndex(w => w.id === workoutId)
  const prs = new Set<string>()
  if (idx < 0) return prs
  const before = workouts.slice(0, idx)
  for (const ex of workouts[idx].exercises) {
    const now = exerciseHistory([workouts[idx]], ex.exerciseId)[0]
    if (!now || now.e1rm <= 0) continue
    const prev = exerciseHistory(before, ex.exerciseId)
    if (prev.length && now.e1rm > Math.max(...prev.map(p => p.e1rm))) prs.add(ex.exerciseId)
  }
  return prs
}

const LOWER = new Set(['Cuádriceps', 'Isquios', 'Glúteos'])

/**
 * Doble progresión: si la última vez hiciste el tope de reps en todas las series,
 * sugerimos subir peso (+2,5 kg tren superior, +5 kg tren inferior; 2 kg en mancuernas).
 */
export function suggestWeight(last: LoggedExercise | undefined, repsMax: number, ex?: Exercise): { weight: string; reason: string } | null {
  if (!last) return null
  const work = last.sets.filter(s => s.kind !== 'warm')
  const done = work.filter(s => s.done && num(s.weight) > 0)
  if (!done.length) return null
  const top = Math.max(...done.map(s => num(s.weight)))
  const topSets = done.filter(s => num(s.weight) === top)
  const allHit = topSets.every(s => num(s.reps) >= repsMax) && done.length >= Math.min(work.length, 2)
  if (!allHit) return null
  const inc = ex?.equipment === 'Mancuernas' ? 2 : ex && LOWER.has(ex.muscle) && ex.equipment !== 'Máquina' ? 5 : 2.5
  const next = Math.round((top + inc) * 4) / 4
  return { weight: String(next), reason: `La última vez hiciste ${repsMax} reps con ${top} kg en todas las series → probá ${next} kg` }
}
