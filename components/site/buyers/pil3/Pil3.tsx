'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './pil3.css'

const D0 = { '--d': '0ms' } as CSSProperties

const PILARES: [string, string][] = [
  ['Think ahead', 'Solve it on paper, not on site.'],
  ['Touch everything', 'See it before we choose it.'],
  ['Set the standard', 'Then raise it.'],
  ['Say it straight', 'Honest answers, including the hard ones.'],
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

function Pilar({
  i,
  ativo,
  aoAtivar,
}: {
  i: number
  ativo: boolean
  aoAtivar: (i: number) => void
}) {
  const [ref, fase] = useRevelar<HTMLSpanElement>()
  const [titulo, texto] = PILARES[i]
  return (
    <span
      className={`pr ai rvh${ativo ? ' act' : ''} ${fase}`.trim()}
      style={D0}
      ref={ref}
      onMouseEnter={() => aoAtivar(i)}
      onFocus={() => aoAtivar(i)}
      onClick={() => aoAtivar(i)}
    >
      <b>{titulo}</b>
      <small>{texto}</small>
    </span>
  )
}

export function Pil3() {
  const [ativo, setAtivo] = useState(0)
  const [pq, rvPq] = useRevelar<HTMLParagraphElement>()
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  return (
    <section className="pil3 pilH">
      <div className="pqrule" />
      <p className={`pq rvh ${rvPq}`.trim()} style={D0} ref={pq}>
        “We waited a year for their next building instead of buying something else. We’d do it
        again.”
      </p>
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        Yes, we thought about where the Christmas tree goes.
      </div>
      <div className="pils2 actgrp">
        {PILARES.map(([titulo], i) => (
          <Pilar key={titulo} i={i} ativo={ativo === i} aoAtivar={setAtivo} />
        ))}
      </div>
    </section>
  )
}
