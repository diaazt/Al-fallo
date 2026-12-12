import type { Exercise, Routine, RoutineDay, Workout } from './types'
import { uid } from './util'
import { lastPerformance } from './store'
import { suggestWeight } from './progress'

export function startWorkout(routine: Routine, day: RoutineDay, history: Workout[], exById: (id: string) => Exercise | undefined): Workout {
  return {
    id: uid(),
    routineId: routine.id,
    routineName: routine.name,
    dayName: day.name,
    dayUid: day.uid,
    startedAt: Date.now(),
    finishedAt: null,
    note: '',
    exercises: day.exercises.map(re => {
      const last0 = lastPerformance(history, re.exerciseId)?.exercise
      const last = last0 && { ...last0, sets: last0.sets.filter(s => s.kind !== 'warm') }
      const sug = suggestWeight(last, re.repsMax, exById(re.exerciseId))
      return {
        uid: uid(),
        exerciseId: re.exerciseId,
        restSec: re.restSec,
        repsMin: re.repsMin,
        repsMax: re.repsMax,
        targetRir: re.targetRir,
        hint: re.note,
        group: re.group,
        note: '',
        sets: Array.from({ length: re.sets }, (_, i) => ({
          weight: sug?.weight ?? last?.sets[i]?.weight ?? last?.sets.at(-1)?.weight ?? '',
          reps: '',
          rir: null,
          done: false,
        })),
      }
    }),
  }
}

/** Siguiente día de la rotación según el último entreno de esa rutina. */
export function nextDayIndex(routine: Routine, history: Workout[]) {
  // Si el calendario dice que hoy se entrena algo y todavía no entrenaste hoy, toca eso.
  const today = routine.schedule?.[weekdayIdx()]
  const dayStart = new Date().setHours(0, 0, 0, 0)
  const trainedToday = history.some(w => w.routineId === routine.id && w.startedAt >= dayStart)
  if (!routine.rotating && today !== undefined && today !== null && !trainedToday && routine.days[today]) return today
  const last = [...history].reverse().find(w => w.routineId === routine.id)
  if (!last) return 0
  let i = routine.days.findIndex(d => d.uid === last.dayUid)
  if (i < 0) i = routine.days.findIndex(d => d.name === last.dayName)
  return i < 0 ? 0 : (i + 1) % routine.days.length
}

/** Lunes = 0 … Domingo = 6 */
export const weekdayIdx = (t = Date.now()) => (new Date(t).getDay() + 6) % 7

export function startOfWeek(t = Date.now()) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - weekdayIdx(t))
  return d.getTime()
}
