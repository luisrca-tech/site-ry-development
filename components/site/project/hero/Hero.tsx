'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './hero.css'

const DADOS = [
  ['homes', '7 condominiums'],
  ['layouts', '3–4 bedrooms'],
  ['completed', '2022'],
  ['status', 'Sold out'],
]

export function Hero() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const secao = useRef<HTMLElement>(null)
  const [go, setGo] = useState(false)
  const [hgo, setHgo] = useState(false)
  const [moved, setMoved] = useState(false)

  useEffect(() => {
    const el = secao.current
    if (!el) return
    const atualiza = () => {
      el.style.visibility = window.scrollY > el.offsetHeight + 40 ? 'hidden' : ''
    }
    atualiza()
    window.addEventListener('scroll', atualiza, { passive: true })
    window.addEventListener('resize', atualiza)
    return () => {
      window.removeEventListener('scroll', atualiza)
      window.removeEventListener('resize', atualiza)
    }
  }, [])

  useEffect(() => {
    if (prefereMenosMovimento()) {
      setGo(true)
      setHgo(true)
      setMoved(true)
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    timers.push(setTimeout(() => setGo(true), 0))
    timers.push(setTimeout(() => setHgo(true), 120))
    timers.push(
      setTimeout(() => {
        const t = titulo.current
        if (!t) return
        const els = Array.from(t.querySelectorAll<HTMLElement>('.hw.mv'))
        const antes = els.map((e) => e.getBoundingClientRect().left)
        flushSync(() => setMoved(true))
        for (const [i, e] of els.entries()) {
          e.style.transition = 'none'
          e.style.transform = `translateX(${antes[i] - e.getBoundingClientRect().left}px)`
        }
        void t.offsetWidth
        for (const e of els) {
          e.style.transition = 'transform 1.5s cubic-bezier(.7,0,.2,1)'
          e.style.transform = 'none'
        }
      }, 1400),
    )
    return () => {
      for (const t of timers) clearTimeout(t)
    }
  }, [])

  return (
    <section className={`hero pjh${go ? ' go' : ''}`} ref={secao}>
      <div className="pjt">
        <h1
          className={`disp hero-t${hgo ? ' hgo' : ''}${moved ? ' moved' : ''}`}
          aria-label="The Baxter, 47 Hancock Avenue"
          ref={titulo}
        >
          <span className="hl l1">
            <span className="hw a0">
              <span style={{ '--i': 0 } as CSSProperties}>The Baxter</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={{ '--i': 1 } as CSSProperties}>47 Hancock Avenue</span>
            </span>
          </span>
          <span className="hl l3">
            <span className="hw b mv loc">
              <span style={{ '--i': 2 } as CSSProperties}>The Heights,</span>
            </span>
            <span className="hw b mv loc">
              <span style={{ '--i': 3 } as CSSProperties}>Jersey City</span>
            </span>
          </span>
        </h1>
      </div>
      <div className="pjm">
        <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
          <svg className="sl" aria-hidden="true">
            <use href="#slash" />
          </svg>
          Project in numbers
        </div>
        <div className="pjd">
          {DADOS.map(([k, v]) => (
            <div className="pjr" key={k}>
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <noscript>
        <style>{'.hero-t .hw>span{transform:none}.hero.pjh .pjm{opacity:1;transform:none}'}</style>
      </noscript>
    </section>
  )
}
