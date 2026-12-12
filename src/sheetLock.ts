import { useEffect } from 'react'

/**
 * Mientras hay una hoja abierta:
 * - congela la página de atrás (en iPhone overflow:hidden no alcanza, hay que fijar el body)
 * - sigue el área visible real (visualViewport) para que el teclado no empuje la hoja
 */
export function useSheetLock() {
  useEffect(() => {
    const y = window.scrollY
    const b = document.body.style
    const prev = { position: b.position, top: b.top, left: b.left, right: b.right, width: b.width }
    document.body.classList.add('no-scroll')
    b.position = 'fixed'; b.top = `-${y}px`; b.left = '0'; b.right = '0'; b.width = '100%'

    const vv = window.visualViewport
    const root = document.documentElement
    const sync = () => {
      if (!vv) return
      root.style.setProperty('--vv-h', `${vv.height}px`)
      root.style.setProperty('--vv-top', `${vv.offsetTop}px`)
      root.classList.toggle('kb-open', window.innerHeight - vv.height > 120)
    }
    sync()
    vv?.addEventListener('resize', sync)
    vv?.addEventListener('scroll', sync)
    return () => {
      vv?.removeEventListener('resize', sync)
      vv?.removeEventListener('scroll', sync)
      root.classList.remove('kb-open')
      root.style.removeProperty('--vv-h'); root.style.removeProperty('--vv-top')
      document.body.classList.remove('no-scroll')
      Object.assign(b, prev)
      window.scrollTo(0, y)
    }
  }, [])
}
