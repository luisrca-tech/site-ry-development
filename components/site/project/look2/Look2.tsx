'use client'

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react'
import { SiteForm } from '@/components/naranja/SiteForm'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './look2.css'

const vars = (o: Record<string, string | number>) => o as CSSProperties
const ROTULO = 'First Look'
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const SETA = (
  <svg viewBox="0 0 48 32">
    <path d="M2 16h42M31 4l13 12-13 12" fill="none" stroke="currentColor" strokeWidth="4.5" />
  </svg>
)

type Opcao = { chave: string; sufixo?: string; opcoes: string[] }

const WHO: Opcao = { chave: 'who', opcoes: ['Buying a Home', 'Investing', 'A broker'] }
const BEDS: Opcao = { chave: 'beds', opcoes: ['4 Bedrooms', '3 Bedrooms', '2 Bedrooms'] }
const WHEN: Opcao = { chave: 'when', sufixo: '.', opcoes: ['6 Months', 'A year', 'No Rush'] }

function Dd({
  def,
  aberto,
  setAberto,
  valor,
  setValor,
}: {
  def: Opcao
  aberto: string | null
  setAberto: (k: string | null) => void
  valor: string
  setValor: (v: string) => void
}) {
  const u = useRef<HTMLElement>(null)
  const open = aberto === def.chave
  const suf = def.sufixo ?? ''
  return (
    <span className={`dd${open ? ' open' : ''}`} data-key={def.chave} {...(suf ? { 'data-suffix': suf } : {})}>
      <u
        ref={u}
        data-cursor="Choose"
        tabIndex={0}
        role="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          setAberto(open ? null : def.chave)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setAberto(open ? null : def.chave)
          }
        }}
      >
        {valor}
        {suf}
      </u>
      <ul role="listbox">
        {def.opcoes.map((o) => (
          <li
            key={o}
            tabIndex={0}
            role="option"
            aria-selected={o === valor}
            onClick={(e) => {
              e.stopPropagation()
              setValor(o)
              setAberto(null)
              u.current?.focus()
            }}
            onKeyDown={(e) => {
              const li = e.currentTarget
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setValor(o)
                setAberto(null)
                u.current?.focus()
              } else if (e.key === 'ArrowDown' && li.nextElementSibling) {
                e.preventDefault()
                ;(li.nextElementSibling as HTMLElement).focus()
              } else if (e.key === 'ArrowUp' && li.previousElementSibling) {
                e.preventDefault()
                ;(li.previousElementSibling as HTMLElement).focus()
              } else if (e.key === 'Escape') {
                setAberto(null)
                u.current?.focus()
              }
            }}
          >
            {o}
          </li>
        ))}
      </ul>
    </span>
  )
}

export function Look2() {
  const titulo = useRef<HTMLHeadingElement | null>(null)
  const eyebrow = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [rv, setRv] = useState<'rv' | 'rv in' | ''>('rv')
  const [rotulo, setRotulo] = useState(ROTULO)
  const [aberto, setAberto] = useState<string | null>(null)
  const [who, setWho] = useState(WHO.opcoes[0])
  const [beds, setBeds] = useState(BEDS.opcoes[0])
  const [when, setWhen] = useState(WHEN.opcoes[0])

  useEffect(() => {
    const t = titulo.current
    const e = eyebrow.current
    if (!t || !e) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setGo(true)
      setDone(true)
      setRv('')
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setGo(true)
        timers.push(setTimeout(() => setDone(true), 2600))
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(t)
    const io2 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io2.disconnect()
        setRv('rv in')
        timers.push(setTimeout(() => setRv(''), 1700))
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io2.observe(e)
    const io3 = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io3.disconnect()
        const t0 = performance.now()
        const f = (now: number) => {
          const p = Math.min(1, (now - t0) / 900)
          let out = ''
          for (let i = 0; i < ROTULO.length; i++) {
            out +=
              ROTULO[i] === ' ' || i < p * ROTULO.length
                ? ROTULO[i]
                : LETRAS[Math.floor(Math.random() * 26)]
          }
          setRotulo(p < 1 ? out : ROTULO)
          if (p < 1) raf = requestAnimationFrame(f)
        }
        f(t0)
      },
      { threshold: 0.6 },
    )
    io3.observe(e)
    return () => {
      io.disconnect()
      io2.disconnect()
      io3.disconnect()
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
    }
  }, [])

  useEffect(() => {
    const fechar = () => setAberto(null)
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(null)
    }
    document.addEventListener('click', fechar)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('click', fechar)
      document.removeEventListener('keydown', esc)
    }
  }, [])

  const enviar = (e: FormEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    e.currentTarget.closest('form')?.requestSubmit()
  }

  const dd = (def: Opcao, valor: string, setValor: (v: string) => void) => (
    <Dd def={def} aberto={aberto} setAberto={setAberto} valor={valor} setValor={setValor} />
  )

  return (
    <section className="look2 cream ctaink cta-c cta-dk">
      <div className={`eyebrow rvh ${rv}`.trim()} style={vars({ '--d': '0ms' })} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {rotulo}
      </div>
      <SiteForm formId="first-look" className="look2-form" botao="Send">
        <input type="hidden" name="mensagem" value={`I’m ${who} and looking for ${beds} within ${when}.`} />
        <h2 className={`ttl sp${go ? ' go' : ''}${done ? ' done' : ''}`} data-lines="inline" ref={titulo}>
          <span className="ln" data-sp="1">
            <span style={vars({ '--i': 0 })}>
              I’m {dd(WHO, who, setWho)} and
            </span>
          </span>{' '}
          <span className="ln" data-sp="1">
            <span style={vars({ '--i': 1 })}>looking for {dd(BEDS, beds, setBeds)}</span>
          </span>{' '}
          <span className="ln" data-sp="1">
            <span style={vars({ '--i': 2 })}>within {dd(WHEN, when, setWhen)} Send it</span>
          </span>{' '}
          <span className="ln">
            <span style={vars({ '--i': 3 })}>
              to{' '}
              <input
                className="mail"
                type="email"
                name="email"
                placeholder="your email."
                aria-label="Your email"
                autoComplete="email"
              />{' '}
              <a className="cta" href="mailto:hello@ry.development" onClick={enviar}>
                Let’s talk
                <span className="arw" aria-hidden="true">
                  {SETA}
                  {SETA}
                </span>
              </a>
            </span>
          </span>
        </h2>
      </SiteForm>
    </section>
  )
}
