import type { Routine, RoutineDay } from '../types'
import { uid } from '../util'

/** [ejercicio, series, repsMín, repsMáx, descanso(s), RIR objetivo, nota] */
export type Ex = [id: string, sets: number, repsMin: number, repsMax: number, restSec: number, rir: number, note?: string]
export interface TemplateDay { key: string; short: string; name: string; focus: string; ex: Ex[] }

export interface RoutineTemplate {
  id: string
  name: string
  author: string
  source: { label: string; url: string }
  daysPerWeek: number
  frequency: string
  level: 'Principiante' | 'Intermedio' | 'Avanzado'
  goal: string
  duration: string
  summary: string
  /** Lunes..Domingo: key del día o null = descanso */
  week: (string | null)[]
  /** Orden en que se rotan los días (si fallás un día, seguís con el siguiente) */
  rotation: string[]
  howTo: string[]
  progression: string[]
  days: TemplateDay[]
}

export const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export const TEMPLATES: RoutineTemplate[] = [
  {
    id: 'stronglifts', name: 'StrongLifts 5×5', author: 'Mehdi Hadim',
    source: { label: 'stronglifts.com', url: 'https://stronglifts.com/stronglifts-5x5/workout-program/' },
    daysPerWeek: 3, frequency: 'Piernas 3× · resto 1–2× por semana', level: 'Principiante', goal: 'Fuerza', duration: '45–60 min',
    summary: 'Dos entrenamientos (A y B) con 5 ejercicios básicos con barra. Se alternan 3 veces por semana: una semana A-B-A, la siguiente B-A-B.',
    week: ['A', null, 'B', null, 'A', null, null],
    rotation: ['A', 'B'],
    howTo: [
      '3 días por semana con un día de descanso entre medio (ej. lunes, miércoles y viernes).',
      'Alternás A y B: semana 1 = A-B-A, semana 2 = B-A-B. La app te marca cuál toca.',
      'Orden: sentadilla primero, después el empuje (banca o militar) y por último el tirón (remo o peso muerto).',
      'Entrada en calor: 2 series de 5 con la barra vacía y subís hasta el peso de trabajo.',
      'Si solo podés 2 días por semana también sirve (~80% del progreso, según el autor).',
    ],
    progression: [
      'Si completás las 5×5, la próxima sesión subís peso: +2,5 kg en sentadilla y peso muerto, +1–2,5 kg en banca, militar y remo.',
      'Si no completás todas las reps, repetís el mismo peso. Cada ejercicio progresa por separado.',
      'Descanso: ~3 min entre series de trabajo, hasta 5 min si la serie anterior fue muy dura.',
    ],
    days: [
      { key: 'A', short: 'A', name: 'Entrenamiento A', focus: 'Sentadilla · Banca · Remo', ex: [
        ['sentadilla', 5, 5, 5, 180, 1], ['press-banca', 5, 5, 5, 180, 1], ['remo-barra', 5, 5, 5, 180, 1],
      ] },
      { key: 'B', short: 'B', name: 'Entrenamiento B', focus: 'Sentadilla · Militar · Peso muerto', ex: [
        ['sentadilla', 5, 5, 5, 180, 1], ['press-militar', 5, 5, 5, 180, 1],
        ['peso-muerto', 1, 5, 5, 180, 1, 'Una sola serie pesada de 5 después de entrar en calor'],
      ] },
    ],
  },
  {
    id: 'full-body-sl', name: 'Full Body 3 días', author: 'StrengthLog',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/strengthlogs-full-body-hypertrophy/' },
    daysPerWeek: 3, frequency: 'Cada músculo 3× por semana', level: 'Principiante', goal: 'Hipertrofia y fuerza', duration: '60–75 min',
    summary: 'Todo el cuerpo en cada sesión, con tres entrenamientos distintos: uno pesado, uno moderado y uno de bombeo.',
    week: ['1', null, '2', null, '3', null, null],
    rotation: ['1', '2', '3'],
    howTo: [
      '3 días por semana en días alternos (ej. lunes, miércoles y viernes), rotando Entrenamiento 1, 2 y 3.',
      'El 1 es pesado (series descendentes de 8 a 4 reps), el 2 moderado (10 reps) y el 3 de bombeo (12–15 reps).',
      'Si solo podés 2 días: hacé siempre el 1 y alterná el 2 y el 3.',
      'El primer mes respetá las series como están; después podés sumar una serie por ejercicio si recuperás bien.',
    ],
    progression: [
      'Entrenamiento 1: el peso más alto que puedas con buena técnica, quedando a 1 rep del fallo.',
      'Si llegás al tope del rango de reps dos sesiones seguidas, subí el peso.',
      'El fallo es opcional y solo en ejercicios de aislamiento, nunca en los básicos pesados.',
      'Descanso: 2–3 min en los básicos, 1–2 min en aislamiento.',
    ],
    days: [
      { key: '1', short: 'FB 1', name: 'Entrenamiento 1 (pesado)', focus: 'Básicos pesados', ex: [
        ['sentadilla', 4, 4, 8, 180, 1, 'Pirámide 8, 6, 4, 4 · subí peso en las series 2 y 4'],
        ['press-banca', 3, 4, 8, 150, 1, 'Pirámide 8, 6, 4 · subí peso cada serie'],
        ['remo-barra', 3, 4, 8, 150, 1, 'Pirámide 8, 6, 4 · subí peso cada serie'],
        ['press-militar', 3, 4, 8, 150, 1, 'Pirámide 8, 6, 4 · subí peso cada serie'],
        ['peso-muerto-rumano', 2, 6, 8, 150, 1, '8 y 6 reps · subí peso en la serie 2'],
        ['press-cerrado', 2, 8, 8, 120, 1], ['curl-barra', 2, 6, 8, 90, 1, '8 y 6 reps'],
        ['elevacion-piernas', 3, 8, 15, 60, 0, 'Máximas reps'],
      ] },
      { key: '2', short: 'FB 2', name: 'Entrenamiento 2 (moderado)', focus: 'Básicos + aislamiento', ex: [
        ['peso-muerto', 3, 6, 8, 180, 2, '8, 6, 6 reps · subí peso en la serie 2'],
        ['press-inclinado', 3, 10, 10, 120, 1], ['jalon-pecho', 3, 10, 10, 120, 1], ['prensa', 3, 10, 10, 120, 1],
        ['curl-femoral-acostado', 2, 10, 10, 90, 1], ['press-hombro-mancuernas', 3, 10, 10, 90, 1],
        ['press-frances', 2, 10, 10, 90, 1], ['curl-martillo', 2, 10, 10, 90, 1], ['crunch-polea', 2, 10, 10, 60, 1],
      ] },
      { key: '3', short: 'FB 3', name: 'Entrenamiento 3 (bombeo)', focus: 'Más reps, control', ex: [
        ['estocadas-barra', 3, 12, 12, 90, 1, '12 por pierna'], ['extension-cuadriceps', 2, 15, 15, 60, 1],
        ['cruce-poleas', 3, 12, 12, 60, 1], ['remo-mancuerna', 3, 12, 12, 60, 1],
        ['curl-femoral-acostado', 3, 12, 15, 60, 1, '15, 12, 12 · subí peso en la serie 2'],
        ['elevaciones-laterales', 3, 12, 12, 60, 0], ['extension-polea', 3, 12, 12, 60, 0],
        ['curl-predicador', 3, 12, 12, 60, 0], ['rueda-abdominal', 2, 5, 15, 60, 1, 'Máximas reps'],
        ['plancha', 1, 30, 120, 60, 0, 'Máximo tiempo (anotá segundos en reps)'],
      ] },
    ],
  },
  {
    id: 'upper-lower', name: 'Upper / Lower 4 días', author: 'StrengthLog',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/strengthlogs-upper-lower-program-4-days-week/' },
    daysPerWeek: 4, frequency: 'Cada músculo 2× por semana', level: 'Intermedio', goal: 'Fuerza e hipertrofia', duration: '50–70 min',
    summary: 'Tren superior y tren inferior alternados, 4 días por semana. Un básico pesado a 5×5 por sesión y accesorios a 10 reps.',
    week: ['U1', 'L1', null, 'U2', 'L2', null, null],
    rotation: ['U1', 'L1', 'U2', 'L2'],
    howTo: [
      '4 días por semana: Superior 1, Inferior 1, descanso, Superior 2, Inferior 2 y fin de semana libre.',
      'Cada sesión arranca con un básico a 5×5 (banca, sentadilla, militar o peso muerto).',
      'Los accesorios marcados como opcionales (curl, tríceps, abdominales) se pueden saltear si andás corto de tiempo.',
      'Dominadas si podés hacer al menos 4×5; si no, jalón al pecho.',
    ],
    progression: [
      '5×5: cuando completás las 5 series de 5 con buena técnica, sumás 2,5 kg la próxima vez.',
      'Accesorios a 3–4×10: cuando todas las series llegan a 10, subís peso.',
      'Descanso: al principio ~1 min alcanza; con los meses vas a necesitar 2 min o más en los básicos.',
    ],
    days: [
      { key: 'U1', short: 'Sup 1', name: 'Superior 1', focus: 'Banca pesada', ex: [
        ['press-banca', 5, 5, 5, 180, 1], ['dominadas', 4, 10, 10, 120, 1, 'O jalón al pecho si no llegás a 4×5'],
        ['press-inclinado-mancuernas', 3, 10, 10, 120, 1], ['remo-barra', 4, 10, 10, 120, 1],
        ['extension-polea', 3, 10, 10, 60, 1, 'Opcional'], ['curl-barra', 3, 10, 10, 60, 1, 'Opcional'],
      ] },
      { key: 'L1', short: 'Inf 1', name: 'Inferior 1', focus: 'Sentadilla pesada', ex: [
        ['sentadilla', 5, 5, 5, 180, 1], ['peso-muerto-rumano', 4, 10, 10, 120, 1],
        ['extension-cuadriceps', 3, 10, 10, 90, 1, 'Opcional (o búlgara)'], ['elevacion-piernas', 3, 10, 10, 60, 1, 'Opcional'],
      ] },
      { key: 'U2', short: 'Sup 2', name: 'Superior 2', focus: 'Militar pesado', ex: [
        ['press-militar', 5, 5, 5, 180, 1], ['dominadas', 4, 10, 10, 120, 1, 'O jalón al pecho'],
        ['press-cerrado', 3, 10, 10, 120, 1, 'O fondos'], ['remo-mancuerna', 3, 10, 10, 90, 1],
        ['extension-polea', 3, 10, 10, 60, 1, 'Opcional'], ['curl-barra', 3, 10, 10, 60, 1, 'Opcional'],
      ] },
      { key: 'L2', short: 'Inf 2', name: 'Inferior 2', focus: 'Peso muerto pesado', ex: [
        ['peso-muerto', 5, 5, 5, 180, 2], ['sentadilla-frontal', 5, 5, 5, 180, 1],
        ['curl-femoral-acostado', 3, 10, 10, 90, 1, 'Opcional'], ['rueda-abdominal', 3, 10, 10, 60, 1, 'Opcional'],
      ] },
    ],
  },
  {
    id: 'phul', name: 'PHUL', author: 'Brandon Campbell',
    source: { label: 'muscleandstrength.com', url: 'https://www.muscleandstrength.com/workouts/phul-workout' },
    daysPerWeek: 4, frequency: 'Cada músculo 2× por semana', level: 'Intermedio', goal: 'Fuerza + hipertrofia', duration: '60–75 min',
    summary: 'Power Hypertrophy Upper Lower: 2 días de fuerza (3–5 reps) y 2 de hipertrofia (8–12 reps), dividiendo superior e inferior.',
    week: ['UP', 'LP', null, 'UH', 'LH', null, null],
    rotation: ['UP', 'LP', 'UH', 'LH'],
    howTo: [
      '4 días: Superior fuerza, Inferior fuerza, descanso, Superior hipertrofia, Inferior hipertrofia, 2 días de descanso.',
      'Los días de fuerza te dejan usar más peso en los de hipertrofia.',
      'Las series vienen como rango (3–4 o 2–3): arrancá con el número bajo y subí cuando te adaptes.',
    ],
    progression: [
      'Sobrecarga progresiva: dejá ~1 rep en reserva en cada serie e intentá superar peso o reps cada semana.',
      'En los días de fuerza podés hacer pirámide dentro del rango (ej. 5, 4, 3 reps subiendo peso).',
      'Descanso indicado por el programa: 90 s entre series. Si en los básicos pesados necesitás más, subilo.',
    ],
    days: [
      { key: 'UP', short: 'Sup F', name: 'Superior fuerza', focus: 'Pesado 3–5 reps', ex: [
        ['press-banca', 3, 3, 5, 90, 1, '3–4 series'], ['press-inclinado-mancuernas', 3, 6, 10, 90, 1, '3–4 series'],
        ['remo-barra', 3, 3, 5, 90, 1, '3–4 series'], ['jalon-pecho', 3, 6, 10, 90, 1, '3–4 series'],
        ['press-militar', 2, 5, 8, 90, 1, '2–3 series'], ['curl-barra', 2, 6, 10, 90, 1, '2–3 series'], ['press-frances', 2, 6, 10, 90, 1, '2–3 series'],
      ] },
      { key: 'LP', short: 'Inf F', name: 'Inferior fuerza', focus: 'Pesado 3–5 reps', ex: [
        ['sentadilla', 3, 3, 5, 90, 1, '3–4 series'], ['peso-muerto', 3, 3, 5, 90, 1, '3–4 series'],
        ['prensa', 3, 10, 15, 90, 1, '3–5 series'], ['curl-femoral-acostado', 3, 6, 10, 90, 1, '3–4 series'], ['gemelos-pie', 4, 6, 10, 90, 1],
      ] },
      { key: 'UH', short: 'Sup H', name: 'Superior hipertrofia', focus: '8–12 reps', ex: [
        ['press-inclinado', 3, 8, 12, 90, 1, '3–4 series'], ['aperturas-mancuernas', 3, 8, 12, 90, 1],
        ['remo-polea-baja', 3, 8, 12, 90, 1], ['remo-mancuerna', 3, 8, 12, 90, 1], ['elevaciones-laterales', 3, 8, 12, 90, 1],
        ['curl-inclinado', 3, 8, 12, 90, 1], ['extension-polea', 3, 8, 12, 90, 1],
      ] },
      { key: 'LH', short: 'Inf H', name: 'Inferior hipertrofia', focus: '8–15 reps', ex: [
        ['sentadilla-frontal', 3, 8, 12, 90, 1], ['estocadas-barra', 3, 8, 12, 90, 1, 'Por pierna'],
        ['extension-cuadriceps', 3, 10, 15, 90, 1], ['curl-femoral-sentado', 3, 10, 15, 90, 1],
        ['gemelos-sentado', 3, 8, 12, 90, 1], ['gemelos-prensa', 3, 8, 12, 90, 1],
      ] },
    ],
  },
  {
    id: 'pplul', name: 'PPL + Upper/Lower (5 días)', author: 'StrengthLog',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/pplul-split/' },
    daysPerWeek: 5, frequency: 'Cada músculo 2× por semana', level: 'Intermedio', goal: 'Hipertrofia + fuerza', duration: '60–80 min',
    summary: 'Push, Pull y Legs enfocados en hipertrofia, y después Upper y Lower enfocados en fuerza. 5 días y fin de semana libre.',
    week: ['PU', 'PL', 'LE', 'UP', 'LO', null, null],
    rotation: ['PU', 'PL', 'LE', 'UP', 'LO'],
    howTo: [
      'Lunes Push, martes Pull, miércoles Legs (hipertrofia), jueves Upper y viernes Lower (fuerza). Sábado y domingo descanso.',
      'Alternativa: descansá el jueves y hacé Upper el viernes y Lower el sábado.',
      'Es para intermedios/avanzados. Si recién empezás, mejor un programa de 3 días.',
      'Podés cambiar cualquier ejercicio por otro del mismo patrón de movimiento.',
    ],
    progression: [
      'Doble progresión: cuando hacés todas las reps objetivo en todas las series, subís el mínimo de peso.',
      'Aislamiento: subí cuando llegás a las reps con 0–2 RIR. Básicos: con 1–2 RIR, +1–2,5 kg arriba o +2,5–5 kg en piernas.',
      'Descanso: 2–5 min en días de fuerza, ~1,5–2 min en hipertrofia.',
    ],
    days: [
      { key: 'PU', short: 'Push', name: 'Push', focus: 'Hipertrofia · pecho, hombros, tríceps', ex: [
        ['press-inclinado-mancuernas', 3, 8, 8, 120, 1], ['press-maquina-pecho', 3, 10, 10, 120, 1],
        ['elevaciones-laterales-polea', 3, 12, 12, 90, 1], ['cruce-poleas', 3, 12, 12, 90, 1], ['extension-sobre-cabeza', 3, 12, 12, 90, 1],
      ] },
      { key: 'PL', short: 'Pull', name: 'Pull', focus: 'Hipertrofia · espalda, bíceps, posterior', ex: [
        ['jalon-pecho', 3, 8, 8, 120, 1], ['remo-mancuerna', 3, 10, 10, 120, 1], ['jalon-brazos-rectos', 3, 12, 12, 90, 1],
        ['curl-mancuernas', 3, 12, 12, 90, 1], ['reverse-pec-deck', 3, 15, 15, 90, 1],
      ] },
      { key: 'LE', short: 'Legs', name: 'Legs', focus: 'Hipertrofia · cuádriceps, isquios, glúteos', ex: [
        ['prensa', 3, 8, 8, 120, 1], ['bulgara', 3, 10, 10, 120, 1], ['extension-cuadriceps', 3, 12, 12, 90, 1],
        ['curl-femoral-sentado', 3, 12, 12, 90, 1], ['peso-muerto-rumano', 3, 10, 10, 120, 2],
      ] },
      { key: 'UP', short: 'Upper', name: 'Upper', focus: 'Fuerza · básicos de tren superior', ex: [
        ['press-banca', 3, 6, 6, 180, 2], ['dominadas', 3, 6, 6, 180, 2, 'Con lastre si hacés más de 6; si no llegás, jalón pesado'],
        ['press-militar', 3, 8, 8, 150, 2], ['remo-barra', 3, 8, 8, 150, 2], ['press-frances', 2, 8, 8, 90, 1], ['curl-barra', 2, 8, 8, 90, 1],
      ] },
      { key: 'LO', short: 'Lower', name: 'Lower', focus: 'Fuerza · básicos de tren inferior', ex: [
        ['sentadilla', 3, 6, 6, 180, 2], ['peso-muerto', 3, 5, 5, 180, 2], ['curl-femoral-acostado', 4, 8, 8, 90, 1], ['estocadas-barra', 3, 12, 12, 90, 1],
      ] },
    ],
  },
  {
    id: 'phat', name: 'PHAT', author: 'Layne Norton',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/phat-workout-routine/' },
    daysPerWeek: 5, frequency: 'Cada músculo 2× por semana', level: 'Avanzado', goal: 'Fuerza + hipertrofia', duration: '75–90 min',
    summary: 'Power Hypertrophy Adaptive Training: 2 días de fuerza (superior e inferior) y 3 de hipertrofia por grupos musculares.',
    week: ['UP', 'LP', null, 'BS', 'LH', 'CA', null],
    rotation: ['UP', 'LP', 'BS', 'LH', 'CA'],
    howTo: [
      'Día 1 superior fuerza, día 2 inferior fuerza, descanso, día 4 espalda y hombros, día 5 piernas, día 6 pecho y brazos, día 7 descanso.',
      'Los días de descanso los podés mover según tu semana.',
      'En hipertrofia, el primer ejercicio (remo, sentadilla o press) va al ~85% del peso del día de fuerza, con repeticiones rápidas.',
      'Las primeras 2–4 semanas no vayas al fallo.',
    ],
    progression: [
      'Fuerza: cuando llegás al tope del rango en todas las series con 1–2 RIR, sumás 1–2,5 kg (superior) o 2,5–5 kg (inferior).',
      'Hipertrofia: subí cuando llegás al tope del rango con 0–2 RIR. Las últimas 1–2 series de máquinas o aislamiento pueden ir al fallo.',
      'Si te estancás, cambiá la variante del básico; si sigue igual, descarga (60–70% del peso, una serie menos) cada 6–12 semanas.',
      'Descanso: 3–5 min en días de fuerza, hasta 3 min en hipertrofia.',
    ],
    days: [
      { key: 'UP', short: 'Sup F', name: 'Superior fuerza', focus: 'Pesado', ex: [
        ['remo-barra', 3, 3, 5, 240, 2], ['dominadas', 2, 6, 10, 180, 2], ['jalon-pecho', 2, 6, 10, 180, 2],
        ['press-banca-mancuernas', 3, 3, 5, 240, 2], ['fondos-pecho', 2, 6, 10, 180, 2], ['press-hombro-mancuernas', 3, 6, 10, 180, 2],
        ['curl-barra-z', 3, 6, 10, 120, 1], ['press-frances', 3, 6, 10, 120, 1],
      ] },
      { key: 'LP', short: 'Inf F', name: 'Inferior fuerza', focus: 'Pesado', ex: [
        ['sentadilla', 3, 3, 5, 240, 2], ['sentadilla-hack', 2, 6, 10, 180, 2], ['extension-cuadriceps', 2, 6, 10, 120, 1],
        ['peso-muerto-piernas-rigidas', 3, 5, 8, 180, 2], ['curl-femoral-acostado', 2, 6, 10, 120, 1],
        ['gemelos-pie', 3, 6, 10, 120, 1], ['gemelos-sentado', 2, 6, 10, 120, 1],
      ] },
      { key: 'BS', short: 'Esp+Hom', name: 'Espalda y hombros', focus: 'Hipertrofia', ex: [
        ['remo-barra', 4, 8, 10, 120, 2, 'Al ~85% del peso del día de fuerza, reps rápidas'], ['jalon-pecho', 3, 8, 12, 120, 1],
        ['remo-polea-baja', 3, 8, 12, 120, 1], ['remo-mancuerna', 2, 12, 15, 90, 1], ['jalon-agarre-cerrado', 2, 15, 20, 90, 0],
        ['press-hombro-mancuernas', 3, 8, 12, 120, 1], ['remo-menton', 2, 12, 15, 90, 1], ['elevaciones-laterales', 3, 12, 20, 90, 0],
      ] },
      { key: 'LH', short: 'Piernas', name: 'Piernas', focus: 'Hipertrofia', ex: [
        ['sentadilla', 4, 8, 10, 180, 2, 'Al ~85% del peso del día de fuerza, reps rápidas'], ['sentadilla-hack', 3, 8, 12, 120, 1],
        ['prensa', 2, 12, 15, 120, 1], ['extension-cuadriceps', 3, 15, 20, 90, 0], ['peso-muerto-rumano', 3, 8, 12, 120, 1],
        ['curl-femoral-acostado', 2, 12, 15, 90, 0], ['curl-femoral-sentado', 2, 15, 20, 90, 0],
        ['gemelos-pie', 4, 10, 15, 90, 0], ['gemelos-sentado', 3, 15, 20, 90, 0],
      ] },
      { key: 'CA', short: 'Pec+Bra', name: 'Pecho y brazos', focus: 'Hipertrofia', ex: [
        ['press-banca-mancuernas', 4, 8, 10, 120, 2, 'Al ~85% del peso del día de fuerza, reps rápidas'], ['press-inclinado-mancuernas', 3, 8, 12, 120, 1],
        ['press-maquina-pecho', 3, 12, 15, 90, 1], ['aperturas-polea-inclinado', 2, 15, 20, 90, 0],
        ['curl-predicador', 3, 8, 12, 90, 1], ['curl-concentrado', 2, 12, 15, 60, 0], ['curl-arana', 2, 15, 20, 60, 0],
        ['extension-triceps-barra-pie', 3, 8, 12, 90, 1], ['extension-soga', 2, 12, 15, 60, 0], ['patada-triceps', 2, 15, 20, 60, 0],
      ] },
    ],
  },
  {
    id: 'ppl-6', name: 'Push Pull Legs 6 días', author: 'Metallicadpa (r/Fitness)',
    source: { label: 'liftosaur.com', url: 'https://www.liftosaur.com/programs/metallicadpappl' },
    daysPerWeek: 6, frequency: 'Cada músculo 2× por semana', level: 'Principiante', goal: 'Hipertrofia + fuerza', duration: '60–75 min',
    summary: 'El PPL más popular de internet: Pull, Push, Legs dos veces por semana. Un básico pesado con serie AMRAP y accesorios a 8–12.',
    week: ['PL1', 'PU1', 'LE', 'PL2', 'PU2', 'LE', null],
    rotation: ['PL1', 'PU1', 'LE', 'PL2', 'PU2', 'LE'],
    howTo: [
      '6 días: Pull, Push, Legs, Pull, Push, Legs y un día de descanso. Da igual dónde pongas el descanso.',
      'Cada grupo muscular se entrena 2 veces por semana. Si solo tenés 3 días, hacé cada día una vez (pero perdés la mitad de frecuencia).',
      'El primer ejercicio de cada día es el pesado: la última serie es AMRAP (todas las reps que puedas con buena técnica).',
      'Arrancá con menos peso del que creés que podés.',
    ],
    progression: [
      'Básicos: si completás todas las series, sumás ~2,5 kg por sesión (5 kg en peso muerto).',
      'Accesorios: doble progresión. Arrancás en 8 reps (15 en face pull y laterales), sumás reps cada sesión y cuando llegás a 12 (20) en todas, subís peso y volvés a 8.',
      'Si fallás las reps 3 sesiones seguidas en un ejercicio, bajá ese peso un 10%.',
    ],
    days: [
      { key: 'PL1', short: 'Pull', name: 'Pull (peso muerto)', focus: 'Espalda, bíceps', ex: [
        ['peso-muerto', 1, 5, 5, 180, 1, '1×5+ · AMRAP: todas las reps que puedas'],
        ['jalon-pecho', 3, 8, 12, 90, 1], ['remo-polea-baja', 3, 8, 12, 90, 1], ['face-pull', 5, 15, 20, 60, 1],
        ['curl-martillo', 4, 8, 12, 60, 1], ['curl-mancuernas', 4, 8, 12, 60, 1],
      ] },
      { key: 'PU1', short: 'Push', name: 'Push (banca)', focus: 'Pecho, hombros, tríceps', ex: [
        ['press-banca', 5, 5, 5, 180, 1, '4×5 + 1×5+ · la última serie es AMRAP'],
        ['press-militar', 3, 8, 12, 120, 1], ['press-inclinado-mancuernas', 3, 8, 12, 90, 1],
        ['extension-polea', 3, 8, 12, 60, 1], ['extension-sobre-cabeza', 3, 8, 12, 60, 1], ['elevaciones-laterales', 6, 15, 20, 60, 1],
      ] },
      { key: 'LE', short: 'Legs', name: 'Legs', focus: 'Piernas completas', ex: [
        ['sentadilla', 3, 5, 5, 180, 1, '2×5 + 1×5+ · la última serie es AMRAP'],
        ['peso-muerto-rumano', 3, 8, 12, 120, 1], ['prensa', 3, 8, 12, 120, 1], ['curl-femoral-sentado', 3, 8, 12, 60, 1], ['gemelos-pie', 5, 8, 12, 60, 1],
      ] },
      { key: 'PL2', short: 'Pull', name: 'Pull (remo)', focus: 'Espalda, bíceps', ex: [
        ['remo-barra', 5, 5, 5, 180, 1, '4×5 + 1×5+ · la última serie es AMRAP'],
        ['jalon-pecho', 3, 8, 12, 90, 1], ['remo-polea-baja', 3, 8, 12, 90, 1], ['face-pull', 5, 15, 20, 60, 1],
        ['curl-martillo', 4, 8, 12, 60, 1], ['curl-mancuernas', 4, 8, 12, 60, 1],
      ] },
      { key: 'PU2', short: 'Push', name: 'Push (militar)', focus: 'Hombros, pecho, tríceps', ex: [
        ['press-militar', 5, 5, 5, 180, 1, '4×5 + 1×5+ · la última serie es AMRAP'],
        ['press-banca', 3, 8, 12, 120, 1], ['press-inclinado-mancuernas', 3, 8, 12, 90, 1],
        ['extension-polea', 3, 8, 12, 60, 1], ['extension-sobre-cabeza', 3, 8, 12, 60, 1], ['elevaciones-laterales', 6, 15, 20, 60, 1],
      ] },
    ],
  },
  {
    id: 'arnold', name: 'Arnold Split', author: 'Arnold Schwarzenegger (adaptado por Jefit)',
    source: { label: 'jefit.com', url: 'https://www.jefit.com/blog/arnold-split' },
    daysPerWeek: 6, frequency: 'Cada músculo 2× por semana', level: 'Intermedio', goal: 'Hipertrofia', duration: '~60 min',
    summary: 'El clásico de Arnold: pecho+espalda, hombros+brazos y piernas, repetido dos veces en la semana.',
    week: ['CB', 'SA', 'LE', 'CB', 'SA', 'LE', null],
    rotation: ['CB', 'SA', 'LE'],
    howTo: [
      '6 días: pecho y espalda, hombros y brazos, piernas, y otra vez lo mismo. Domingo descanso.',
      'Alternativa: descansá el jueves y hacé la segunda pierna el domingo.',
      'Recomendado para quien entrena hace 6+ meses y puede ir 6 días.',
      'Versión 3 días: cada sesión una vez (lun-mié-vie). Versión 5 días: rotás los 3 días en orden y seguís la semana siguiente.',
    ],
    progression: [
      'Elegí un peso con el que podrías hacer 2 reps más que el objetivo (RIR 2).',
      'Cuando llegás al tope de reps en todas las series: +2,5 kg en tren superior, +5 kg en sentadilla y peso muerto.',
      'Cada 6ª semana, descarga: mismos ejercicios con la mitad de series.',
    ],
    days: [
      { key: 'CB', short: 'Pec+Esp', name: 'Pecho y espalda', focus: 'Superseries antagonistas', ex: [
        ['press-banca', 4, 8, 8, 150, 2], ['dominadas', 4, 8, 8, 120, 2], ['press-inclinado-mancuernas', 3, 10, 10, 90, 2],
        ['remo-barra', 3, 10, 10, 120, 2], ['cruce-poleas', 3, 12, 12, 60, 2], ['remo-polea-baja', 3, 12, 12, 60, 2],
      ] },
      { key: 'SA', short: 'Hom+Bra', name: 'Hombros y brazos', focus: 'Hombros, bíceps, tríceps', ex: [
        ['press-militar', 4, 8, 8, 150, 2], ['elevaciones-laterales', 3, 15, 15, 60, 2], ['face-pull', 3, 15, 15, 60, 2],
        ['curl-barra', 3, 10, 10, 90, 2], ['press-cerrado', 3, 10, 10, 90, 2], ['curl-inclinado', 3, 12, 12, 60, 2], ['extension-soga', 3, 12, 12, 60, 2],
      ] },
      { key: 'LE', short: 'Piernas', name: 'Piernas', focus: 'Piernas y abdominales', ex: [
        ['sentadilla', 4, 8, 8, 180, 2], ['peso-muerto-rumano', 3, 10, 10, 120, 2], ['prensa', 3, 12, 12, 120, 2],
        ['curl-femoral-acostado', 3, 12, 12, 60, 2], ['gemelos-pie', 4, 15, 15, 60, 2], ['elevacion-piernas', 3, 15, 15, 60, 2],
      ] },
    ],
  },
  {
    id: 'bro-split', name: 'Bro Split 5 días', author: 'Muscle & Strength',
    source: { label: 'muscleandstrength.com', url: 'https://www.muscleandstrength.com/workouts/the-ultimate-bro-split' },
    daysPerWeek: 5, frequency: 'Cada músculo 1× por semana', level: 'Intermedio', goal: 'Hipertrofia', duration: '60–75 min',
    summary: 'Un grupo muscular por día con mucho volumen: pecho, piernas, hombros, espalda y brazos.',
    week: ['CH', 'LE', 'SH', 'BA', 'AR', null, null],
    rotation: ['CH', 'LE', 'SH', 'BA', 'AR'],
    howTo: [
      'Lunes pecho, martes piernas, miércoles hombros, jueves espalda, viernes brazos. Fin de semana libre.',
      'Cada músculo se entrena directo 1 vez por semana (aunque pecho y espalda también trabajan brazos y hombros).',
      'Programa de 12 semanas, todo a 3×10.',
    ],
    progression: [
      'Cuando hacés 3×10 en todas las series con buena técnica, subí el peso.',
      'El programa no fija descanso: descansá lo necesario, ~90 s a 2 min.',
    ],
    days: [
      { key: 'CH', short: 'Pecho', name: 'Pecho', focus: 'Pecho', ex: [
        ['press-banca', 3, 10, 10, 120, 1], ['press-inclinado-mancuernas', 3, 10, 10, 120, 1], ['press-declinado-maquina', 3, 10, 10, 90, 1],
        ['pec-deck', 3, 10, 10, 90, 1], ['flexiones', 3, 10, 10, 60, 1],
      ] },
      { key: 'LE', short: 'Piernas', name: 'Piernas', focus: 'Piernas', ex: [
        ['sentadilla', 3, 10, 10, 120, 1], ['sentadilla-hack', 3, 10, 10, 120, 1], ['prensa', 3, 10, 10, 120, 1],
        ['extension-cuadriceps', 3, 10, 10, 90, 1], ['curl-femoral-acostado', 3, 10, 10, 90, 1], ['gemelos-pie', 3, 10, 10, 90, 1],
      ] },
      { key: 'SH', short: 'Hombros', name: 'Hombros', focus: 'Hombros y trapecio', ex: [
        ['press-hombro-mancuernas', 3, 10, 10, 120, 1], ['press-arnold', 3, 10, 10, 90, 1], ['elevaciones-laterales', 3, 10, 10, 90, 1],
        ['remo-menton', 3, 10, 10, 90, 1], ['reverse-pec-deck', 3, 10, 10, 90, 1], ['encogimientos', 3, 10, 10, 90, 1],
      ] },
      { key: 'BA', short: 'Espalda', name: 'Espalda', focus: 'Espalda', ex: [
        ['peso-muerto', 3, 10, 10, 120, 2], ['jalon-pecho', 3, 10, 10, 90, 1], ['remo-maquina', 3, 10, 10, 90, 1],
        ['remo-polea-baja', 3, 10, 10, 90, 1], ['jalon-brazos-rectos', 3, 10, 10, 90, 1],
      ] },
      { key: 'AR', short: 'Brazos', name: 'Brazos', focus: 'Bíceps y tríceps', ex: [
        ['curl-barra', 3, 10, 10, 90, 1], ['curl-predicador', 3, 10, 10, 90, 1], ['curl-inclinado', 3, 10, 10, 90, 1],
        ['fondos-triceps', 3, 10, 10, 90, 1], ['press-frances', 3, 10, 10, 90, 1], ['extension-soga', 3, 10, 10, 90, 1],
      ] },
    ],
  },
  {
    id: 'sl-beginner-barbell', name: 'Principiante con barra', author: 'StrengthLog',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/barbell-training-program-for-the-beginner/' },
    daysPerWeek: 3, frequency: 'Cada movimiento 1–2× por semana', level: 'Principiante', goal: 'Fuerza y técnica', duration: '40–50 min',
    summary: 'Dos entrenamientos cortos (A y B) con tres básicos cada uno. Se alternan 3 días por semana: A-B-A, después B-A-B.',
    week: ['A', null, 'B', null, 'A', null, null],
    rotation: ['A', 'B'],
    howTo: [
      '3 días por semana no consecutivos (ej. lunes, miércoles y viernes).',
      'Alternás A y B: una semana A-B-A, la siguiente B-A-B. La app te marca cuál toca.',
      'Ideal si recién empezás con barra: pocos ejercicios para aprender bien la técnica.',
    ],
    progression: [
      'Cada entreno intentá sumar una rep o un poco de peso respecto a la vez anterior.',
      'Cuando llegás al tope del rango en todas las series, subí el peso.',
      'Descanso: 2–3 min entre series.',
    ],
    days: [
      { key: 'A', short: 'A', name: 'Entrenamiento A', focus: 'Sentadilla · Banca · Remo', ex: [
        ['sentadilla', 3, 8, 10, 150, 1], ['press-banca', 3, 8, 10, 150, 1], ['remo-barra', 3, 8, 10, 120, 1],
      ] },
      { key: 'B', short: 'B', name: 'Entrenamiento B', focus: 'Peso muerto · Jalón · Militar', ex: [
        ['peso-muerto', 3, 6, 8, 180, 2], ['jalon-pecho', 3, 8, 10, 120, 1], ['press-militar', 3, 8, 10, 150, 1],
      ] },
    ],
  },
  {
    id: 'full-body-2', name: 'Full Body 2 días', author: 'StrengthLog',
    source: { label: 'strengthlog.com', url: 'https://www.strengthlog.com/strengthlogs-full-body-workout-2x-week/' },
    daysPerWeek: 2, frequency: 'Cada músculo 2× por semana', level: 'Principiante', goal: 'Fuerza e hipertrofia', duration: '50–60 min',
    summary: 'Para cuando solo tenés dos días. A: empuje y tirón horizontal + sentadilla y bisagra. B: empuje y tirón vertical + bisagra y sentadilla.',
    week: ['A', null, null, 'B', null, null, null],
    rotation: ['A', 'B'],
    howTo: [
      '2 días por semana separados (ej. lunes y jueves). Hacés A y B una vez cada uno.',
      'Cortá cada serie a 1 rep del fallo. Más adelante algunas series pueden ir al fallo si es seguro.',
      'Si estás corto de tiempo, sacá el peso muerto rumano de A y la sentadilla frontal de B.',
    ],
    progression: [
      'Empezá con un peso que puedas mover en todas las series con buena técnica.',
      'Cuando hacés 3×10, subí 2,5 kg y buscá 3×10 de nuevo.',
      'Cuando te estancás en 3×10 (al mes o dos), pasá a buscar 3×5 y sumá 2,5 kg cada vez que completes todas las series.',
      'Descanso: unos 2 min (hasta 5 antes de series muy exigentes).',
    ],
    days: [
      { key: 'A', short: 'A', name: 'Entrenamiento A', focus: 'Horizontal · sentadilla · bisagra', ex: [
        ['sentadilla', 3, 5, 10, 150, 1], ['press-banca', 3, 5, 10, 150, 1], ['peso-muerto-rumano', 3, 5, 10, 150, 1], ['remo-barra', 3, 5, 10, 120, 1],
      ] },
      { key: 'B', short: 'B', name: 'Entrenamiento B', focus: 'Vertical · bisagra · sentadilla', ex: [
        ['peso-muerto', 3, 5, 10, 180, 1], ['press-militar', 3, 5, 10, 150, 1], ['sentadilla-frontal', 3, 5, 10, 150, 1], ['jalon-pecho', 3, 5, 10, 120, 1],
      ] },
    ],
  },
  {
    id: 'starting-strength', name: 'Starting Strength', author: 'Mark Rippetoe',
    source: { label: 'liftosaur.com (fase 3)', url: 'https://www.liftosaur.com/programs/ss3' },
    daysPerWeek: 3, frequency: 'Sentadilla 3× · resto 1–2× por semana', level: 'Principiante', goal: 'Fuerza', duration: '60–75 min',
    summary: 'El clásico de fuerza lineal con barra. Cuatro entrenamientos (A1, B1, A2, B2) que rotan en 3 días por semana: siempre sentadilla, y sumás peso cada sesión.',
    week: ['A1', null, 'B1', null, 'A2', null, null],
    rotation: ['A1', 'B1', 'A2', 'B2'],
    howTo: [
      '3 días no consecutivos (ej. lunes, miércoles y viernes).',
      'Los 4 entrenamientos rotan, así que cada semana arranca con uno distinto: semana 1 A1-B1-A2, semana 2 B2-A1-B1… La app sigue la rotación sola.',
      'Esta es la fase 3 del programa (la más completa del novato), con cargada de potencia y dominadas supinas.',
    ],
    progression: [
      'Cada sesión: sentadilla y peso muerto +2,5 kg; banca, militar y cargada +1 kg (hacen falta discos chicos).',
      'Dominadas: cuando hacés 3×10 con tu peso, empezá a sumar lastre de a 1 kg.',
      'Si fallás las reps de un ejercicio dos entrenos seguidos, bajá ese ejercicio un 10% y volvé a subir.',
      'Descanso: 2–3 min en las primeras series, 3–5 min en las pesadas (hasta 7 cerca del máximo en sentadilla o peso muerto).',
    ],
    days: [
      { key: 'A1', short: 'A1', name: 'Entrenamiento A1', focus: 'Sentadilla · Banca · Peso muerto', ex: [
        ['sentadilla', 3, 5, 5, 240, 1], ['press-banca', 3, 5, 5, 180, 1], ['peso-muerto', 1, 5, 5, 240, 1, 'Una sola serie de 5 después de entrar en calor'],
      ] },
      { key: 'B1', short: 'B1', name: 'Entrenamiento B1', focus: 'Sentadilla · Militar · Dominadas', ex: [
        ['sentadilla', 3, 5, 5, 240, 1], ['press-militar', 3, 5, 5, 180, 1], ['dominadas-supinas', 3, 10, 10, 150, 1],
      ] },
      { key: 'A2', short: 'A2', name: 'Entrenamiento A2', focus: 'Sentadilla · Militar · Cargada', ex: [
        ['sentadilla', 3, 5, 5, 240, 1], ['press-militar', 3, 5, 5, 180, 1], ['cargada-potencia', 5, 3, 3, 150, 2, 'Explosivo, técnica antes que peso'],
      ] },
      { key: 'B2', short: 'B2', name: 'Entrenamiento B2', focus: 'Sentadilla · Banca · Dominadas', ex: [
        ['sentadilla', 3, 5, 5, 240, 1], ['press-banca', 3, 5, 5, 180, 1], ['dominadas-supinas', 3, 10, 10, 150, 1],
      ] },
    ],
  },
  {
    id: 'gzclp', name: 'GZCLP', author: 'Cody Lefever',
    source: { label: 'thefitness.wiki', url: 'https://thefitness.wiki/routines/gzclp/' },
    daysPerWeek: 3, frequency: 'Cada básico 2× cada 4 entrenos', level: 'Principiante', goal: 'Fuerza e hipertrofia', duration: '60–75 min',
    summary: 'Progresión lineal en tres niveles: T1 pesado (5×3), T2 de volumen (3×10) y T3 de accesorios (3×15+). Cuatro entrenamientos que rotan.',
    week: ['1', null, '2', null, '3', null, null],
    rotation: ['1', '2', '3', '4'],
    howTo: [
      'Dejá un día de descanso entre entrenos: 3 o 4 por semana. Los 4 días rotan, la app sigue el orden.',
      'T1 = el básico pesado del día. T2 = otro básico con más reps. T3 = accesorio liviano.',
      'La última serie de T1 y de T3 es "+": hacé todas las reps que puedas dejando 1–2 en reserva.',
    ],
    progression: [
      'Cada sesión que completás: +2,5 kg en banca y militar, +5 kg en sentadilla y peso muerto.',
      'T1: si fallás 5×3, pasás a 6×2; si fallás eso, a 10×1. Después volvés a 5×3 con ~85% de tu nuevo máximo de 5.',
      'T2: de 3×10 a 3×8 y después 3×6 cuando fallás. Luego reiniciás 3×10 con un poco más que la última vez.',
      'T3: cuando la última serie llega a 25 reps, subí el peso.',
      'Descanso: T1 3–5 min, T2 2–3 min, T3 1–1,5 min.',
    ],
    days: [
      { key: '1', short: 'Día 1', name: 'Día 1', focus: 'T1 Sentadilla · T2 Banca', ex: [
        ['sentadilla', 5, 3, 3, 240, 1, 'T1 · última serie al máximo de reps'], ['press-banca', 3, 10, 10, 150, 1, 'T2'], ['jalon-pecho', 3, 15, 25, 75, 1, 'T3 · última serie al máximo'],
      ] },
      { key: '2', short: 'Día 2', name: 'Día 2', focus: 'T1 Militar · T2 Peso muerto', ex: [
        ['press-militar', 5, 3, 3, 240, 1, 'T1 · última serie al máximo de reps'], ['peso-muerto', 3, 10, 10, 150, 1, 'T2'], ['remo-mancuerna', 3, 15, 25, 75, 1, 'T3 · última serie al máximo'],
      ] },
      { key: '3', short: 'Día 3', name: 'Día 3', focus: 'T1 Banca · T2 Sentadilla', ex: [
        ['press-banca', 5, 3, 3, 240, 1, 'T1 · última serie al máximo de reps'], ['sentadilla', 3, 10, 10, 150, 1, 'T2'], ['jalon-pecho', 3, 15, 25, 75, 1, 'T3 · última serie al máximo'],
      ] },
      { key: '4', short: 'Día 4', name: 'Día 4', focus: 'T1 Peso muerto · T2 Militar', ex: [
        ['peso-muerto', 5, 3, 3, 240, 1, 'T1 · última serie al máximo de reps'], ['press-militar', 3, 10, 10, 150, 1, 'T2'], ['remo-mancuerna', 3, 15, 25, 75, 1, 'T3 · última serie al máximo'],
      ] },
    ],
  },
  {
    id: 'wendler-bbb', name: '5/3/1 Boring But Big', author: 'Jim Wendler',
    source: { label: 'jimwendler.com', url: 'https://www.jimwendler.com/blogs/jimwendler-com/101077382-boring-but-big' },
    daysPerWeek: 4, frequency: 'Cada básico 1× por semana, con mucho volumen', level: 'Intermedio', goal: 'Fuerza e hipertrofia', duration: '60 min',
    summary: 'Un básico por día con las series 5/3/1 y después 5×10 livianas del mismo ejercicio. Más dorsales y abdominales. Ciclos de 4 semanas.',
    week: ['P', 'D', null, 'B', 'S', null, null],
    rotation: ['P', 'D', 'B', 'S'],
    howTo: [
      '4 días por semana: militar, peso muerto, banca y sentadilla (ej. lunes, martes, jueves y viernes).',
      'Primero calculás tu "máximo de entrenamiento" (TM): el 90% de tu 1RM. Todos los porcentajes son de ese número.',
      'Series 5/3/1: semana 1 65-75-85% ×5,5,5+ · semana 2 70-80-90% ×3,3,3+ · semana 3 75-85-95% ×5,3,1+ · semana 4 descarga.',
      'Después, el "aburrido pero grande": 5×10 del mismo ejercicio al 50–60% del TM.',
      'Accesorios: dorsales (dominadas, remos) y abdominales. Nada más.',
    ],
    progression: [
      'Al terminar cada ciclo de 4 semanas: +2,5 kg al TM de banca y militar, +5 kg al de sentadilla y peso muerto.',
      'La serie "+" es la última: hacé todas las reps que puedas con buena técnica.',
      'Descanso: 3 min en las series 5/3/1, 1,5–2 min en el 5×10.',
    ],
    days: [
      { key: 'P', short: 'Militar', name: 'Militar', focus: '5/3/1 + 5×10', ex: [
        ['press-militar', 3, 1, 5, 180, 1, 'Series 5/3/1 según la semana del ciclo · la última "+"'],
        ['press-militar', 5, 10, 10, 90, 2, 'BBB: 5×10 al 50–60% del TM'],
        ['dominadas', 5, 5, 10, 90, 2, 'Dorsales'], ['rueda-abdominal', 3, 10, 15, 60, 2],
      ] },
      { key: 'D', short: 'Muerto', name: 'Peso muerto', focus: '5/3/1 + 5×10', ex: [
        ['peso-muerto', 3, 1, 5, 240, 1, 'Series 5/3/1 según la semana del ciclo · la última "+"'],
        ['peso-muerto', 5, 10, 10, 120, 2, 'BBB: 5×10 al 50–60% del TM'],
        ['remo-mancuerna', 5, 10, 10, 75, 2, 'Dorsales'], ['elevacion-piernas-colgado', 3, 10, 15, 60, 2],
      ] },
      { key: 'B', short: 'Banca', name: 'Press de banca', focus: '5/3/1 + 5×10', ex: [
        ['press-banca', 3, 1, 5, 180, 1, 'Series 5/3/1 según la semana del ciclo · la última "+"'],
        ['press-banca', 5, 10, 10, 90, 2, 'BBB: 5×10 al 50–60% del TM'],
        ['dominadas', 5, 5, 10, 90, 2, 'Dorsales'], ['rueda-abdominal', 3, 10, 15, 60, 2],
      ] },
      { key: 'S', short: 'Sentad.', name: 'Sentadilla', focus: '5/3/1 + 5×10', ex: [
        ['sentadilla', 3, 1, 5, 240, 1, 'Series 5/3/1 según la semana del ciclo · la última "+"'],
        ['sentadilla', 5, 10, 10, 120, 2, 'BBB: 5×10 al 50–60% del TM'],
        ['remo-mancuerna', 5, 10, 10, 75, 2, 'Dorsales'], ['elevacion-piernas-colgado', 3, 10, 15, 60, 2],
      ] },
    ],
  },
]

export function routineFromTemplate(t: RoutineTemplate, customWeek?: (string | null)[]): Routine {
  const week = customWeek ?? t.week
  // Si la rotación es simplemente el orden de la semana, sigue el orden que eligió el usuario
  const weekSeq = t.week.filter((k): k is string => k !== null)
  const follows = weekSeq.join() === t.rotation.join()
  const rotation = follows ? week.filter((k): k is string => k !== null) : t.rotation
  const byKey = new Map(t.days.map(d => [d.key, d]))
  // Un día por posición de la rotación. Si un día se repite (Legs en PPL 6 días), va dos veces.
  const seen = new Map<string, number>()
  const days: RoutineDay[] = rotation.map(k => {
    const d = byKey.get(k)!
    const n = (seen.get(k) ?? 0) + 1
    seen.set(k, n)
    return {
      uid: uid(), name: n > 1 ? `${d.name} (${n})` : d.name, short: d.short,
      exercises: d.ex.map(([exerciseId, sets, repsMin, repsMax, restSec, rir, note]) => ({
        uid: uid(), exerciseId, sets, repsMin, repsMax, restSec, targetRir: rir, note,
      })),
    }
  })
  const used = new Map<string, number>()
  const schedule = week.map(k => {
    if (k === null) return null
    const positions = rotation.map((r, i) => (r === k ? i : -1)).filter(i => i >= 0)
    const c = used.get(k) ?? 0
    used.set(k, c + 1)
    return positions[c % positions.length]
  })
  return { id: uid(), name: t.name, description: t.summary, days, createdAt: Date.now(), templateId: t.id, schedule, rotating: !follows }
}

export const templateById = (id?: string) => TEMPLATES.find(t => t.id === id)
