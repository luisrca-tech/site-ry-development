'use client'

import { useEffect, useRef } from 'react'
import './fullimg.css'

const K = 0.15
const MAX = 25

export function Fullimg() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const img = el.querySelector('img')
    if (!img) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const py = Math.max(-MAX, Math.min(MAX, (vh / 2 - (r.top + r.height / 2)) * K))
      img.style.setProperty('--py', py.toFixed(1) + 'px')
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="fullimg ph" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/img/fullimg-new.jpg" alt="" />
    </div>
  )
}
