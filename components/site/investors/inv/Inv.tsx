'use client'

import { type CSSProperties, type MouseEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './inv.css'

const D = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const ITENS = [
  ['01', 'Project stage', 0],
  ['02', 'Construction budget and amount drawn to date', 110],
  ['03', 'Your equity in the project', 220],
  ['04', 'Targeted sellout and timeline', 330],
  ['05', 'Monthly reports, always on file', 440],
] as const

const TILES = [
  ['4', 'Active'],
  ['Q3', 'Reported'],
  ['On plan', 'Schedule'],
] as const

const DOCS = [
  ['Quarterly report — 81 Hutton Street', 'PDF'],
  ['Construction draw schedule', 'XLS'],
  ['Capital account statement', 'PDF'],
] as const

const TEXTO_BTN = 'Investor login'

function useRevelar<T extends HTMLElement>(atraso: number): [RefObject<T | null>, string] {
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
        t = setTimeout(() => setFase(''), atraso + 1700)
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [atraso])
  return [ref, fase]
}

function Item({ n, texto, d }: { n: string; texto: string; d: number }) {
  const [ref, fase] = useRevelar<HTMLLIElement>(d)
  return (
    <li className={fase || undefined} style={D(d)} ref={ref}>
      <em>{n}</em>
      <span>{texto}</span>
    </li>
  )
}

function Card() {
  const [ref, fase] = useRevelar<HTMLDivElement>(0)
  return (
    <div className={`card ${fase}`.trim()} style={D(0)} ref={ref}>
      <div className="lbl">Investor portal</div>
      <div className="tiles">
        {TILES.map(([b, i]) => (
          <div className="tile" key={i}>
            <b>{b}</b>
            <i>{i}</i>
          </div>
        ))}
      </div>
      <div className="docs">
        {DOCS.map(([nome, tipo]) => (
          <div className="doc" key={nome}>
            <svg className="sl" aria-hidden="true">
              <use href="#slash" />
            </svg>
            <span>{nome}</span>
            <span className="f">{tipo}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Botoes() {
  const [ref, fase] = useRevelar<HTMLDivElement>(0)
  return (
    <div className={`btns ${fase}`.trim()} style={D(0)} ref={ref}>
      <a
        className="btn fill mbtn"
        href="#"
        data-roll=""
        data-wipe="orange"
        aria-label={TEXTO_BTN}
        onClick={(e: MouseEvent) => e.preventDefault()}
      >
        <span className="roll" aria-hidden="true">
          {Array.from(TEXTO_BTN).map((c, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static label, index is the stagger
            <span className="c" data-c={c} style={linha(i)} key={i}>
              {c}
            </span>
          ))}
        </span>
      </a>
    </div>
  )
}

export function Inv() {
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [titulo, rvTitulo] = useRevelar<HTMLHeadingElement>(0)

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
  }, [titulo])

  return (
    <section className="inv">
      <h2
        className={`disp ttl ${rvTitulo} sp${go ? ' go' : ''}${done ? ' done' : ''}`.replace(/ +/g, ' ')}
        style={D(0)}
        ref={titulo}
      >
        <span className="ln" data-sp="1">
          <span style={linha(0)}>Everything about your</span>
        </span>
        <span className="ln">
          <span style={linha(1)}>investment, in one place.</span>
        </span>
      </h2>
      <ol>
        {ITENS.map(([n, texto, d]) => (
          <Item key={n} n={n} texto={texto} d={d} />
        ))}
      </ol>
      <div className="panel">
        <Card />
      </div>
      <Botoes />
    </section>
  )
}
