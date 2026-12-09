'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './gallery.css'

const PROJETOS: [string, boolean][] = [
  ['81 Hutton Street', false],
  ['127 Congress Street', false],
  ['The Baxter', true],
  ['84 Manhattan Avenue', true],
  ['47 Hancock Avenue', false],
  ['17 Duncan Avenue', false],
  ['Project 07', true],
  ['Project 08', true],
  ['Project 09', false],
  ['Project 10', false],
  ['Project 11', true],
  ['Project 12', true],
  ['Project 13', false],
  ['Project 14', false],
  ['Project 15', true],
]

const vars = (o: Record<string, string | number>) => o as CSSProperties

function Cartao({ i, nome, pequeno }: { i: number; nome: string; pequeno: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const ph = useRef<HTMLDivElement>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  const [irv, setIrv] = useState<'' | 'irv' | 'irv iin'>('irv')
  const d = (i % 4) * 100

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
        timers.push(setTimeout(() => setFase(''), d + 1700))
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
  }, [d])

  return (
    <a
      className={`fig2 rvh ${pequeno ? 'sm' : 'lg'} ${fase}`.trim()}
      href="#"
      data-cursor="View Project"
      style={vars({ '--d': `${d}ms` })}
      ref={ref}
    >
      <div
        className={`ph ${irv}`.trim()}
        style={irv ? vars({ '--id': `${(i % 4) * 140}ms` }) : undefined}
        ref={ph}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={i % 2 === 0 ? '/assets/img/home-2.jpg' : '/assets/img/home-3.jpg'} alt="" />
      </div>
      <figcaption className="cap">
        <span>{nome}</span>
        <span>Residential</span>
      </figcaption>
    </a>
  )
}

export function Gallery() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const eyebrow = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rv, setRv] = useState<'rv' | 'rv in' | ''>('rv')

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
    return () => {
      io.disconnect()
      io2.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <section className="xs cr xgal">
      <div className={`eyebrow rvh ${rv}`.trim()} style={vars({ '--d': '0ms' })} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        The portfolio
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        <span className="ln" data-sp="1">
          <span style={vars({ '--i': 0 })}>Every home</span>
        </span>
        <span className="ln">
          <span style={vars({ '--i': 1 })}>we’ve built.</span>
        </span>
      </h2>
      <div className="xgrid">
        {PROJETOS.map(([nome, pequeno], i) => (
          <Cartao key={nome} i={i} nome={nome} pequeno={pequeno} />
        ))}
      </div>
    </section>
  )
}
