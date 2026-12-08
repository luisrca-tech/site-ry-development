'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './numbers.css'

const ITENS: [string, string][] = [
  ['25–50', 'unit rental buildings, the next scale of the portfolio.'],
  ['03', 'years to get there, with the partners already on board.'],
  ['JC+', 'Jersey City first, and the markets around it.'],
]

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

function Item({ valor, texto }: { valor: string; texto: string }) {
  const [ref, fase] = useRevelar<HTMLDivElement>()
  return (
    <div className={`xit big rvh ${fase}`.trim()} style={D0} ref={ref}>
      <em>{valor}</em>
      <div className="tx">
        <p>{texto}</p>
      </div>
    </div>
  )
}

export function Numbers() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()

  useEffect(() => {
    const el = titulo.current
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
    <section className="xs cr xnum">
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        RY in numbers
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        <span className="ln" data-br="1">
          <span style={linha(0)}>Built</span>
        </span>
        <span className="ln">
          <span style={linha(1)}>to scale.</span>
        </span>
      </h2>
      <div className="xg">
        {ITENS.map(([v, t]) => (
          <Item key={v} valor={v} texto={t} />
        ))}
      </div>
    </section>
  )
}
