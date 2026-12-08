'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'

const DURATION = 900
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Section labels shuffle their letters and settle from left to right when they enter the screen. */
export function EyebrowScramble() {
  const pathname = usePathname()

  // biome-ignore lint/correctness/useExhaustiveDependencies: each route has its own labels
  useEffect(() => {
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) return
    const running = new Map<Text, { text: string; raf: number }>()

    const scramble = (el: Element) => {
      const node = el.lastChild
      if (!(node instanceof Text) || running.has(node)) return
      const text = node.data
      const start = performance.now()
      const state = { text, raf: 0 }
      running.set(node, state)
      const frame = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / DURATION))
        if (progress === 1) {
          node.data = text
          running.delete(node)
          return
        }
        node.data = [...text]
          .map((c, i) =>
            c === ' ' || i < progress * text.length
              ? c
              : LETTERS[Math.floor(Math.random() * LETTERS.length)],
          )
          .join('')
        state.raf = requestAnimationFrame(frame)
      }
      state.raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          scramble(e.target)
        }
      },
      { threshold: 0.6 },
    )
    for (const el of document.querySelectorAll('.page .eyebrow')) io.observe(el)

    return () => {
      io.disconnect()
      for (const [node, { text, raf }] of running) {
        cancelAnimationFrame(raf)
        node.data = text
      }
    }
  }, [pathname])

  return null
}
