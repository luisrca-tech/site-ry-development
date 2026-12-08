'use client'

import { type CSSProperties, useEffect, useRef } from 'react'
import { LightboxGroup } from '@/components/naranja/Lightbox'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './build.css'

const FOTOS = [
  '/assets/img/interior-4.jpg',
  '/assets/img/interior-1.jpg',
  '/assets/img/interior-2.jpg',
  '/assets/img/interior-3.jpg',
  '/assets/img/interior-4.jpg',
  '/assets/img/interior-1.jpg',
]
const ATRASOS = [200, 300, 0, 100, 200, 300]

const D = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

function Legenda() {
  return (
    <figcaption className="cap">
      <b>81 Hutton Street</b>
      <span>Residential</span>
    </figcaption>
  )
}

function Clone({ src }: { src: string }) {
  return (
    <figure className="fig2 rvh" data-clone="" aria-hidden="true">
      <div className="ph irv" data-lightbox="" role="presentation" tabIndex={-1}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" />
      </div>
      <Legenda />
    </figure>
  )
}

export function Build() {
  const secao = useRef<HTMLElement>(null)

  useEffect(() => {
    const sec = secao.current
    if (!sec) return
    const eyebrow = sec.querySelector<HTMLElement>(':scope > .eyebrow')
    const titulo = sec.querySelector<HTMLElement>(':scope > .ttl')
    const t = sec.querySelector<HTMLElement>(':scope > .track')
    if (!eyebrow || !titulo || !t) return

    const reduzido = prefereMenosMovimento()
    const temIO = 'IntersectionObserver' in window
    const timers: ReturnType<typeof setTimeout>[] = []
    const limpezas: (() => void)[] = []

    t.setAttribute('data-cursor', 'Drag')

    const originais = [...t.querySelectorAll<HTMLElement>('.fig2:not([data-clone])')]
    const revelaveis = [eyebrow, ...originais]
    const fotos = [...t.querySelectorAll<HTMLElement>('.fig2 .ph')]

    if (reduzido || !temIO) {
      for (const el of revelaveis) el.classList.add('in')
      titulo.classList.add('go', 'done')
      for (const p of fotos) p.classList.remove('irv')
    } else {
      const io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (!e.isIntersecting) continue
            const el = e.target as HTMLElement
            io.unobserve(el)
            el.classList.add('in')
            const dl = Number.parseFloat(el.style.getPropertyValue('--d')) || 0
            timers.push(
              setTimeout(() => {
                el.classList.remove('rv', 'in')
                el.style.removeProperty('--d')
              }, dl + 1700),
            )
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      )
      for (const el of revelaveis) io.observe(el)

      const ioTitulo = new IntersectionObserver(
        (es) => {
          if (!es[0]?.isIntersecting) return
          ioTitulo.disconnect()
          titulo.classList.add('go')
          timers.push(setTimeout(() => titulo.classList.add('done'), 2600))
        },
        { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
      )
      ioTitulo.observe(titulo)

      let pend = [...fotos]
      let k = 0
      const entrar = (el: HTMLElement) => {
        el.style.setProperty('--id', `${(k++ % 4) * 140}ms`)
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('iin')))
        timers.push(
          setTimeout(() => {
            el.classList.remove('irv', 'iin')
            el.style.removeProperty('--id')
          }, 3200),
        )
      }
      const varrer = () => {
        if (!pend.length) return
        const H = window.innerHeight
        const W = window.innerWidth
        pend = pend.filter((el) => {
          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) return true
          if (r.top < H * 0.9 && r.bottom > 0 && r.left < W * 0.96 && r.right > 0) {
            entrar(el)
            return false
          }
          return true
        })
      }
      const iv = setInterval(varrer, 250)
      window.addEventListener('scroll', varrer, { passive: true })
      window.addEventListener('resize', varrer)
      timers.push(setTimeout(varrer, 60))
      limpezas.push(() => {
        io.disconnect()
        ioTitulo.disconnect()
        clearInterval(iv)
        window.removeEventListener('scroll', varrer)
        window.removeEventListener('resize', varrer)
      })
    }

    // carrossel infinito: clones antes e depois, a posição fica sempre no conjunto do meio
    const padL = () => Number.parseFloat(getComputedStyle(t).paddingLeft) || 0
    const s0 = () => originais[0]!.offsetLeft
    const larguraConjunto = () =>
      (t.children[originais.length * 2] as HTMLElement).offsetLeft - originais[0]!.offsetLeft
    const envolver = () => {
      const w = larguraConjunto()
      const lo = s0() - padL()
      const x = t.scrollLeft
      let d = 0
      if (x < lo) d = w
      else if (x >= lo + w) d = -w
      if (d) t.scrollLeft = x + d
      return d
    }
    t.scrollLeft = s0() - padL()
    t.addEventListener('scroll', envolver, { passive: true })
    const semArrastoNativo = (e: Event) => e.preventDefault()
    t.addEventListener('dragstart', semArrastoNativo)

    let arrastando = false
    let travaY = 0
    let down = false
    let moveu = false
    let sx = 0
    let sl = 0
    let lx = 0
    let lt = 0
    let vel = 0
    let raf = 0
    const aoRolarJanela = () => {
      if (arrastando && Math.abs(window.scrollY - travaY) > 0.5)
        window.scrollTo({ top: travaY, behavior: 'instant' })
    }
    const aoRoda = (e: WheelEvent) => {
      if (arrastando) e.preventDefault()
    }
    const deslizar = () => {
      if (Math.abs(vel) < 0.04) return
      t.scrollLeft += vel * 16
      envolver()
      vel *= 0.94
      raf = requestAnimationFrame(deslizar)
    }
    const aoPressionar = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return
      down = true
      moveu = false
      sx = e.clientX
      sl = t.scrollLeft
      lx = e.clientX
      lt = performance.now()
      vel = 0
      cancelAnimationFrame(raf)
    }
    const aoMover = (e: PointerEvent) => {
      if (!down) return
      if (!moveu && Math.abs(e.clientX - sx) > 4) {
        moveu = true
        if (!arrastando) travaY = window.scrollY
        arrastando = true
        t.classList.add('drag')
        try {
          t.setPointerCapture(e.pointerId)
        } catch {}
      }
      if (!moveu) return
      const agora = performance.now()
      const dt = Math.max(1, agora - lt)
      vel = vel * 0.6 + ((lx - e.clientX) / dt) * 0.4
      lx = e.clientX
      lt = agora
      t.scrollLeft = sl - (e.clientX - sx)
      const d = envolver()
      if (d) sl += d
    }
    const aoSoltar = () => {
      if (!down) return
      down = false
      if (moveu) {
        arrastando = false
        t.classList.remove('drag')
        if (performance.now() - lt > 90) vel = 0
        raf = requestAnimationFrame(deslizar)
      }
    }
    const aoClicar = (e: MouseEvent) => {
      if (moveu) {
        e.preventDefault()
        e.stopPropagation()
        moveu = false
      }
    }
    t.addEventListener('pointerdown', aoPressionar)
    t.addEventListener('pointermove', aoMover)
    t.addEventListener('pointerup', aoSoltar)
    t.addEventListener('pointercancel', aoSoltar)
    window.addEventListener('pointerup', aoSoltar)
    t.addEventListener('click', aoClicar, true)
    window.addEventListener('scroll', aoRolarJanela, { passive: true })
    window.addEventListener('wheel', aoRoda, { passive: false })

    return () => {
      for (const x of timers) clearTimeout(x)
      for (const f of limpezas) f()
      cancelAnimationFrame(raf)
      t.removeEventListener('scroll', envolver)
      t.removeEventListener('dragstart', semArrastoNativo)
      t.removeEventListener('pointerdown', aoPressionar)
      t.removeEventListener('pointermove', aoMover)
      t.removeEventListener('pointerup', aoSoltar)
      t.removeEventListener('pointercancel', aoSoltar)
      window.removeEventListener('pointerup', aoSoltar)
      t.removeEventListener('click', aoClicar, true)
      window.removeEventListener('scroll', aoRolarJanela)
      window.removeEventListener('wheel', aoRoda)
    }
  }, [])

  return (
    <section className="build3 buildH" ref={secao}>
      <div className="eyebrow rvh rv" style={D(0)}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        Follow the build
      </div>
      <h2 className="t48 ttl sp">
        <span className="ln" data-sp="1">
          <span style={linha(0)}>We have beautiful</span>
        </span>{' '}
        <span className="ln" data-sp="1">
          <span style={linha(1)}>renders. And we execute</span>
        </span>{' '}
        <span className="ln">
          <span style={linha(2)}>beautiful homes.</span>
        </span>
      </h2>
      <LightboxGroup className="track t2 s3" rotulo="Follow the build">
        {FOTOS.map((src, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static list
          <Clone src={src} key={`a${i}`} />
        ))}
        {FOTOS.map((src, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static list
          <figure className="fig2 rvh rv" style={D(ATRASOS[i] ?? 0)} key={`o${i}`}>
            <div
              className="ph irv"
              data-lightbox=""
              aria-label="81 Hutton Street, Residential"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" />
            </div>
            <Legenda />
          </figure>
        ))}
        {FOTOS.map((src, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static list
          <Clone src={src} key={`b${i}`} />
        ))}
      </LightboxGroup>
    </section>
  )
}
