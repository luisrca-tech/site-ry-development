'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './rel3.css'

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

const atraso = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function useRevelar<T extends HTMLElement>(atrasoMs = 0) {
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
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [atrasoMs])
  return [ref, fase] as const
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
  const [ref, fase] = useRevelar<HTMLAnchorElement>(d)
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
      href="/project"
      data-cursor="View Project"
      data-i={i}
      style={estilo}
      ref={ref}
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

export function Rel3() {
  const [ativo, setAtivo] = useState(0)
  const [eyebrow, faseEyebrow] = useRevelar<HTMLDivElement>()
  return (
    <section className="rel3 homes3 relH xrel">
      <div className={`eyebrow rvh ${faseEyebrow}`.trim()} style={atraso(0)} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        New homes, now releasing
      </div>
      <div className="rlist actgrp" id="rel">
        {PROJETOS.map((p, i) => (
          <Linha key={p} i={i} ativa={ativo === i} aoAtivar={setAtivo} />
        ))}
      </div>
      <a className="rpic ph" href="/project" data-cursor="View Project" aria-label="View project">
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
