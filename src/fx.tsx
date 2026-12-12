import { useEffect, useRef, useState } from 'react'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Lluvia de papelitos desde un punto (x, y en px de la ventana).
 * Usa la paleta de la app: rojo, tinta y papel. Se limpia sola.
 */
export function confetti(x: number, y: number, { count = 36, spread = 1, power = 1 }: { count?: number; spread?: number; power?: number } = {}) {
  if (reduced()) return
  const css = getComputedStyle(document.documentElement)
  const colors = [css.getPropertyValue('--accent').trim() || '#e2311d', css.getPropertyValue('--text').trim() || '#141414', '#f2b134', css.getPropertyValue('--accent').trim() || '#e2311d']
  const layer = document.createElement('div')
  layer.className = 'confetti-layer'
  document.body.appendChild(layer)
  let left = count
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i')
    const w = 5 + Math.random() * 6
    const strip = Math.random() < 0.35
    p.style.cssText = `left:${x}px;top:${y}px;width:${strip ? 3 : w}px;height:${strip ? w * 2.2 : w * 0.6}px;background:${colors[i % colors.length]};${Math.random() < 0.25 ? 'border-radius:50%;' : ''}`
    layer.appendChild(p)
    const ang = (-90 + (Math.random() - 0.5) * 140 * spread) * (Math.PI / 180)
    const v = (180 + Math.random() * 260) * power
    const dx = Math.cos(ang) * v
    const dy = Math.sin(ang) * v
    const fall = 260 + Math.random() * 320
    const rot = (Math.random() - 0.5) * 1080
    const dur = 1100 + Math.random() * 900
    p.animate([
      { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + fall}px)) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: dur, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'forwards' }).onfinish = () => {
      p.remove()
      if (--left === 0) layer.remove()
    }
  }
}

/** Confeti desde el centro de un elemento */
export function confettiFrom(el: Element | null, opts?: Parameters<typeof confetti>[2]) {
  if (!el) return
  const r = el.getBoundingClientRect()
  confetti(r.left + r.width / 2, r.top + r.height / 2, opts)
}

/** Número que cuenta desde 0 hasta el valor */
export function CountUp({ value, duration = 1100, delay = 0, format = (n: number) => Math.round(n).toLocaleString('es-AR') }: { value: number; duration?: number; delay?: number; format?: (n: number) => string }) {
  const [n, setN] = useState(reduced() ? value : 0)
  const raf = useRef(0)
  useEffect(() => {
    if (reduced()) { setN(value); return }
    let start = 0
    const t0 = setTimeout(() => {
      const step = (t: number) => {
        if (!start) start = t
        const k = Math.min(1, (t - start) / duration)
        setN(value * (1 - Math.pow(1 - k, 3)))
        if (k < 1) raf.current = requestAnimationFrame(step)
      }
      raf.current = requestAnimationFrame(step)
    }, delay)
    return () => { clearTimeout(t0); cancelAnimationFrame(raf.current) }
  }, [value, duration, delay])
  return <>{format(n)}</>
}
