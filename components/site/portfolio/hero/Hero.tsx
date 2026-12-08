'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './hero.css'

export function Hero() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [go, setGo] = useState(false)
  const [hgo, setHgo] = useState(false)
  const [moved, setMoved] = useState(false)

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
    <section className={`hero hx${go ? ' go' : ''}`}>
      <div className="ph" style={{ '--hy': '0px' } as CSSProperties}>
        {/* biome-ignore lint/performance/noImgElement: reference markup */}
        <img src="/assets/img/fullimg-new.jpg" alt="" />
      </div>
      <h1
        className={`disp hero-t${hgo ? ' hgo' : ''}${moved ? ' moved' : ''}`}
        aria-label="Ahead of the trend, not chasing it."
        ref={titulo}
      >
        <span className="hl l1">
          <span className="hw a0">
            <span style={{ '--i': 0 } as CSSProperties}>Ahead of the</span>
          </span>
        </span>
        <span className="hl l2">
          <span className="hw a">
            <span style={{ '--i': 1 } as CSSProperties}>trend, not</span>
          </span>
          <span className="hw b mv">
            <span style={{ '--i': 2 } as CSSProperties}>chasing it.</span>
          </span>
        </span>
      </h1>
      <noscript>
        <style>{'.hero-t .hw>span{transform:none}.hero .ph{transform:none}'}</style>
      </noscript>
    </section>
  )
}
