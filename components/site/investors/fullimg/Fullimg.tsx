'use client'

import { useEffect, useRef } from 'react'
import './fullimg.css'

export function Fullimg() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const f = ref.current
    if (!f) return
    // a referência só inicia o fxdrift quando o script mostra a página
    const img = f.querySelector('img')
    if (img) {
      img.style.animation = 'none'
      void img.offsetWidth
      img.style.animation = ''
    }
    const onScroll = () => {
      const r = f.getBoundingClientRect()
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return
      const lim = r.height * 0.08
      const py = (r.top + r.height / 2 - window.innerHeight / 2) * -0.15
      f.style.setProperty('--py', Math.max(-lim, Math.min(lim, py)) + 'px')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fullimg ph" ref={ref}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/img/fullimg-new.jpg" alt="" />
    </div>
  )
}
