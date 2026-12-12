import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { BodyEntry, Exercise, Routine, Workout } from './types'
import { EXERCISES } from './data/exercises'

interface State {
  routines: Routine[]
  workouts: Workout[]
  customExercises: Exercise[]
  active: Workout | null
  theme?: 'light' | 'dark'
  body?: BodyEntry[]
}

const KEY = 'al-fallo:v1'
const empty: State = { routines: [], workouts: [], customExercises: [], active: null }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

interface Store extends State {
  set: (fn: (s: State) => State) => void
  allExercises: Exercise[]
  exById: (id: string) => Exercise | undefined
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])
  const allExercises = [...EXERCISES, ...state.customExercises]
  const map = new Map(allExercises.map(e => [e.id, e]))
  return (
    <Ctx.Provider value={{ ...state, set: setState, allExercises, exById: id => map.get(id) }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}

/** Última vez que se registró un ejercicio (para mostrar como referencia). */
export function lastPerformance(workouts: Workout[], exerciseId: string) {
  for (let i = workouts.length - 1; i >= 0; i--) {
    const ex = workouts[i].exercises.find(e => e.exerciseId === exerciseId && e.sets.some(s => s.done))
    if (ex) return { workout: workouts[i], exercise: ex }
  }
  return null
}
