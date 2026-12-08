'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './stack.css'

const IMAGENS = [
  '/assets/img/home-1.jpg',
  '/assets/img/home-3.jpg',
  '/assets/img/home-2.jpg',
  '/assets/img/home-1.jpg',
  '/assets/img/home-3.jpg',
  '/assets/img/home-2.jpg',
]

const PROJETOS = [
  '127 Congress Street',
  '14-16 Oakland Ave',
  '361 Central Ave',
  'Project 04',
  'Project 05',
  'Project 06',
]

const DESCRICOES = [
  'Four duplex residences behind a full-height window wall, each with its own private roof deck. There are 4 residences in total, with 3–4 bed duplex layouts, and delivery is set for Spring 2027.',
  'A corner building with deep bay windows and a shared garden. Homes are laid out around the coat closet first, the view second.',
  'Our next building is already on paper. Join the list and see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
]

const PILARES: [string, string][] = [
  ['Think ahead', 'Solve it on paper, not on site.'],
  ['Touch everything', 'See it before we choose it.'],
  ['Set the standard', 'Then raise it.'],
  ['Say it straight', 'Honest answers, including the hard ones.'],
]

const atraso = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/* reveal on scroll: .rv -> .rv.in, then both classes leave */
function useRevelar<T extends HTMLElement>(
  threshold = 0.12,
  margem = '0px 0px -6% 0px',
  atrasoMs = 0,
) {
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
        t = setTimeout(() => setFase(''), atrasoMs + 1700)
      },
      { threshold, rootMargin: margem },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [threshold, margem, atrasoMs])
  return [ref, fase] as const
}

function Eyebrow({ children }: { children: ReactNode }) {
  const [ref, fase] = useRevelar<HTMLDivElement>()
  return (
    <div className={`eyebrow rvh ${fase}`.trim()} style={atraso(0)} ref={ref}>
      <svg className="sl" aria-hidden="true">
        <use href="#slash" />
      </svg>
      {children}
    </div>
  )
}

function Linha({
  i,
  ativa,
  aoAtivar,
}: {
  i: number
  ativa: boolean
  aoAtivar: (i: number) => void
}) {
  const d = (i % 4) * 100
  const ld = (i % 5) * 90
  const [ref, fase] = useRevelar<HTMLAnchorElement>(0.12, '0px 0px -6% 0px', d)
  const [pendente, setPendente] = useState(true)
  const [desenhar, setDesenhar] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setPendente(false)
      return
    }
    let t: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setDesenhar(true)
        t = setTimeout(() => setPendente(false), 1300 + ld + 120)
      },
      { threshold: 0.1, rootMargin: '0px 0px -4% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [ref, ld])

  const estilo: CSSProperties = {
    ...atraso(d),
    ...(pendente ? { position: 'relative', borderBottomColor: 'transparent' } : null),
  }
  return (
    <a
      className={`rrow ai rvh${ativa ? ' act' : ''} ${fase}`.trim()}
      href="#"
      data-cursor="View Project"
      data-i={i}
      style={estilo}
      ref={ref}
      onClick={(e) => e.preventDefault()}
      onMouseEnter={() => aoAtivar(i)}
      onFocus={() => aoAtivar(i)}
    >
      {PROJETOS[i]}
      {pendente && (
        <i
          className={`rln b${desenhar ? ' in' : ''}`}
          style={{ '--lc': 'rgba(31, 18, 2, 0.12)', '--ld': `${ld}ms` } as CSSProperties}
        />
      )}
    </a>
  )
}

function Lancamentos() {
  const [ativo, setAtivo] = useState(0)
  return (
    <section className="rel3 homes3 relH" style={{ top: 0 }}>
      <Eyebrow>New homes, now releasing</Eyebrow>
      <div className="rlist actgrp" id="rel">
        {PROJETOS.map((p, i) => (
          <Linha key={p} i={i} ativa={ativo === i} aoAtivar={setAtivo} />
        ))}
      </div>
      <a
        className="rpic ph"
        href="#"
        data-cursor="View Project"
        aria-label="View project"
        onClick={(e) => e.preventDefault()}
      >
        {IMAGENS.map((src, i) => (
          <span key={i} className={`ph${ativo === i ? ' on' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" />
          </span>
        ))}
      </a>
      <div className="rdesc">
        {DESCRICOES.map((t, i) => (
          <p key={i} className={ativo === i ? 'on' : undefined}>
            {t}
          </p>
        ))}
      </div>
    </section>
  )
}

function Citacao() {
  const [ref, fase] = useRevelar<HTMLParagraphElement>()
  return (
    <p className={`pq rvh ${fase}`.trim()} style={atraso(0)} ref={ref}>
      “We waited a year for their next building instead of buying something else. We’d do it again.”
    </p>
  )
}

function Pilar({
  i,
  ativo,
  aoAtivar,
}: {
  i: number
  ativo: boolean
  aoAtivar: (i: number) => void
}) {
  const [titulo, texto] = PILARES[i]
  return (
    <span
      className={`pr ai${ativo ? ' act' : ''}`}
      style={{ '--i': i } as CSSProperties}
      onMouseEnter={() => aoAtivar(i)}
      onClick={() => aoAtivar(i)}
    >
      <b>
        <span>{titulo}</span>
      </b>
      <small>
        <span>{texto}</span>
      </small>
    </span>
  )
}

const PILLAR_INTERVAL = 2800
/* the last line finishes rising before the first change */
const PILLAR_ENTRANCE = 1600

/* The lines rise one after the other, then take turns by themselves; the mouse takes over. */
function usePillars() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [entered, setEntered] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setEntered(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(Boolean(e?.isIntersecting))
        if (e?.isIntersecting) setEntered(true)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || hovered) return
    let timer: ReturnType<typeof setTimeout>
    const next = () => {
      setActive((i) => (i + 1) % PILARES.length)
      timer = setTimeout(next, PILLAR_INTERVAL)
    }
    timer = setTimeout(next, PILLAR_ENTRANCE + PILLAR_INTERVAL / 2)
    return () => clearTimeout(timer)
  }, [visible, hovered])

  return { ref, active, setActive, entered, setHovered }
}

function Pilares() {
  const { ref, active, setActive, entered, setHovered } = usePillars()
  return (
    <section className="pil3 pilH">
      <div className="pqrule" />
      <Citacao />
      <Eyebrow>Yes, we thought about where the Christmas tree goes.</Eyebrow>
      <div
        className={`pils2 actgrp${entered ? ' entered' : ''}`}
        ref={ref}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {PILARES.map(([titulo], i) => (
          <Pilar key={titulo} i={i} ativo={active === i} aoAtivar={setActive} />
        ))}
      </div>
    </section>
  )
}

export function Stack() {
  return (
    <div className="stack">
      <Lancamentos />
      <Pilares />
      <noscript>
        <style>{'.stack .rv{opacity:1;transform:none}.pilH .pr b>span{transform:none}'}</style>
      </noscript>
    </div>
  )
}
