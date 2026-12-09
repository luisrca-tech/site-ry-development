'use client'

import { useEffect, useRef } from 'react'
import './band.css'

export function Band() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const b = ref.current
    if (!b) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r1 = b.querySelector<HTMLElement>('.r1')
    const r2 = b.querySelector<HTMLElement>('.r2')
    if (!r1 || !r2) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = b.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      const W = Math.min(window.innerWidth, 1920)
      const t1 = r1.offsetWidth
      const t2 = r2.offsetWidth
      r1.style.setProperty('--bx', W - p * (W + t1) + 'px')
      r2.style.setProperty('--bx2', -t2 + p * (W + t2) + 'px')
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('load', onScroll)
    document.fonts?.ready.then(onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('load', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="band ink b3 flow" aria-label="Eleven years of building it right" ref={ref}>
      <div className="pin">
        <p className="disp r1" style={{ '--bx': '1440px' } as React.CSSProperties}>Eleven years of building it right</p>
        <p className="disp r2" style={{ '--bx2': '-2122px' } as React.CSSProperties}>Eleven years of building it right</p>
      </div>
    </section>
  )
}
