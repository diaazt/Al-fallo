import { useEffect, useState } from 'react'

type Req = { msg: string; ok: string; alertOnly?: boolean; resolve: (v: boolean) => void }
let push: ((r: Req) => void) | null = null

/** Reemplazo de confirm()/alert() que funciona en cualquier navegador y se ve como la app. */
export const ask = (msg: string, ok = 'Sí') => new Promise<boolean>(resolve => push ? push({ msg, ok, resolve }) : resolve(window.confirm(msg)))
export const notify = (msg: string) => new Promise<boolean>(resolve => push ? push({ msg, ok: 'OK', alertOnly: true, resolve }) : resolve(true))

export function DialogHost() {
  const [req, setReq] = useState<Req | null>(null)
  useEffect(() => { push = setReq; return () => { push = null } }, [])
  if (!req) return null
  const close = (v: boolean) => { req.resolve(v); setReq(null) }
  return (
    <div className="sheet-bg center-dlg" onClick={() => close(false)}>
      <div className="dialog" role="dialog" onClick={e => e.stopPropagation()}>
        <p>{req.msg}</p>
        <div className="row gap">
          {!req.alertOnly && <button className="btn grow" onClick={() => close(false)}>Cancelar</button>}
          <button className="btn primary grow" onClick={() => close(true)} autoFocus>{req.ok}</button>
        </div>
      </div>
    </div>
  )
}
