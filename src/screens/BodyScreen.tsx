import { useState } from 'react'
import type { Nav } from '../App'
import { useStore } from '../store'
import type { BodyEntry } from '../types'
import { fmtDate, uid } from '../util'
import { ask } from '../dialog'

type Field = Exclude<keyof BodyEntry, 'id' | 'date'>
export const BODY_FIELDS: { k: Field; label: string; unit: string }[] = [
  { k: 'weight', label: 'Peso', unit: 'kg' },
  { k: 'waist', label: 'Cintura', unit: 'cm' },
  { k: 'chest', label: 'Pecho', unit: 'cm' },
  { k: 'arm', label: 'Brazo', unit: 'cm' },
  { k: 'thigh', label: 'Muslo', unit: 'cm' },
  { k: 'fat', label: 'Grasa', unit: '%' },
]
const fmt = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 })

/** Gráfico de línea simple de una medida en el tiempo */
function BodyChart({ entries, k, unit }: { entries: BodyEntry[]; k: Field; unit: string }) {
  const pts = entries.filter(e => e[k] !== undefined).map(e => ({ d: e.date, v: e[k] as number }))
  if (pts.length < 2) return <p className="muted body-empty">Anotá al menos dos veces para ver la curva.</p>
  const W = 320, H = 130, P = 10
  const vs = pts.map(p => p.v), min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1
  const t0 = pts[0].d, t1 = pts.at(-1)!.d, ts = t1 - t0 || 1
  const xy = pts.map(p => [P + ((p.d - t0) / ts) * (W - 2 * P), H - P - ((p.v - min) / span) * (H - 2 * P - 14)] as const)
  const line = xy.map(([x, y]) => `${x},${y}`).join(' ')
  return (
    <div className="body-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Evolución: de ${fmt(pts[0].v)} a ${fmt(pts.at(-1)!.v)} ${unit}`}>
        <polyline points={`${P},${H} ${line} ${W - P},${H}`} className="area" />
        <polyline points={line} className="ln" pathLength={1} />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 4.5 : 3} className={i === xy.length - 1 ? 'last' : ''} style={{ ['--i' as string]: i }} />)}
      </svg>
      <div className="row between muted body-axis"><small>{fmtDate(t0)}</small><small>{fmtDate(t1)}</small></div>
    </div>
  )
}

export default function BodyScreen({ nav }: { nav: Nav }) {
  const { body = [], set } = useStore()
  const sorted = [...body].sort((a, b) => a.date - b.date)
  const latest = (k: Field) => [...sorted].reverse().find(e => e[k] !== undefined)?.[k]
  const [form, setForm] = useState<Record<Field, string>>(() => Object.fromEntries(BODY_FIELDS.map(f => [f.k, latest(f.k) !== undefined ? String(latest(f.k)) : ''])) as Record<Field, string>)
  const [metric, setMetric] = useState<Field>('weight')
  const [saved, setSaved] = useState(false)
  const unit = BODY_FIELDS.find(f => f.k === metric)!.unit

  const save = () => {
    const e: BodyEntry = { id: uid(), date: Date.now() }
    let any = false
    for (const f of BODY_FIELDS) {
      const v = parseFloat(form[f.k].replace(',', '.'))
      if (!isNaN(v) && v > 0) { e[f.k] = v; any = true }
    }
    if (!any) return
    // Una anotación por día: si ya anotaste hoy, se reemplaza
    const day = new Date().setHours(0, 0, 0, 0)
    set(s => ({ ...s, body: [...(s.body ?? []).filter(x => x.date < day), e] }))
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
  }

  const series = sorted.filter(e => e[metric] !== undefined)
  const first = series[0]?.[metric], last = series.at(-1)?.[metric]
  const diff = first !== undefined && last !== undefined && series.length > 1 ? last - first : null

  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={() => nav({ name: 'progress' })}>‹</button>
        <h1>Cuerpo</h1>
      </header>

      <section className="card">
        <h2>Anotar hoy</h2>
        <small className="muted">Completá solo lo que midas. Mejor siempre a la misma hora, en ayunas.</small>
        <div className="body-form">
          {BODY_FIELDS.map(f => (
            <label key={f.k}>
              <span>{f.label}</span>
              <div><input inputMode="decimal" value={form[f.k]} placeholder="–" onChange={e => setForm(x => ({ ...x, [f.k]: e.target.value }))} /><small>{f.unit}</small></div>
            </label>
          ))}
        </div>
        <button className={'btn primary full' + (saved ? ' saved' : '')} onClick={save}>{saved ? 'Anotado ✓' : 'Guardar medidas'}</button>
      </section>

      <section className="card">
        <div className="chips">
          {BODY_FIELDS.map(f => <button key={f.k} className={metric === f.k ? 'chip on' : 'chip'} onClick={() => setMetric(f.k)}>{f.label}</button>)}
        </div>
        {last !== undefined && (
          <div className="body-now">
            <strong>{fmt(last)}<em>{unit}</em></strong>
            {diff !== null && <span className={'pill ' + (diff === 0 ? 'soft' : '')}>{diff > 0 ? '+' : ''}{fmt(diff)} {unit} desde {fmtDate(series[0].date)}</span>}
          </div>
        )}
        <BodyChart key={metric} entries={sorted} k={metric} unit={unit} />
      </section>

      {sorted.length > 0 && (
        <section className="card">
          <h2>Historial</h2>
          {[...sorted].reverse().map(e => (
            <div key={e.id} className="body-row">
              <div className="grow">
                <strong>{fmtDate(e.date)}</strong>
                <small className="muted">{BODY_FIELDS.filter(f => e[f.k] !== undefined).map(f => `${f.label} ${fmt(e[f.k]!)} ${f.unit}`).join(' · ')}</small>
              </div>
              <button className="icon-btn" aria-label="Borrar anotación" onClick={async () => { if (await ask('¿Borrar esta anotación?', 'Borrar')) set(s => ({ ...s, body: (s.body ?? []).filter(x => x.id !== e.id) })) }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
