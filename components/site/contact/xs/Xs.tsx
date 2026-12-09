'use client'

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react'
import { prefereMenosMovimento } from '@/components/naranja/movimento'
import './xs.css'

const ASSUNTOS = ['Buying a Home', 'Investing', 'I’m a broker', 'Something else']
const ENVIAR = Array.from('Send')
const EYEBROW = 'Message us'

const vi = (i: number) => ({ '--i': i }) as CSSProperties

export function Xs() {
  const eyebrow = useRef<HTMLDivElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const select = useRef<HTMLDivElement>(null)
  const botaoSel = useRef<HTMLButtonElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const [fase, setFase] = useState<'rv' | 'rv in' | ''>('rv')
  const [texto, setTexto] = useState(EYEBROW)
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [aberto, setAberto] = useState(false)
  const [escolhido, setEscolhido] = useState('')
  const [erros, setErros] = useState<Record<string, boolean>>({})
  const [msg, setMsg] = useState<{ t: string; bad: boolean }>({ t: '', bad: false })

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
    const el = eyebrow.current
    if (!el || prefereMenosMovimento() || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        if (!es[0]?.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        const f = (t: number) => {
          const p = Math.min(1, (t - t0) / 900)
          let out = ''
          for (let i = 0; i < EYEBROW.length; i++) {
            const c = EYEBROW[i]
            out += c === ' ' || i < p * EYEBROW.length ? c : A[Math.floor(Math.random() * 26)]
          }
          setTexto(p < 1 ? out : EYEBROW)
          if (p < 1) raf = requestAnimationFrame(f)
        }
        raf = requestAnimationFrame(f)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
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
    const fora = (e: MouseEvent) => {
      if (!select.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('click', fora)
    return () => document.removeEventListener('click', fora)
  }, [])

  useEffect(() => {
    if (aberto) {
      const li = lista.current
      ;((li?.querySelector('[aria-selected="true"]') ?? li?.querySelector('li')) as HTMLElement | null)?.focus()
    }
  }, [aberto])

  function escolher(v: string) {
    setEscolhido(v)
    setErros((e) => ({ ...e, subject: false }))
    setAberto(false)
    botaoSel.current?.focus()
  }

  function crescer() {
    const ta = area.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${ta.scrollHeight}px`
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const nome = String(d.get('name') ?? '').trim()
    const email = String(d.get('email') ?? '').trim()
    const mensagem = String(d.get('message') ?? '').trim()
    const subject = escolhido
    const novos = {
      name: !nome,
      email: !email || !/^\S+@\S+\.\S+$/.test(email),
      subject: !subject,
      message: !mensagem,
    }
    setErros(novos)
    if (Object.values(novos).some(Boolean)) {
      setMsg({ t: 'Please complete the highlighted fields.', bad: true })
      const primeiro = (['name', 'email', 'subject', 'message'] as const).find((k) => novos[k])
      const alvo = primeiro === 'subject' ? botaoSel.current : form.querySelector<HTMLElement>(`[name="${primeiro}"]`)
      alvo?.focus()
      return
    }
    setMsg({ t: 'Sending…', bad: false })
    try {
      const r = await fetch('/api/forms/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ nome, email, assunto: subject, mensagem, nw_hp: String(d.get('nw_hp') ?? '') }),
      })
      if (!r.ok) throw new Error()
      setMsg({ t: 'Thank you. We’ll be in touch soon.', bad: false })
      form.reset()
      setEscolhido('')
      if (area.current) area.current.style.height = ''
    } catch {
      setMsg({ t: 'Something went wrong. Please try again.', bad: true })
    }
  }

  const limpa = (k: string) => () => setErros((e) => (e[k] ? { ...e, [k]: false } : e))
  const cf = (k: string, extra = '') => `cf${extra}${erros[k] ? ' err' : ''}`

  return (
    <section className="xs dk xct xmsg" aria-labelledby="ct-h">
      <div className={`eyebrow ${fase} rvh`.replace(/\s+/g, ' ').trim()} style={{ '--d': '0ms' } as CSSProperties} ref={eyebrow}>
        <svg className="sl" aria-hidden="true">
          <use href="#slash" />
        </svg>
        {texto}
      </div>
      <div className="xcc">
        <h2 className={`disp ttl xh sp${go ? ' go' : ''}${done ? ' done' : ''}`} id="ct-h" ref={titulo}>
          <span className="ln">
            <span style={vi(0)}>Let’s talk</span>
          </span>
        </h2>
        <form className="cform" noValidate onSubmit={enviar}>
          <label className={cf('name')}>
            <span className="sr">Name</span>
            <input type="text" name="name" placeholder="Type your name" autoComplete="name" required onInput={limpa('name')} />
          </label>
          <label className={cf('email')}>
            <span className="sr">Email</span>
            <input type="email" name="email" placeholder="Type your email" autoComplete="email" required onInput={limpa('email')} />
          </label>
          <div className={`${cf('subject', ' csel')}${aberto ? ' open' : ''}${escolhido ? ' has' : ''}`} data-select="" ref={select}>
            <button
              type="button"
              className="cs-b"
              aria-haspopup="listbox"
              aria-expanded={aberto}
              data-cursor="Choose"
              ref={botaoSel}
              onClick={() => setAberto((a) => !a)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault()
                  setAberto(true)
                }
              }}
            >
              <span className="cs-v" data-ph="Choose subject">
                {escolhido || 'Choose subject'}
              </span>
              <svg className="chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <ul role="listbox" tabIndex={-1} ref={lista}>
              {ASSUNTOS.map((o, i) => (
                <li
                  key={o}
                  role="option"
                  tabIndex={-1}
                  data-v={o}
                  aria-selected={escolhido === o ? true : undefined}
                  onClick={() => escolher(o)}
                  onKeyDown={(e) => {
                    const lis = Array.from(lista.current?.querySelectorAll('li') ?? []) as HTMLElement[]
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      escolher(o)
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault()
                      ;(lis[i + 1] ?? lis[0]).focus()
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault()
                      ;(lis[i - 1] ?? lis[lis.length - 1]).focus()
                    } else if (e.key === 'Escape') {
                      setAberto(false)
                      botaoSel.current?.focus()
                    }
                  }}
                >
                  {o}
                </li>
              ))}
            </ul>
            <input type="hidden" name="subject" value={escolhido} required />
          </div>
          <label className={cf('message', ' cta-m')}>
            <span className="sr">Message</span>
            <textarea
              name="message"
              rows={1}
              placeholder="Type your message"
              required
              ref={area}
              onInput={() => {
                crescer()
                limpa('message')()
              }}
            />
          </label>
          <div className="nw-form__hp" aria-hidden="true">
            <input type="text" name="nw_hp" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="cact">
            <button type="submit" className="btn mbtn" data-roll="" data-wipe="cream" aria-label="Send">
              <span className="roll" aria-hidden="true">
                {ENVIAR.map((c, i) => (
                  <span className="c" data-c={c} style={vi(i)} key={i}>
                    {c}
                  </span>
                ))}
              </span>
            </button>
            <p className={`cmsg${msg.bad ? ' bad' : ''}`} role="status" aria-live="polite">
              {msg.t}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
