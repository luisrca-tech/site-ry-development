'use client'

import { useEffect, useRef } from 'react'
import './fullimg.css'

const K = 0.15
const MAX = 0.08

export function Fullimg() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < -100 || r.top > vh + 100) return
      const lim = r.height * MAX
      const py = (r.top + r.height / 2 - vh / 2) * -K
      el.style.setProperty('--py', Math.max(-lim, Math.min(lim, py)) + 'px')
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
