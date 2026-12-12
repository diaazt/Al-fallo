export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const fmtRest = (s: number) => {
  const m = Math.floor(s / 60), r = s % 60
  return m ? (r ? `${m}:${String(r).padStart(2, '0')}` : `${m} min`) : `${r} s`
}

export const fmtClock = (s: number) => {
  const m = Math.floor(Math.max(0, s) / 60), r = Math.max(0, s) % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export const rirLabel = (r: number | null) => (r === null ? '' : r === 0 ? 'Fallo' : r >= 3 ? 'RIR 3+' : `RIR ${r}`)

export const fmtDate = (t: number) =>
  new Date(t).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })

export const fmtDuration = (ms: number) => {
  const min = Math.round(ms / 60000)
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`
}

/** Número de cada serie: C = calentamiento, D = drop; las efectivas se numeran 1, 2, 3… */
export function setNumbers(sets: { kind?: 'warm' | 'drop' }[]) {
  let n = 0
  return sets.map(s => (s.kind === 'warm' ? 'C' : s.kind === 'drop' ? 'D' : String(++n)))
}

/** Une el ejercicio i con el siguiente en una superserie, o los separa si ya estaban unidos */
export function toggleGroup<T extends { group?: string }>(list: T[], i: number): T[] {
  const ex = [...list]
  const a = ex[i], b = ex[i + 1]
  if (!a || !b) return list
  if (a.group && a.group === b.group) {
    const g = a.group, ng = uid()
    for (let j = i + 1; j < ex.length && ex[j].group === g; j++) ex[j] = { ...ex[j], group: ng }
    for (const gid of [g, ng]) if (ex.filter(e => e.group === gid).length < 2) ex.forEach((e, j) => { if (e.group === gid) ex[j] = { ...e, group: undefined } })
  } else {
    const g = a.group ?? b.group ?? uid()
    const old = b.group
    ex[i] = { ...a, group: g }
    ex.forEach((e, j) => { if (j > i && (j === i + 1 || (old && e.group === old))) ex[j] = { ...e, group: g } })
  }
  return ex
}
