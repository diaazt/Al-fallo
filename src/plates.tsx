import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]
const BARS = [20, 15, 10]

/** Discos por lado para llegar al peso (greedy con discos estándar) */
export function platesFor(total: number, bar: number) {
  let side = Math.max(0, (total - bar) / 2)
  const out: number[] = []
  for (const p of PLATES) {
    while (side >= p - 1e-9) { out.push(p); side = Math.round((side - p) * 1000) / 1000 }
  }
  return { plates: out, rest: side * 2 }
}

const fmt = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 2 })

export function PlateCalc({ initial, onClose }: { initial: number; onClose: () => void }) {
  const [kg, setKg] = useState(initial > 0 ? initial : 60)
  const [bar, setBar] = useState(20)
  const [closing, setClosing] = useState(false)
  const close = () => { if (closing) return; setClosing(true); setTimeout(onClose, 260) }
  useEffect(() => { document.body.classList.add('no-scroll'); return () => document.body.classList.remove('no-scroll') }, [])
  const { plates, rest } = platesFor(kg, bar)
  const sig = plates.join('-')

  return createPortal(
    <div className={'sheet-bg' + (closing ? ' closing' : '')} onClick={close}>
      <div className={'sheet plate-sheet' + (closing ? ' closing' : '')} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Calculadora de discos">
        <div className="sheet-top">
          <div className="sheet-grab" />
          <div className="sheet-head">
            <div><h2>Discos</h2><small className="muted">Qué poner de cada lado</small></div>
            <button className="btn ghost sm" onClick={close}>Cerrar</button>
          </div>
        </div>

        <div className="plate-kg">
          <button onClick={() => setKg(k => Math.max(bar, k - 2.5))} aria-label="Menos 2,5 kg">−</button>
          <label>
            <input inputMode="decimal" value={fmt(kg)} aria-label="Peso total"
              onChange={e => { const v = parseFloat(e.target.value.replace(',', '.')); if (!isNaN(v)) setKg(v); else if (!e.target.value) setKg(0) }} />
            <span>kg</span>
          </label>
          <button onClick={() => setKg(k => k + 2.5)} aria-label="Más 2,5 kg">+</button>
        </div>

        <div className="plate-viz" key={sig + bar} aria-hidden="true">
          <div className="pv-side left">
            {[...plates].reverse().map((p, i) => <i key={i} className={'pl p' + String(p).replace('.', '_')} style={{ ['--i' as string]: plates.length - 1 - i }} />)}
          </div>
          <div className="pv-bar"><span>{bar} kg</span></div>
          <div className="pv-side right">
            {plates.map((p, i) => <i key={i} className={'pl p' + String(p).replace('.', '_')} style={{ ['--i' as string]: i }} />)}
          </div>
        </div>

        <div className="plate-list">
          {plates.length === 0 ? <p className="muted">Solo la barra.</p> : (
            Object.entries(plates.reduce<Record<string, number>>((m, p) => ({ ...m, [p]: (m[p] ?? 0) + 1 }), {}))
              .sort((a, b) => +b[0] - +a[0])
              .map(([p, n], i) => (
                <div key={p} className="pl-row" style={{ ['--i' as string]: i }}>
                  <b>{n} ×</b> <span>{fmt(+p)} kg</span>
                </div>
              ))
          )}
          <small className="muted">por lado{rest > 0.01 ? ` · sobran ${fmt(rest)} kg que no se pueden armar` : ''}</small>
        </div>

        <div className="chips">
          <small className="muted" style={{ alignSelf: 'center', marginRight: 4 }}>Barra</small>
          {BARS.map(b => <button key={b} className={bar === b ? 'chip sm on' : 'chip sm'} onClick={() => setBar(b)}>{b} kg</button>)}
        </div>
      </div>
    </div>,
    document.body,
  )
}
