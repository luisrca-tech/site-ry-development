'use client'

import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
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

const ATRASO_LEDE = 650
const ATRASO_SCROLL = 800

export function Hero() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [go, setGo] = useState(false)
  const [hgo, setHgo] = useState(false)
  const [moved, setMoved] = useState(false)
  const [entrou, setEntrou] = useState(false)
  const [revelado, setRevelado] = useState(false)
  const [fora, setFora] = useState(false)
  const secao = useRef<HTMLElement>(null)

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
        timers.push(setTimeout(() => setRevelado(true), ATRASO_SCROLL + 1700))
      }, 60),
    )
    // "YOU'LL LIVE WITH" and "ALL OF IT." leave the left edge for the far right of the grid (FLIP)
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

  useEffect(() => {
    const el = secao.current
    if (!el) return
    const atualizar = () => setFora(window.scrollY >= el.offsetHeight)
    atualizar()
    window.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    return () => {
      window.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [])

  const rv = revelado ? '' : ` rv${entrou ? ' in' : ''}`

  const descer = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const hero = e.currentTarget.closest('section')
    window.scrollTo({ top: hero?.offsetHeight ?? window.innerHeight, behavior: 'smooth' })
  }

  return (
    <section
      className={`hero${go ? ' go' : ''}`}
      ref={secao}
      style={fora ? { visibility: 'hidden' } : undefined}
    >
      <div className="ph" style={{ '--hy': '0px' } as CSSProperties}>
        {/* biome-ignore lint/performance/noImgElement: reference markup */}
        <img src="/assets/img/hero-home.jpg" alt="" />
      </div>
      <h1
        className={`disp hero-t${hgo ? ' hgo' : ''}${moved ? ' moved' : ''}`}
        aria-label="You’ll never see most of it. You’ll live with all of it."
        ref={titulo}
      >
        <span className="hl l1">
          <span className="hw a0">
            <span style={{ '--i': 0 } as CSSProperties}>You’ll never see</span>
          </span>
        </span>
        <span className="hl l2">
          <span className="hw a">
            <span style={{ '--i': 1 } as CSSProperties}>Most of it.</span>
          </span>
          <span className="hw b mv">
            <span style={{ '--i': 2 } as CSSProperties}>You’ll live with</span>
          </span>
        </span>
        <span className="hl l3">
          <span className="hw c mv">
            <span style={{ '--i': 3 } as CSSProperties}>All of it.</span>
          </span>
        </span>
      </h1>
      <p className={`lede${rv}`} style={{ '--d': `${ATRASO_LEDE}ms` } as CSSProperties}>
        We exist to build homes that look like nothing else on the block and hold up to real life.
        The coats that need a place to live in July. The groceries and one free hand for the door.
        The morning when everyone needs the bathroom at once.
      </p>
      <a
        className={`scroll${rv}`}
        href="#"
        data-roll=""
        aria-label="scroll down to explore"
        style={{ '--d': `${ATRASO_SCROLL}ms` } as CSSProperties}
        onClick={descer}
      >
        <Roll texto="scroll down to explore" />
        <svg className="dn" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1.5v12M2.5 8.5 8 14l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </a>
      <noscript>
        <style>{'.hero-t .hw>span{transform:none}.hero .rv{opacity:1;transform:none}.hero .ph{transform:none}'}</style>
      </noscript>
    </section>
  )
}
