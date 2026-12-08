'use client'

import { useEffect, useRef, useState } from 'react'
import { LogoSvg } from './Logo'

const LARG = 152.75
const CONTAGEM = 3400
const ENTRADA = 3618

export function Abertura({ inicial }: { inicial: boolean }) {
  const [tocar, setTocar] = useState(inicial)
  const intro = useRef<HTMLDivElement>(null)
  const il = useRef<HTMLDivElement>(null)
  const barraIntro = useRef<HTMLSpanElement>(null)
  const barra = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const aoRolar = () => {
      const se = document.scrollingElement || document.documentElement
      const max = se.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, se.scrollTop / max)) : 0
      if (barra.current) barra.current.style.transform = `scaleX(${p})`
    }
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', aoRolar)
    return () => {
      window.removeEventListener('scroll', aoRolar)
      window.removeEventListener('resize', aoRolar)
    }
  }, [])

  useEffect(() => {
    if (!tocar) return
    const html = document.documentElement
    const el = intro.current
    const logo = il.current
    const alvoLogo = document.querySelector<HTMLElement>('.nav.nv:not(.navfix) .logo')
    if (
      !el ||
      !logo ||
      !alvoLogo ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setTocar(false)
      return
    }
    const digitos = [...el.querySelectorAll<HTMLElement>('.dg i')]
    html.classList.add('ih-logo', 'ih-nav')
    const timers: number[] = []
    const inicio = performance.now()
    let raf = 0
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - inicio) / CONTAGEM)
      const v = Math.round(100 * (1 - (1 - p) ** 2))
      const d = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10]
      digitos.forEach((i, n) => {
        i.style.transform = `translateY(${-d[n] * 10}%)`
      })
      if (barraIntro.current) barraIntro.current.style.transform = `scaleX(${v / 100})`
      if (p < 1) raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)

    const escala = Math.min(window.innerWidth * 0.5, 720) / LARG
    logo.style.width = `${LARG}px`
    logo.style.height = '26px'
    logo.style.color = 'rgb(31, 18, 2)'
    logo.style.transform = `translate(${(window.innerWidth - LARG * escala) / 2}px, ${(window.innerHeight - 26 * escala) / 2}px) scale(${escala})`
    timers.push(
      window.setTimeout(() => {
        logo.style.display = 'block'
        void logo.offsetWidth
        logo.classList.add('in')
      }, ENTRADA),
      window.setTimeout(() => {
        const r = alvoLogo.getBoundingClientRect()
        el.classList.add('wipe')
        logo.classList.add('ctr')
        logo.style.color = 'rgb(245, 245, 237)'
        logo.style.transform = `translate(${r.left}px, ${r.top + (r.height - 26) / 2}px) scale(${r.width ? r.width / LARG : 1})`
      }, ENTRADA + 350),
      window.setTimeout(() => {
        html.classList.remove('ih-logo')
        logo.style.display = 'none'
      }, ENTRADA + 1300),
      window.setTimeout(() => {
        html.classList.remove('ih-nav')
        setTocar(false)
      }, ENTRADA + 1500),
    )
    return () => {
      cancelAnimationFrame(raf)
      for (const t of timers) clearTimeout(t)
      html.classList.remove('ih-logo', 'ih-nav')
    }
  }, [tocar])

  return (
    <>
      {tocar && (
        <>
          <div className="intro on" id="intro" aria-hidden="true" ref={intro}>
            <span className="ic" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <span className="dg" key={n}>
                  <i style={{ transform: 'translateY(0%)' }}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                      <b key={d}>{d}</b>
                    ))}
                  </i>
                </span>
              ))}
            </span>
            <span className="ib" ref={barraIntro} style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="il" id="il" aria-hidden="true" ref={il}>
            <LogoSvg />
          </div>
        </>
      )}
      <div className="fxbar on" id="fxbar" ref={barra} />
    </>
  )
}
