'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './look2.css'

const D0 = { '--d': '0ms' } as CSSProperties
const linha = (i: number) => ({ '--i': i }) as CSSProperties

const CAMPOS = [
  { chave: 'who', sufixo: '', opcoes: ['Buying a Home', 'Investing', 'A broker'] },
  { chave: 'beds', sufixo: '', opcoes: ['4 Bedrooms', '3 Bedrooms', '2 Bedrooms'] },
  { chave: 'when', sufixo: '.', opcoes: ['6 Months', 'A year', 'No Rush'] },
] as const

type Chave = (typeof CAMPOS)[number]['chave']

const INICIAL: Record<Chave, string> = {
  who: 'buying a home',
  beds: '4 bedrooms',
  when: '6 months.',
}

const PADRAO: Record<Chave, string> = { who: 'Buying a Home', beds: '4 Bedrooms', when: '6 Months' }

const Seta = () => (
  <svg viewBox="0 0 48 32">
    <path d="M2 16h42M31 4l13 12-13 12" fill="none" stroke="currentColor" strokeWidth="4.5" />
  </svg>
)

export function Look2() {
  const eyebrow = useRef<HTMLDivElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const email = useRef<HTMLInputElement>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [aberto, setAberto] = useState<Chave | null>(null)
  const [rotulo, setRotulo] = useState<Record<Chave, string>>(INICIAL)
  const [valor, setValor] = useState<Partial<Record<Chave, string>>>({})
  const [sel, setSel] = useState<Record<Chave, string>>(PADRAO)

  useEffect(() => {
    const el = eyebrow.current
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
        t = setTimeout(() => setFase(''), 1700)
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const el = titulo.current
    if (!el) return
    if (prefereMenosMovimento() || !('IntersectionObserver' in window)) {
      setGo(true)
      setDone(true)
      return
    }
    let t: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        setGo(true)
        t = setTimeout(() => setDone(true), 2600)
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const fechar = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('.look2 .dd')) return
      setAberto(null)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(null)
    }
    document.addEventListener('click', fechar)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('click', fechar)
      document.removeEventListener('keydown', tecla)
    }
  }, [])

  function escolher(chave: Chave, sufixo: string, opcao: string, botao: HTMLElement | null) {
    setRotulo((r) => ({ ...r, [chave]: opcao + sufixo }))
    setValor((v) => ({ ...v, [chave]: opcao }))
    setSel((s) => ({ ...s, [chave]: opcao }))
    setAberto(null)
    botao?.focus()
  }

  function dropdown(i: number) {
    const c = CAMPOS[i]
    const open = aberto === c.chave
    const alternar = () => setAberto(open ? null : c.chave)
    return (
      <span className={`dd${open ? ' open' : ''}`} data-key={c.chave} data-suffix={c.sufixo || undefined} data-val={valor[c.chave]}>
        <u
          data-cursor="Choose"
          tabIndex={0}
          role="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation()
            alternar()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              alternar()
            }
          }}
        >
          {rotulo[c.chave]}
        </u>
        <ul role="listbox">
          {c.opcoes.map((o) => (
            <li
              key={o}
              tabIndex={0}
              role="option"
              aria-selected={sel[c.chave] === o}
              onClick={(e) => {
                e.stopPropagation()
                const u = e.currentTarget.parentElement?.previousElementSibling as HTMLElement | null
                escolher(c.chave, c.sufixo, o, u)
              }}
              onKeyDown={(e) => {
                const li = e.currentTarget
                const u = li.parentElement?.previousElementSibling as HTMLElement | null
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  escolher(c.chave, c.sufixo, o, u)
                } else if (e.key === 'ArrowDown' && li.nextElementSibling) {
                  e.preventDefault()
                  ;(li.nextElementSibling as HTMLElement).focus()
                } else if (e.key === 'ArrowUp' && li.previousElementSibling) {
                  e.preventDefault()
                  ;(li.previousElementSibling as HTMLElement).focus()
                } else if (e.key === 'Escape') {
                  setAberto(null)
                  u?.focus()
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

  function aoClicar(e: React.MouseEvent<HTMLAnchorElement>) {
    const v = (k: Chave) => valor[k] || PADRAO[k]
    const endereco = email.current?.value.trim() ?? ''
    const corpo = `I’m ${v('who')} and looking for ${v('beds')} within ${v('when')}.\n\nMy email: ${endereco}`
    if (endereco && email.current?.checkValidity()) {
      e.preventDefault()
      const a = e.currentTarget
      void fetch('/api/forms/portfolio-cta', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: endereco, mensagem: corpo }),
      })
        .then((r) => {
          if (r.ok && email.current) email.current.value = ''
        })
        .catch(() => {})
      a.blur()
      return
    }
    e.currentTarget.href = `mailto:hello@ry.development?subject=${encodeURIComponent('First look')}&body=${encodeURIComponent(corpo)}`
  }

  return (
    <section className="look2 cream ctaink cta-c">
      <div className={`eyebrow ${fase} rvh`.replace(/\s+/g, ' ').trim()} style={D0} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        First Look
      </div>
      <h2 className={`ttl sp${go ? ' go' : ''}${done ? ' done' : ''}`} data-lines="inline" ref={titulo}>
        <span className="ln" data-sp="1">
          <span style={linha(0)}>
            I’m {dropdown(0)} and
          </span>
        </span>{' '}
        <span className="ln" data-sp="1">
          <span style={linha(1)}>looking for {dropdown(1)}</span>
        </span>{' '}
        <span className="ln" data-sp="1">
          <span style={linha(2)}>
            within {dropdown(2)} Send it
          </span>
        </span>{' '}
        <span className="ln">
          <span style={linha(3)}>
            to{' '}
            <input
              className="mail"
              type="email"
              name="email"
              placeholder="your email."
              aria-label="Your email"
              autoComplete="email"
              ref={email}
            />{' '}
            <a className="cta" href="mailto:hello@ry.development" onClick={aoClicar}>
              Let’s talk
              <span className="arw" aria-hidden="true">
                <Seta />
                <Seta />
              </span>
            </a>
          </span>
        </span>
      </h2>
    </section>
  )
}
