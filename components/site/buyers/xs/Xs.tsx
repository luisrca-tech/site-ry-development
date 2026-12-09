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

const ROTULO = 'Why we exist'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const PALAVRAS = 'Homes should be cool. They should also work.'.split(' ')
const LINHAS_INICIAIS = ['Homes should', 'be cool.', 'They should', 'also work.']

export function Xs() {
  const secao = useRef<HTMLElement>(null)
  const [linhas, setLinhas] = useState(LINHAS_INICIAIS)
  const titulo = useRef<HTMLHeadingElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [p, rvP] = useRevelar<HTMLParagraphElement>()
  const [im, rvIm] = useRevelar<HTMLDivElement>()
  const iniciou = useRef(false)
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
    const sec = secao.current
    const h = titulo.current
    if (!sec || !h) return
    const medir = () => {
      if (window.innerWidth >= 1024) {
        setLinhas(LINHAS_INICIAIS)
        return
      }
      const probe = document.createElement('h2')
      probe.className = 'disp ttl xh'
      probe.setAttribute('aria-hidden', 'true')
      probe.style.visibility = 'hidden'
      probe.style.pointerEvents = 'none'
      const fs = Number.parseFloat(getComputedStyle(h).fontSize) || 16
      const spans = PALAVRAS.map((w) => {
        const s = document.createElement('span')
        s.textContent = w
        probe.append(s, ' ')
        return s
      })
      sec.append(probe)
      const grupos: string[][] = []
      let ultimo: number | null = null
      for (const [i, s] of spans.entries()) {
        const r = s.getBoundingClientRect()
        const c = r.top + r.height / 2
        if (ultimo === null || Math.abs(c - ultimo) > fs * 0.5) grupos.push([])
        grupos[grupos.length - 1].push(PALAVRAS[i])
        ultimo = c
      }
      probe.remove()
      const novas = grupos.map((g) => g.join(' '))
      setLinhas((a) => (a.join('|') === novas.join('|') ? a : novas))
    }
    medir()
    window.addEventListener('resize', medir)
    document.fonts?.ready.then(medir)
    return () => window.removeEventListener('resize', medir)
  }, [])

  const nLinhas = linhas.length
  useEffect(() => {
    const el = titulo.current?.lastElementChild
    if (!el || iniciou.current) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      iniciou.current = true
      setGo(true)
      setDone(true)
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        iniciou.current = true
        setGo(true)
        timerDone.current = setTimeout(() => setDone(true), 2600)
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [nLinhas])

  useEffect(() => () => clearTimeout(timerDone.current), [])

  return (
    <section className="xs cr xin" ref={secao}>
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {linhas.map((t, i) => (
          <span className="ln" data-sp={i < linhas.length - 1 ? '1' : undefined} key={i}>
            <span style={linha(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <p className={`xp rvh ${rvP}`.trim()} style={D0} ref={p}>
        Homes that look like nothing else on the block, and hold up to real life — the stroller in
        the hallway, the tree in July, everyone needing the bathroom at once.
      </p>
      <div className={`xim ph rvh ${rvIm}`.trim()} style={D0} ref={im}>
        {/* biome-ignore lint/performance/noImgElement: reference markup */}
        <img src="/assets/img/home-1.jpg" alt="" />
      </div>
    </section>
  )
}
