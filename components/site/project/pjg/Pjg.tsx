'use client'

import { useEffect, useRef } from 'react'
import { LightboxGroup } from '@/components/naranja/Lightbox'
import './pjg.css'

const N = 3
const MID = 2
const SLIDES: { src: string; clone: boolean }[] = [
  ...['home-3', 'home-1', 'home-2', 'home-2', 'home-1', 'home-3'].map((s) => ({ src: s, clone: true })),
  ...['home-2', 'home-1', 'home-3'].map((s) => ({ src: s, clone: false })),
  ...['home-2', 'home-1', 'home-3', 'home-2', 'home-1', 'home-3'].map((s) => ({ src: s, clone: true })),
]

export function Pjg() {
  const trRef = useRef<HTMLDivElement>(null)
  const cntRef = useRef<HTMLSpanElement>(null)
  const prevRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const trilho = trRef.current
    if (!trilho) return
    const tr: HTMLDivElement = trilho
    const cnt = cntRef.current
    const prev = prevRef.current
    const next = nextRef.current
    const n = N
    const slides = [...tr.children] as HTMLElement[]
    const total = slides.length
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const left = (i: number) =>
      slides[i].getBoundingClientRect().left - tr.getBoundingClientRect().left + tr.scrollLeft
    const pos = (i: number) => left(i) - (tr.clientWidth - slides[i].offsetWidth) / 2
    const step = () => left(1) - left(0)
    const idxAt = (x: number) =>
      Math.max(0, Math.min(total - 1, Math.round((x - pos(0)) / step())))
    const cur = () => idxAt(tr.scrollLeft)
    const pad = (i: number) => (i < 10 ? '0' : '') + i
    const logical = (i: number) => ((i % n) + n) % n
    const ui = () => {
      if (cnt) cnt.textContent = `${pad(logical(cur()) + 1)}/${pad(n)}`
    }

    let raf = 0
    let animating = false
    let snapType = ''
    let timer = 0
    let down = false
    let tgt: number | null = null

    const cancel = () => {
      cancelAnimationFrame(raf)
      if (animating) {
        animating = false
        tr.style.scrollSnapType = snapType
      }
    }
    const jump = (i: number) => {
      cancel()
      tr.scrollLeft = pos(i)
    }
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
    const easeOut = (t: number) => 1 - (1 - t) ** 4
    const settleSoon = () => {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 160)
    }
    const animTo = (x: number, dur: number, fn?: (t: number) => number) => {
      cancel()
      if (reduce || Math.abs(x - tr.scrollLeft) < 1) {
        tr.scrollLeft = x
        settleSoon()
        return
      }
      animating = true
      snapType = tr.style.scrollSnapType
      tr.style.scrollSnapType = 'none'
      const x0 = tr.scrollLeft
      const t0 = performance.now()
      const f = (now: number): void => {
        const t = Math.min(1, (now - t0) / dur)
        tr.scrollLeft = x0 + (x - x0) * (fn || ease)(t)
        if (t < 1) raf = requestAnimationFrame(f)
        else {
          animating = false
          tr.style.scrollSnapType = snapType
          settleSoon()
        }
      }
      f(t0)
    }
    const goTo = (i: number) => {
      tgt = i
      animTo(pos(i), 900)
    }
    function settle(): void {
      timer = 0
      if (down || animating) return
      tgt = null
      const i = cur()
      const off = pos(i) - tr.scrollLeft
      if (Math.abs(off) > 1.5) {
        animTo(pos(i), 600, easeOut)
        return
      }
      const t = MID * n + logical(i)
      if (i !== t) jump(t)
      ui()
    }
    const move = (d: number) => goTo((tgt !== null ? tgt : cur()) + d)

    const onScroll = () => {
      ui()
      if (!animating) settleSoon()
    }
    const onPrev = () => move(-1)
    const onNext = () => move(1)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        move(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        move(-1)
      }
    }

    let sx = 0
    let sl = 0
    let lx = 0
    let lt = 0
    let vel = 0
    let moved = false
    let swallow = false
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      cancel()
      down = true
      moved = false
      swallow = false
      tgt = null
      sx = lx = e.clientX
      sl = tr.scrollLeft
      lt = performance.now()
      vel = 0
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      if (!moved && Math.abs(e.clientX - sx) > 4) {
        moved = true
        swallow = true
        tr.classList.add('drag')
        try {
          tr.setPointerCapture(e.pointerId)
        } catch {}
      }
      if (!moved) return
      const now = performance.now()
      const dt = Math.max(1, now - lt)
      vel = vel * 0.6 + ((lx - e.clientX) / dt) * 0.4
      lx = e.clientX
      lt = now
      tr.scrollLeft = sl - (e.clientX - sx)
    }
    const up = () => {
      if (!down) return
      down = false
      tr.classList.remove('drag')
      if (!moved) return
      if (performance.now() - lt > 90) vel = 0
      const c = cur()
      let t = idxAt(tr.scrollLeft + vel * 220)
      t = Math.max(c - 2, Math.min(c + 2, t))
      tgt = t
      animTo(pos(t), 950, easeOut)
    }
    const onClick = (e: MouseEvent) => {
      if (!swallow) return
      swallow = false
      e.preventDefault()
      e.stopPropagation()
    }
    const onDrag = (e: Event) => e.preventDefault()
    const onResize = () => {
      jump(MID * n + logical(cur()))
      ui()
    }
    const onLoad = () => {
      jump(MID * n + logical(cur()))
      ui()
    }

    tr.addEventListener('scroll', onScroll, { passive: true })
    prev?.addEventListener('click', onPrev)
    next?.addEventListener('click', onNext)
    tr.addEventListener('keydown', onKey)
    tr.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    tr.addEventListener('click', onClick, true)
    tr.addEventListener('dragstart', onDrag)
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onLoad)
    jump(MID * n)
    ui()

    return () => {
      cancel()
      clearTimeout(timer)
      tr.removeEventListener('scroll', onScroll)
      prev?.removeEventListener('click', onPrev)
      next?.removeEventListener('click', onNext)
      tr.removeEventListener('keydown', onKey)
      tr.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      tr.removeEventListener('click', onClick, true)
      tr.removeEventListener('dragstart', onDrag)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  return (
    <section className="pjg" aria-label="Project gallery">
      <LightboxGroup rotulo="Project gallery">
        <div className="pjtr" tabIndex={0} ref={trRef}>
          {SLIDES.map((s, i) => (
            <figure
              // biome-ignore lint/suspicious/noArrayIndexKey: static list
              key={i}
              className={s.clone ? 'pjs cl' : 'pjs'}
              data-cursor="Drag"
              data-lightbox=""
              data-lightbox-src={`/assets/img/${s.src}.jpg`}
              aria-hidden={s.clone ? true : undefined}
              tabIndex={s.clone ? -1 : undefined}
            >
              <div className="ph">
                <img src={`/assets/img/${s.src}.jpg`} alt="" />
              </div>
            </figure>
          ))}
        </div>
      </LightboxGroup>
      <div className="pjbar">
        <div className="pjar">
          <button type="button" className="pjprev" aria-label="Previous image" ref={prevRef}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" />
            </svg>
          </button>
          <button type="button" className="pjnext" aria-label="Next image" ref={nextRef}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M4 13h12.17l-5.59 5.59L12 20l8-8-8-8-1.41 1.41L16.17 11H4v2z" fill="currentColor" />
            </svg>
          </button>
        </div>
        <span className="pjc" ref={cntRef}>
          01/03
        </span>
      </div>
    </section>
  )
}
