'use client'

import { useEffect, useRef } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'

const FOLLOW = 0.35
const INTERACTIVE = 'a, button, [role="button"], [role="option"]'
const OFFSCREEN = { transform: 'translate3d(-100px, -100px, 0)' }

/** True when the surface under `el` is a dark color. A picture counts as light, as in the HTML. */
function onDark(el: Element | null): boolean {
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    if (n.matches('img, video, svg, canvas, .ph, .im')) return false
    const [r = 0, g = 0, b = 0, a = 1] = (
      getComputedStyle(n).backgroundColor.match(/[\d.]+/g) ?? []
    ).map(Number)
    if (a > 0.5) return 0.299 * r + 0.587 * g + 0.114 * b < 128
  }
  return false
}

/**
 * The dot replaces the system cursor on devices with a mouse: it follows the pointer, grows over
 * what can be clicked and shows the `data-cursor` label. The system cursor only goes away after
 * the first move, when the dot has a position, and stays with reduced motion.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const d = dot.current
    const l = label.current
    const text = l?.querySelector('.cl')
    if (!d || !l || !text) return
    if (prefereMenosMovimento()) return
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return

    const html = document.documentElement
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let started = false

    const follow = () => {
      x += (tx - x) * FOLLOW
      y += (ty - y) * FOLLOW
      const done = Math.abs(tx - x) + Math.abs(ty - y) < 0.1
      if (done) {
        x = tx
        y = ty
      }
      d.style.transform = l.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = done ? 0 : requestAnimationFrame(follow)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      tx = e.clientX
      ty = e.clientY
      if (!started) {
        started = true
        x = tx
        y = ty
        html.classList.add('has-cursor')
      }
      d.classList.remove('hide')
      l.classList.remove('hide')
      if (!raf) raf = requestAnimationFrame(follow)
    }
    const leave = () => {
      d.classList.add('hide')
      l.classList.add('hide')
    }
    const over = (e: PointerEvent) => {
      const target = e.target as Element
      const labelled = target.closest('[data-cursor]')
      const inDialog = target.closest('[role="dialog"]')
      d.classList.toggle('press', !labelled && Boolean(target.closest(INTERACTIVE)))
      l.classList.toggle('view', Boolean(labelled) && !inDialog)
      if (!labelled) return
      text.textContent = labelled.getAttribute('data-cursor')
      l.classList.toggle('ondk', onDark(target))
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over)
    html.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      html.removeEventListener('pointerleave', leave)
      html.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div className="cursor" aria-hidden="true" ref={dot} style={OFFSCREEN}>
        <span className="cd" />
      </div>
      <div className="cursor cw" aria-hidden="true" ref={label} style={OFFSCREEN}>
        <span className="cl" />
      </div>
    </>
  )
}
