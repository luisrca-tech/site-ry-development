'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs-3.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const ROTULO = 'From land to keys'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LINHAS = ['Buying', 'with Ry']
const VISIVEIS = 3
const ITENS = [
  ['01', 'Tell us what you need', 'Bedrooms, budget, timing. Send us your brief and we’ll tell you honestly if we have something that fits.'],
  ['02', 'See it', 'Walk the home, or the plans, with us. Ask anything, including the hard questions.'],
  ['03', 'Contract and closing', 'We stay in touch with your attorney and your lender, so the dates you agree on are the dates that hold.'],
  ['04', 'Keys', 'A final walk-through, the keys, and everything about your home in one place.'],
]
const MAX = Math.max(0, ITENS.length - VISIVEIS)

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

export function Xs3() {
  const titulo = useRef<HTMLHeadingElement>(null)
  const vw = useRef<HTMLDivElement>(null)
  const tk = useRef<HTMLDivElement>(null)
  const idx = useRef(0)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [rail, rvRail] = useRevelar<HTMLDivElement>()
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rotulo, setRotulo] = useState(ROTULO)
  const [ativo, setAtivo] = useState(0)
  const [noInicio, setNoInicio] = useState(false)
  const [noFim, setNoFim] = useState(false)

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

  useEffect(() => {
    const view = vw.current
    const track = tk.current
    if (!view || !track) return
    const passo = () => {
      const c = track.firstElementChild as HTMLElement | null
      return (c?.offsetWidth ?? 0) + (Number.parseFloat(getComputedStyle(track).columnGap) || 0)
    }
    const mostrar = () => {
      track.style.transform = `translateX(${-idx.current * passo()}px)`
      setAtivo(idx.current)
      setNoInicio(idx.current === 0)
      setNoFim(idx.current >= MAX)
    }
    mostrar()
    let x0 = 0
    let down = false
    let moveu = false
    let base = 0
    const aoPressionar = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      down = true
      moveu = false
      x0 = e.clientX
      base = -idx.current * passo()
    }
    const aoMover = (e: PointerEvent) => {
      if (!down) return
      const d = e.clientX - x0
      if (!moveu && Math.abs(d) > 6) {
        moveu = true
        view.classList.add('drag')
      }
      if (moveu) {
        const mn = -MAX * passo()
        track.style.transform = `translateX(${Math.max(mn - 70, Math.min(70, base + d))}px)`
        window.getSelection?.()?.removeAllRanges()
      }
    }
    const aoSoltar = (e: PointerEvent) => {
      if (!down) return
      down = false
      view.classList.remove('drag')
      if (moveu) {
        const d = e.clientX - x0
        let n = idx.current
        if (Math.abs(d) > passo() * 0.15) n = d < 0 ? n + 1 : n - 1
        idx.current = Math.max(0, Math.min(MAX, n))
        mostrar()
      }
    }
    const aoClicar = (e: MouseEvent) => {
      if (moveu) {
        e.preventDefault()
        e.stopPropagation()
        moveu = false
      }
    }
    const semArrasto = (e: Event) => e.preventDefault()
    const aoSelecionar = (e: Event) => {
      if (down) e.preventDefault()
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') idx.current = Math.min(MAX, idx.current + 1)
      else if (e.key === 'ArrowLeft') idx.current = Math.max(0, idx.current - 1)
      else return
      mostrar()
      e.preventDefault()
    }
    view.addEventListener('pointerdown', aoPressionar)
    window.addEventListener('pointermove', aoMover)
    window.addEventListener('pointerup', aoSoltar)
    window.addEventListener('pointercancel', aoSoltar)
    view.addEventListener('click', aoClicar, true)
    view.addEventListener('dragstart', semArrasto)
    view.addEventListener('selectstart', aoSelecionar)
    view.addEventListener('keydown', aoTeclar)
    window.addEventListener('resize', mostrar)
    return () => {
      view.removeEventListener('pointerdown', aoPressionar)
      window.removeEventListener('pointermove', aoMover)
      window.removeEventListener('pointerup', aoSoltar)
      window.removeEventListener('pointercancel', aoSoltar)
      view.removeEventListener('click', aoClicar, true)
      view.removeEventListener('dragstart', semArrasto)
      view.removeEventListener('selectstart', aoSelecionar)
      view.removeEventListener('keydown', aoTeclar)
      window.removeEventListener('resize', mostrar)
    }
  }, [])

  return (
    <section className={`xs cr xtrk${noInicio ? ' at0' : ''}${noFim ? ' atend' : ''}`}>
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {LINHAS.map((t, i) => (
          <span className="ln" data-br={i === 0 ? '1' : undefined} key={t}>
            <span style={linha(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <div
        className={`xvw rvh ${rvRail}`.trim()}
        data-cursor="Drag"
        tabIndex={0}
        style={D0}
        ref={(el) => {
          vw.current = el
          rail.current = el
        }}
      >
        <div className="xtk" ref={tk}>
          {ITENS.map(([n, t, p], k) => (
            <div className={`xit big${k === ativo ? ' on' : ''}`} key={n}>
              <em>{n}</em>
              <div className="tx">
                <b>{t}</b>
                <p>{p}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
