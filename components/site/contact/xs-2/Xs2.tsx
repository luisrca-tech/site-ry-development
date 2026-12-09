'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import '../xs/xs.css'
import './xs-2.css'

const EYEBROW = 'Office'

export function Xs2() {
  const eyebrow = useRef<HTMLDivElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  const [texto, setTexto] = useState(EYEBROW)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const el = eyebrow.current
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

  useEffect(() => {
    const el = eyebrow.current
    if (!el || prefereMenosMovimento() || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        const f = (t: number) => {
          const p = Math.min(1, (t - t0) / 900)
          let out = ''
          for (let i = 0; i < EYEBROW.length; i++) {
            const c = EYEBROW[i]
            out += c === ' ' || i < p * EYEBROW.length ? c : A[Math.floor(Math.random() * 26)]
          }
          setTexto(p < 1 ? out : EYEBROW)
          if (p < 1) raf = requestAnimationFrame(f)
        }
        raf = requestAnimationFrame(f)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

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
    <section className="xs dk xct xoff" aria-labelledby="of-h">
      <div className={`eyebrow ${fase} rvh`.replace(/\s+/g, ' ').trim()} style={{ '--d': '0ms' } as CSSProperties} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {texto}
      </div>
      <div className="xcc">
        <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} id="of-h" ref={titulo}>
          <span className="ln">
            <span style={{ '--i': 0 } as CSSProperties}>Jersey City</span>
          </span>
        </h2>
        <div className="ocols">
          <div>
            <p>
              <a href="mailto:contact@rydev.com">contact@rydev.com</a>
            </p>
            <p>15 Central Ave, Suite 202</p>
            <p>Jersey City, New Jersey</p>
            <p>07306, USA</p>
          </div>
        </div>
      </div>
    </section>
  )
}
