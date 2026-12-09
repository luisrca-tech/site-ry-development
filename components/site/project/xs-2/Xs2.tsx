'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs-2.css'

const vars = (o: Record<string, string | number>) => o as CSSProperties
const ROTULO = 'Completed'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function Cartao({ i }: { i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const ph = useRef<HTMLDivElement>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  const [irv, setIrv] = useState<'' | 'irv' | 'irv iin'>('irv')

  useEffect(() => {
    const el = ref.current
    const img = ph.current
    if (!el || !img) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setFase('')
      setIrv('')
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setFase('rv in')
        timers.push(setTimeout(() => setFase(''), i * 100 + 1700))
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    const io2 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io2.disconnect()
        requestAnimationFrame(() => requestAnimationFrame(() => setIrv('irv iin')))
        timers.push(setTimeout(() => setIrv(''), 3200))
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io2.observe(img)
    return () => {
      io.disconnect()
      io2.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [i])

  return (
    <a
      className={`fig2 sm rvh ${fase}`.trim()}
      href="/project"
      data-cursor="View Project"
      style={vars({ '--d': `${i * 100}ms` })}
      ref={ref}
    >
      <div
        className={`ph ${irv}`.trim()}
        style={irv ? vars({ '--id': `${i * 140}ms` }) : undefined}
        ref={ph}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/img/home-2.jpg" alt="" />
      </div>
      <figcaption className="cap">
        <span>81 Hutton Street</span>
        <span>Residential</span>
      </figcaption>
    </a>
  )
}

export function Xs2() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const eyebrow = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rv, setRv] = useState<'rv' | 'rv in' | ''>('rv')
  const [rotulo, setRotulo] = useState(ROTULO)

  useEffect(() => {
    const t = titulo.current
    const e = eyebrow.current
    if (!t || !e) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setGo(true)
      setDone(true)
      setRv('')
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setGo(true)
        timers.push(setTimeout(() => setDone(true), 2600))
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(t)
    const io2 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io2.disconnect()
        setRv('rv in')
        timers.push(setTimeout(() => setRv(''), 1700))
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io2.observe(e)
    const io3 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io3.disconnect()
        const t0 = performance.now()
        const f = (now: number) => {
          const p = Math.min(1, (now - t0) / 900)
          let out = ''
          for (let i = 0; i < ROTULO.length; i++) {
            out += i < p * ROTULO.length ? ROTULO[i] : LETRAS[Math.floor(Math.random() * 26)]
          }
          setRotulo(p < 1 ? out : ROTULO)
          if (p < 1) raf = requestAnimationFrame(f)
        }
        f(t0)
      },
      { threshold: 0.6 },
    )
    io3.observe(e)
    return () => {
      io.disconnect()
      io2.disconnect()
      io3.disconnect()
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <section className="xs dk pjmore">
      <div className={`eyebrow rvh ${rv}`.trim()} style={vars({ '--d': '0ms' })} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        <span className="ln" data-br="1">
          <span style={vars({ '--i': 0 })}>More from</span>
        </span>
        <span className="ln">
          <span style={vars({ '--i': 1 })}>the portfolio</span>
        </span>
      </h2>
      <div className="pjgrid">
        {[0, 1, 2].map((i) => (
          <Cartao key={i} i={i} />
        ))}
      </div>
    </section>
  )
}
