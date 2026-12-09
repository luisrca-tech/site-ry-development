'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

function useRevelar<T extends HTMLElement>(): [RefObject<T | null>, string] {
  const ref = useRef<T>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setFase('rv in')
      return
    }
    let t: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setFase('rv in')
        t = setTimeout(() => setFase(''), 1700)
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])
  return [ref, fase]
}

const ROTULO = 'From land to keys'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const PASSOS = [
  {
    n: '01',
    t: 'We find and plan the deal',
    p: 'We source the site, design the project and run the numbers before we ask anyone to join us.',
  },
  {
    n: '02',
    t: 'You invest alongside us',
    p: 'Investors come in as partners in a specific project, with the terms laid out clearly from the start.',
  },
  {
    n: '03',
    t: 'You follow it every month',
    p: 'A standardized report and your own portal show where the project stands, in plain numbers.',
  },
]

function Passo({ n, t, p }: { n: string; t: string; p: string }) {
  const [ref, rv] = useRevelar<HTMLDivElement>()
  return (
    <div className={`xit big rvh ${rv}`.trim()} style={D0} ref={ref}>
      <em>{n}</em>
      <div className="tx">
        <b>{t}</b>
        <p>{p}</p>
      </div>
    </div>
  )
}

export function Xs() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const timerDone = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rotulo, setRotulo] = useState(ROTULO)

  useEffect(() => {
    const el = eyebrow.current
    if (!el || prefereMenosMovimento() || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const f = (t: number) => {
          const p = Math.min(1, (t - t0) / 900)
          let out = ''
          for (let i = 0; i < ROTULO.length; i++) {
            const c = ROTULO[i]
            out += c === ' ' || i < p * ROTULO.length ? c : LETRAS[Math.floor(Math.random() * 26)]
          }
          setRotulo(p < 1 ? out : ROTULO)
          if (p < 1) raf = requestAnimationFrame(f)
        }
        f(t0)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [eyebrow])

  useEffect(() => {
    const el = titulo.current?.lastElementChild
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setGo(true)
      setDone(true)
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setGo(true)
        timerDone.current = setTimeout(() => setDone(true), 2600)
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(timerDone.current), [])

  return (
    <section className="xs cr xhow">
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        <span className="ln" data-br="1">
          <span style={linha(0)}>How it</span>
        </span>
        <span className="ln">
          <span style={linha(1)}>works</span>
        </span>
      </h2>
      <div className="xg">
        {PASSOS.map((s) => (
          <Passo {...s} key={s.n} />
        ))}
      </div>
    </section>
  )
}
