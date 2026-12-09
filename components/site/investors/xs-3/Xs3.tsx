'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs-3.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const ROTULO = 'From land to keys'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LINHAS = ['A team that', 'has built here', 'for 11 years.']
const VISIVEIS = 3
const ITENS = [
  ['2015', 'The first project', 'A single 600 sq ft condominium in Jersey City.'],
  ['2018', '100 homes', '87 of the first 100 sold before they reached the market.'],
  ['2019', 'The double duplex', 'The first layout to give both top-floor homes a private roof deck.'],
  ['2022', 'The Baxter', 'Seven homes on Hancock Avenue, each customised for its buyer.'],
  ['2024', 'Sales in-house', 'Sales and marketing brought under one roof.'],
  ['2026', 'Ry Development', '$200M in development completed. A new name for the next eleven years.'],
]
const N = ITENS.length
const MAX = Math.max(0, N - VISIVEIS)
const pad = (n: number) => String(n).padStart(2, '0')

function useRevelar<T extends HTMLElement>(limiar = 0.12): [RefObject<T | null>, string] {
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
      { threshold: limiar, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [limiar])
  return [ref, fase]
}

export function Xs3() {
  const sec = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const vw = useRef<HTMLDivElement>(null)
  const tk = useRef<HTMLDivElement>(null)
  const rule = useRef<HTMLDivElement>(null)
  const idx = useRef(0)
  const irPara = useRef<(n: number) => void>(() => {})
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rotulo, setRotulo] = useState(ROTULO)
  const [ativo, setAtivo] = useState(-1)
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
    const regua = rule.current
    if (!view || !track || !regua) return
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
    const reiniciar = () => {
      regua.classList.remove('run')
      void regua.offsetWidth
      regua.classList.add('run')
    }
    const ir = (n: number) => {
      idx.current = (n + N) % N
      mostrar()
      reiniciar()
    }
    irPara.current = ir
    mostrar()
    regua.classList.add('run')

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
        reiniciar()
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
      reiniciar()
      e.preventDefault()
    }
    const aoFim = () => ir(idx.current + 1)
    view.addEventListener('pointerdown', aoPressionar)
    window.addEventListener('pointermove', aoMover)
    window.addEventListener('pointerup', aoSoltar)
    window.addEventListener('pointercancel', aoSoltar)
    view.addEventListener('click', aoClicar, true)
    view.addEventListener('dragstart', semArrasto)
    view.addEventListener('selectstart', aoSelecionar)
    view.addEventListener('keydown', aoTeclar)
    window.addEventListener('resize', mostrar)
    regua.addEventListener('animationend', aoFim)
    const io =
      'IntersectionObserver' in window && sec.current
        ? new IntersectionObserver((es) => regua.classList.toggle('paused', !es[0]?.isIntersecting), {
            threshold: 0.2,
          })
        : null
    if (io && sec.current) io.observe(sec.current)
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
      regua.removeEventListener('animationend', aoFim)
      io?.disconnect()
    }
  }, [])

  const [rail, rvRail] = useRevelar<HTMLDivElement>(0.9)

  return (
    <section ref={sec} className={`xs cr xtrk xtl${noInicio ? ' at0' : ''}${noFim ? ' atend' : ''}`}>
      <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
        {LINHAS.map((t, i) => (
          <span className="ln" data-br={i < 2 ? '1' : undefined} key={t}>
            <span style={linha(i)}>{t}</span>
          </span>
        ))}
      </h2>
      <div className="pager">
        <div className="rule" ref={rule} />
        <div className="row">
          <div className="arrows">
            <button type="button" aria-label="Previous" onClick={() => irPara.current(idx.current - 1)}>
              <svg aria-hidden="true">
                <use href="#arr-l" />
              </svg>
            </button>
            <button type="button" aria-label="Next" onClick={() => irPara.current(idx.current + 1)}>
              <svg aria-hidden="true">
                <use href="#arr-r" />
              </svg>
            </button>
          </div>
          <span className="cnt">
            {pad(Math.max(ativo, 0) + 1)}/{pad(N)}
          </span>
        </div>
      </div>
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
