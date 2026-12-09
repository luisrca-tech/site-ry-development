'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './hero.css'

function Roll({ texto }: { texto: string }) {
  return (
    <span className="roll" aria-hidden="true">
      {Array.from(texto).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static label, index is the stagger
        <span className="c" data-c={c} style={{ '--i': i } as CSSProperties} key={i}>
          {c}
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const secao = useRef<HTMLElement>(null)
  const [go, setGo] = useState(false)
  const [hgo, setHgo] = useState(false)
  const [moved, setMoved] = useState(false)
  const [entrou, setEntrou] = useState(false)
  const [revelado, setRevelado] = useState(false)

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
      setEntrou(true)
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    timers.push(setTimeout(() => setGo(true), 0))
    timers.push(setTimeout(() => setHgo(true), 120))
    timers.push(
      setTimeout(() => {
        setEntrou(true)
        timers.push(setTimeout(() => setRevelado(true), 650 + 1700))
      }, 60),
    )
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

  const rv = revelado ? '' : ` rv${entrou ? ' in' : ''}`

  return (
    <section className={`hero hx hi${go ? ' go' : ''}`} ref={secao}>
      <div className="ph" style={{ '--hy': '0px' } as CSSProperties}>
        {/* biome-ignore lint/performance/noImgElement: reference markup */}
        <img src="/assets/img/fullimg-new.jpg" alt="" />
      </div>
      <h1
        className={`disp hero-t${hgo ? ' hgo' : ''}${moved ? ' moved' : ''}`}
        aria-label="Your investment, in plain sight."
        ref={titulo}
      >
        <span className="hl l1">
          <span className="hw a0">
            <span style={{ '--i': 0 } as CSSProperties}>Your investment,</span>
          </span>
        </span>
        <span className="hl l2">
          <span className="hw a">
            <span style={{ '--i': 1 } as CSSProperties}>in plain</span>
          </span>
          <span className="hw b mv">
            <span style={{ '--i': 2 } as CSSProperties}>sight.</span>
          </span>
        </span>
      </h1>
      <p className={`lede${rv}`} style={{ '--d': '650ms' } as CSSProperties}>
        Straight numbers, monthly updates and honest answers, from the first day to the last.
      </p>
      <Link className="xpb mbtn" href="#" data-roll="" data-wipe="cream" aria-label="Investor portal">
        <Roll texto="Investor portal" />
      </Link>
      <noscript>
        <style>{'.hero-t .hw>span{transform:none}.hero .rv{opacity:1;transform:none}.hero .ph{transform:none}'}</style>
      </noscript>
    </section>
  )
}
