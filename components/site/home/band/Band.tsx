'use client'

import { type CSSProperties, useEffect, useRef } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './band.css'

const TEXTO = 'Eleven years of building it right'
const BX = { '--bx': '1440px' } as CSSProperties
const BX2 = { '--bx2': '-2122px' } as CSSProperties

export function Band() {
  const secao = useRef<HTMLElement>(null)
  const r1 = useRef<HTMLParagraphElement>(null)
  const r2 = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const b = secao.current
    const a = r1.current
    const c = r2.current
    if (!b || !a || !c || prefereMenosMovimento()) return
    let tick = false
    const atualizar = () => {
      const r = b.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)))
      const w = Math.min(window.innerWidth, 1920)
      a.style.setProperty('--bx', `${w - p * (w + a.offsetWidth)}px`)
      c.style.setProperty('--bx2', `${-c.offsetWidth + p * (w + c.offsetWidth)}px`)
    }
    const aoRolar = () => {
      if (tick) return
      tick = true
      requestAnimationFrame(() => {
        tick = false
        atualizar()
      })
    }
    atualizar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', atualizar)
    window.addEventListener('load', atualizar)
    document.fonts?.ready.then(atualizar)
    return () => {
      window.removeEventListener('scroll', aoRolar)
      window.removeEventListener('resize', atualizar)
      window.removeEventListener('load', atualizar)
    }
  }, [])

  return (
    <section className="band ink b3 flow" aria-label="Eleven years of building it right" ref={secao}>
      <div className="pin">
        <p className="disp r1" style={BX} ref={r1}>
          {TEXTO}
        </p>
        <p className="disp r2" style={BX2} ref={r2}>
          {TEXTO}
        </p>
      </div>
    </section>
  )
}
