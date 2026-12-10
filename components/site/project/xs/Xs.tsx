'use client'

import { type CSSProperties, type MouseEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const LINHAS = ['Seven homes,', 'each laid out', 'for the people', 'who bought it.']
const ITENS = [
  ['01', 'Seven layouts, not one'],
  ['02', 'A private storage room in every home'],
  ['03', 'Two roof decks on the top floor'],
] as const
const TEXTO_BTN = 'Visit the project site'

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

function Item({ n, t }: { n: string; t: string }) {
  return (
    <li>
      <em>{n}</em>
      <span>{t}</span>
    </li>
  )
}

export function Xs() {
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [p, rvP] = useRevelar<HTMLParagraphElement>()
  const [lista, rvL] = useRevelar<HTMLUListElement>()
  const titulo = useRef<HTMLHeadingElement>(null)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [goLast, setGoLast] = useState(false)

  useEffect(() => {
    const el = titulo.current
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setGo(true)
      setGoLast(true)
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
    const ultima = el.lastElementChild
    const io2 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io2.disconnect()
        setGoLast(true)
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    if (ultima) io2.observe(ultima)
    return () => {
      io.disconnect()
      io2.disconnect()
      clearTimeout(t)
    }
  }, [])

  return (
    <section className="xs cr pjov">
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        Overview
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${goLast ? ' gl' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {LINHAS.map((t, i) => (
          <span className="ln" data-sp={i < LINHAS.length - 1 ? '1' : undefined} key={t}>
            <span style={linha(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <div className="pjb">
        <p className={`pjp rvh ${rvP}`.trim()} style={D0} ref={p}>
          Seven condominiums on one Heights lot, each customised for its buyer during
          construction: layouts chosen on paper, walked while framed.
        </p>
        <ul className={`pjl rvh ${rvL}`.trim()} style={D0} ref={lista}>
          {ITENS.map(([n, t]) => (
            <Item n={n} t={t} key={n} />
          ))}
        </ul>
        <div className="xbtn">
          <a
            className="btn mbtn"
            href="#"
            data-roll=""
            data-wipe="ink"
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
      </div>
    </section>
  )
}
