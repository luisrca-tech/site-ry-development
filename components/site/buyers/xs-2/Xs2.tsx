'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs-2.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const ROTULO = 'From land to keys'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LINHAS = ['Every step', 'stays with us.']
const ITENS = [
  ['01', 'Find the site', 'We source lots and buildings ourselves, and walk each one before we make an offer.'],
  ['02', 'Design it on paper', 'Plans, sections and details are resolved before anything gets built.'],
  ['03', 'Get it approved', 'Zoning, planning board and permits, handled by our team from start to finish.'],
  ['04', 'Build it ourselves', 'We run the site day to day, with trades we trust and a budget we’ve already tested.'],
  ['05', 'Walk it first', 'We go through every home with a punch list before a buyer ever sees it.'],
  ['06', 'Look after it', 'At closing, every home is handed over with its manuals and warranties in one place.'],
]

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

function Item({ n, t, p }: { n: string; t: string; p: string }) {
  const [ref, fase] = useRevelar<HTMLDivElement>()
  return (
    <div className={`xit rvh ${fase}`.trim()} style={D0} ref={ref}>
      <em>{n}</em>
      <div className="tx">
        <b>{t}</b>
        <p>{p}</p>
      </div>
    </div>
  )
}

export function Xs2() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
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
    let t: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setGo(true)
        t = setTimeout(() => setDone(true), 2600)
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])

  return (
    <section className="xs dk xst">
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {LINHAS.map((t, i) => (
          <span className="ln" data-sp={i === 0 ? '1' : undefined} key={t}>
            <span style={linha(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <div className="xg">
        {ITENS.map(([n, t, p]) => (
          <Item n={n} t={t} p={p} key={n} />
        ))}
      </div>
    </section>
  )
}
