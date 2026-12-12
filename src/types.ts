export type Muscle =
  | 'Pecho' | 'Espalda' | 'Hombros' | 'Bíceps' | 'Tríceps'
  | 'Cuádriceps' | 'Isquios' | 'Glúteos' | 'Gemelos' | 'Core' | 'Antebrazos'

export interface Exercise {
  id: string
  name: string
  muscle: Muscle
  equipment: string
  custom?: boolean
}

export interface RoutineExercise {
  uid: string
  exerciseId: string
  sets: number
  repsMin: number
  repsMax: number
  restSec: number
  targetRir: number // 0 = al fallo
  note?: string // indicación del programa (AMRAP, pirámide, etc.)
  /** Superserie: ejercicios seguidos con el mismo grupo se hacen sin descanso entre ellos */
  group?: string
}

export interface RoutineDay {
  uid: string
  name: string
  short?: string
  exercises: RoutineExercise[]
}

export interface Routine {
  id: string
  name: string
  description?: string
  days: RoutineDay[]
  createdAt: number
  templateId?: string
  /** Lunes..Domingo → índice de día de la rutina o null (descanso). Solo guía visual. */
  /** Programas que alternan entrenos (A/B): el calendario marca qué días se entrena, la rotación decide cuál */
  rotating?: boolean
  schedule?: (number | null)[]
}

/** RIR registrado: 0 = fallo, 1, 2, 3 = 3+, null = sin marcar */
export type Rir = 0 | 1 | 2 | 3 | null

export interface LoggedSet {
  weight: string
  reps: string
  rir: Rir
  done: boolean
  /** warm = calentamiento (no cuenta en estadísticas), drop = serie descendente */
  kind?: 'warm' | 'drop'
}

export interface LoggedExercise {
  uid: string
  exerciseId: string
  restSec: number
  repsMin: number
  repsMax: number
  targetRir: number
  hint?: string
  sets: LoggedSet[]
  note: string
  group?: string
}

export interface Workout {
  id: string
  routineId: string | null
  routineName: string
  dayName: string
  dayUid?: string
  startedAt: number
  finishedAt: number | null
  exercises: LoggedExercise[]
  note: string
}

export interface BodyEntry {
  id: string
  date: number
  weight?: number
  waist?: number
  chest?: number
  arm?: number
  thigh?: number
  fat?: number
}
