'use client'

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xpt-2.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const ROTULO = 'Still by your side'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LINHAS = ['After closing,', 'we’re still here.']
const ITENS = [
  ['01', 'Everything about your home', 'Spec sheets, manuals and warranty documents, organized and easy to find.'],
  ['02', 'Warranty, explained', 'What is covered, for how long and who to call. We walk you through it at closing.'],
  ['03', 'One way to ask for help', 'One contact, one place to ask, so nothing gets lost after you move in.'],
]
const IMAGENS = ['/assets/img/interior-3.jpg', '/assets/img/home-3.jpg', '/assets/img/interior-4.jpg']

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

export function Xpt2() {
  const trilho = useRef<HTMLDivElement>(null)
  const secao = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const lista = useRef<HTMLDivElement>(null)
  const [eyebrow, rvEyebrow] = useRevelar<HTMLDivElement>()
  const [p, rvP] = useRevelar<HTMLParagraphElement>()
  const [im, rvIm] = useRevelar<HTMLDivElement>()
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
          const q = Math.min(1, (t - t0) / 900)
          let out = ''
          for (let i = 0; i < ROTULO.length; i++) {
            const c = ROTULO[i]
            out += c === ' ' || i < q * ROTULO.length ? c : LETRAS[Math.floor(Math.random() * 26)]
          }
          setRotulo(q < 1 ? out : ROTULO)
          if (q < 1) raf = requestAnimationFrame(f)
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
    const box = lista.current
    const trk = trilho.current
    const sec = secao.current
    if (!box || !trk || !sec) return
    const reduce = prefereMenosMovimento()
    const rows = Array.from(box.querySelectorAll<HTMLElement>('.xr'))
    const imgs = Array.from(sec.querySelectorAll<HTMLElement>('.xmulti img'))
    const cleanups: (() => void)[] = []
    let cur = 0
    let lockT = 0
    let tRv: ReturnType<typeof setTimeout> | undefined

    const run = () => {
      box.classList.remove('run')
      void box.offsetWidth
      if (!reduce) box.classList.add('run')
    }
    const set = (i: number, keep?: boolean) => {
      cur = i
      rows.forEach((r, k) => r.classList.toggle('act', k === i))
      imgs.forEach((m, k) => m.classList.toggle('on', k === i))
      if (!keep) run()
    }
    const on = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window,
      ev: K | string,
      fn: (e: never) => void,
    ) => {
      el.addEventListener(ev, fn as EventListener)
      cleanups.push(() => el.removeEventListener(ev, fn as EventListener))
    }

    on(box, 'animationend', (e: AnimationEvent) => {
      if (e.animationName === 'xtm') set((cur + 1) % rows.length)
    })
    rows.forEach((r, k) => {
      on(r, 'pointerenter', () => box.classList.add('hold'))
      on(r, 'click', () => set(k))
      on(r, 'focus', () => {
        if (cur !== k) set(k)
      })
    })
    on(box, 'pointermove', (e: PointerEvent) => {
      const r = (e.target as Element).closest?.('.xr') as HTMLElement | null
      if (!r) return
      const k = rows.indexOf(r)
      if (k >= 0 && k !== cur) set(k)
    })
    on(box, 'pointerleave', () => box.classList.remove('hold'))

    let revelou = false
    const io = new IntersectionObserver(
      (es) => {
        const vis = es[0]?.isIntersecting
        box.classList.toggle('off', !vis)
        if (vis && !revelou) {
          revelou = true
          box.classList.add('in')
          tRv = setTimeout(() => box.classList.remove('rv', 'in'), 1700)
        }
        if (vis && !box.classList.contains('run')) run()
      },
      { threshold: 0.4 },
    )
    io.observe(box)
    cleanups.push(() => io.disconnect())
    if (reduce) {
      box.classList.add('in')
    }
    set(0, true)

    const n = rows.length
    let last = -1
    let extra = 0
    let T = 0
    const pinOn = () => window.innerWidth >= 1024
    const measure = () => {
      if (!pinOn()) {
        trk.style.height = ''
        sec.style.top = ''
        extra = 0
        return
      }
      const vh = window.innerHeight
      let bot = 0
      for (const c of Array.from(sec.children) as HTMLElement[]) {
        if (c.matches('.xl, .xim')) bot = Math.max(bot, c.offsetTop + c.offsetHeight)
      }
      T = Math.min(0, Math.round(vh - bot - 24))
      extra = Math.round(n * Math.max(280, vh * 0.42))
      sec.style.top = `${T}px`
      trk.style.height = `${sec.offsetHeight + extra}px`
    }
    const update = () => {
      if (!pinOn() || !extra) return
      const s = T - trk.getBoundingClientRect().top
      const i = Math.max(0, Math.min(n - 1, Math.floor((s / extra) * n)))
      if (i !== last) {
        last = i
        if (performance.now() > lockT && i !== cur) set(i)
      }
    }
    const goto = (k: number) => {
      if (!pinOn() || !extra) return
      lockT = performance.now() + 900
      last = k
      const y = window.scrollY + trk.getBoundingClientRect().top - T + ((k + 0.5) / n) * extra
      window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' })
    }
    rows.forEach((r, k) => on(r, 'click', () => goto(k)))
    const remedir = () => {
      last = -1
      measure()
      update()
    }
    on(window, 'resize', remedir)
    on(window, 'load', measure)
    on(window, 'scroll', update)
    document.fonts?.ready.then(remedir)
    measure()
    update()

    return () => {
      for (const c of cleanups) c()
      clearTimeout(tRv)
      trk.style.height = ''
      sec.style.top = ''
    }
  }, [])

  return (
    <div className="xpt" ref={trilho}>
      <section className="xs cr xsp rt" ref={secao}>
        <div className={`eyebrow rvh ${rvEyebrow}`.trim()} style={D0} ref={eyebrow}>
          <svg className="sl" aria-hidden="true">
            <use href="#slash" />
          </svg>
          {rotulo}
        </div>
        <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} ref={titulo}>
          {LINHAS.map((t, i) => (
            <span className="ln" data-sp={i === 0 ? '1' : undefined} key={t}>
              <span style={linha(i)}>{t}</span>
            </span>
          ))}
        </h2>
        <p className={`xpar rvh ${rvP}`.trim()} style={D0} ref={p}>
          Every home is handed over with its spec sheets, appliance manuals and warranty information
          in one place, so you never have to hunt for a piece of paper. If something needs attention,
          you know who to call.
        </p>
        <div className={`xim ph rvh xmulti ${rvIm}`.trim()} style={D0} ref={im}>
          {IMAGENS.map((src, i) => (
            // biome-ignore lint/performance/noImgElement: reference markup
            <img className={i === 0 ? 'on' : undefined} src={src} alt="" key={src} />
          ))}
        </div>
        <div className="xl actgrp rvh rv run off" style={D0} ref={lista}>
          {ITENS.map(([n, t, d], i) => (
            <div className={i === 0 ? 'xr act' : 'xr'} tabIndex={0} key={n}>
              <span className="xtm" aria-hidden="true" />
              <em>{n}</em>
              <div>
                <b>{t}</b>
                <div className="xd">
                  <div>
                    <p>{d}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
