'use client'

import { type CSSProperties, type MouseEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs-2.css'

const D0 = { '--d': '0ms' } as CSSProperties
const idx = (i: number) => ({ '--i': i }) as CSSProperties

const ROTULO = 'Try the portal.'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LINHAS = ['See it before', 'you decide.']
const TEXTO_BTN = 'Open the demo'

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

export function Xs2() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [imagem, rvImagem] = useRevelar<HTMLDivElement>()
  const [grupo, rvGrupo] = useRevelar<HTMLDivElement>()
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
    <section className="xs dk xsp xdemo">
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {LINHAS.map((t, i) => (
          <span className="ln" data-sp={i === 0 ? '1' : undefined} key={t}>
            <span style={idx(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <div className={`xim ph rvh ${rvImagem}`.trim()} style={D0} ref={imagem}>
        <img src="/assets/img/home-1.jpg" alt="" />
      </div>
      <div className={`xgrp rvh ${rvGrupo}`.trim()} style={D0} ref={grupo}>
        <p className="xpar">
          Explore the portal with sample data. Everything you see in the demo is fictional, and no real investor
          information is shown.
        </p>
        <div className="xbtn">
          <a
            className="btn mbtn"
            href="#"
            data-roll=""
            data-wipe="cream"
            aria-label={TEXTO_BTN}
            onClick={(e: MouseEvent) => e.preventDefault()}
          >
            <span className="roll" aria-hidden="true">
              {Array.from(TEXTO_BTN).map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static label, index is the stagger
                <span className="c" data-c={c} style={idx(i)} key={i}>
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
