'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './why.css'

const STATS: [string, string][] = [
  ['$200M', 'in development completed'],
  ['87%', 'of our first 100 homes sold before listing'],
]

const pad = (n: number) => (n < 10 ? '0' : '') + n
const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

/* reveal on scroll: .rv -> .rv.in, then both classes leave */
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

export function Why() {
  const secao = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const regra = useRef<HTMLDivElement>(null)
  const stat = useRef<HTMLDivElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [wl, rvWl] = useRevelar<HTMLDivElement>()
  const [p1, rvP1] = useRevelar<HTMLParagraphElement>()
  const [p2, rvP2] = useRevelar<HTMLParagraphElement>()
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [atual, setAtual] = useState(0)
  const irPara = useRef<(n: number) => void>(() => {})
  const indice = useRef(0)

  // title: lines rise inside their frame when it enters the viewport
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

  // slider: 10s timer + progress bar
  useEffect(() => {
    const sec = secao.current
    const rule = regra.current
    const sw = stat.current
    if (!sec || !rule || !sw) return
    const reduzido = prefereMenosMovimento()
    let busy = false
    const timers: ReturnType<typeof setTimeout>[] = []
    const reiniciar = () => {
      rule.classList.remove('run')
      void rule.offsetWidth
      rule.classList.add('run')
    }
    const ir = (n: number) => {
      if (busy) return
      busy = true
      const novo = (n + STATS.length) % STATS.length
      indice.current = novo
      reiniciar()
      sw.classList.add('sw-out')
      timers.push(
        setTimeout(
          () => {
            flushSync(() => setAtual(novo))
            sw.classList.remove('sw-out')
            sw.classList.add('sw-pre')
            void sw.offsetWidth
            sw.classList.remove('sw-pre')
            timers.push(
              setTimeout(() => {
                busy = false
              }, 450),
            )
          },
          reduzido ? 0 : 350,
        ),
      )
    }
    irPara.current = ir
    const aoTerminar = () => ir(indice.current + 1)
    rule.addEventListener('animationend', aoTerminar)
    let io: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (es) => {
          rule.classList.toggle('paused', !es[0]?.isIntersecting)
        },
        { threshold: 0.2 },
      )
      io.observe(sec)
    }
    return () => {
      rule.removeEventListener('animationend', aoTerminar)
      io?.disconnect()
      for (const t of timers) clearTimeout(t)
      irPara.current = () => {}
    }
  }, [])

  const [valor, legenda] = STATS[atual] ?? STATS[0]

  return (
    <section className="why" ref={secao}>
      <div className="wtop">
        <div className={`eyebrow ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
          <svg className="sl" aria-hidden="true">
            <use href="#slash" />
          </svg>
          Why Ry
        </div>
        <h2 className={`disp ttl sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
          <span className="ln" data-br="1">
            <span style={linha(0)}>Every inch planned.</span>
          </span>
          <span className="ln" data-br="1">
            <span style={linha(1)}>Every material touched.</span>
          </span>
          <span className="ln">
            <span style={linha(2)}>Every home worth the wait.</span>
          </span>
        </h2>
      </div>
      <div className="wbot">
        <div className={`wl ${rvWl}`.trim()} style={D0} ref={wl}>
          <div className="pager">
            <div className="rule run paused" ref={regra} />
            <div className="row">
              <div className="arrows">
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => irPara.current(indice.current - 1)}
                >
                  <svg aria-hidden="true">
                    <use href="#arr-l" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => irPara.current(indice.current + 1)}
                >
                  <svg aria-hidden="true">
                    <use href="#arr-r" />
                  </svg>
                </button>
              </div>
              <span className="cnt">{`${pad(atual + 1)}/${pad(STATS.length)}`}</span>
            </div>
          </div>
          <div className="stat" ref={stat}>
            <b>{valor}</b>
            <span>{legenda}</span>
          </div>
        </div>
        <div className="copy">
          <p className={rvP1} style={D0} ref={p1}>
            Most new construction follows a formula: as many units as the lot allows, finishes that
            photograph well. We start somewhere else — where the coat goes, where the tree goes in
            December, which wall moves an inch so the tile lines up.
          </p>
          <p className={rvP2} style={D0} ref={p2}>
            None of it shows up in a listing photo. You’ll notice it on an ordinary Tuesday, years
            after the sale.
          </p>
        </div>
      </div>
      <noscript>
        <style>{'.why .rv{opacity:1;transform:none}.why .ln>span{transform:none}'}</style>
      </noscript>
    </section>
  )
}
