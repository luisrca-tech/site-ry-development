'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import { focoPreso } from '@/lib/naranja/foco'
import { Abertura } from './Abertura'
import { LogoSvg } from './Logo'
import './header.css'

const LINKS = [
  { href: '#', rotulo: 'Investors' },
  { href: '#', rotulo: 'Buyers' },
  { href: '/portfolio', rotulo: 'Portfolio' },
]
const CONTATO = { href: '#', rotulo: 'Contact us' }

function Roll({ texto }: { texto: string }) {
  return (
    <span className="roll" aria-hidden="true">
      {Array.from(texto).map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static label, index is the stagger
        <span className="c" data-c={c} style={{ '--i': i } as React.CSSProperties} key={i}>
          {c}
        </span>
      ))}
    </span>
  )
}

function Nav({
  fixo,
  visivel,
  armado,
  rolagem = 0,
  caminho,
  aberto,
  onMenu,
  botaoRef,
}: {
  fixo?: boolean
  visivel?: boolean
  armado?: boolean
  rolagem?: 0 | 1 | 2 | 3
  caminho: string
  aberto: boolean
  onMenu: () => void
  botaoRef?: React.Ref<HTMLButtonElement>
}) {
  const atual = (href: string) => (href !== '#' && href === caminho ? 'page' : undefined)
  const props = fixo ? { 'aria-hidden': !visivel, inert: !visivel } : {}
  // hero nav: pinned like the sticky hero once the page scrolls, faded out over the hero's end, gone once covered
  const estado = ['', ' pin', ' pin out', ' pin out gone'][rolagem]
  const classe = fixo
    ? `nav navfix${armado ? ' nv' : ''}${visivel ? ' show' : ''}`
    : `nav nv${estado}`
  return (
    <header className={classe} {...props}>
      <Link className="logo" href="/" aria-label="Ry Development">
        <LogoSvg />
      </Link>
      <ul className="nvl">
        {LINKS.map((l) => (
          <li key={l.rotulo}>
            <Link
              className="ng"
              href={l.href}
              data-roll=""
              aria-label={l.rotulo}
              aria-current={atual(l.href)}
            >
              <Roll texto={l.rotulo} />
            </Link>
          </li>
        ))}
      </ul>
      <Link className="ng nct" href={CONTATO.href} data-roll="" aria-label="Contact us">
        <Roll texto={CONTATO.rotulo} />
      </Link>
      <button
        type="button"
        className="nmenu"
        data-menu=""
        data-nw-menu={fixo ? undefined : 'mnav'}
        aria-label="Open menu"
        aria-expanded={aberto}
        aria-controls="mnav"
        ref={botaoRef}
        onClick={onMenu}
      >
        Menu
      </button>
    </header>
  )
}

export function Header() {
  const caminho = usePathname()
  const [aberto, setAberto] = useState(false)
  const [oculto, setOculto] = useState(true)
  const [fixoVisivel, setFixoVisivel] = useState(false)
  const [fixoArmado, setFixoArmado] = useState(false)
  const [rolagem, setRolagem] = useState<0 | 1 | 2 | 3>(0)
  const botao = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const cursorPonto = useRef<HTMLDivElement>(null)
  const cursorRotulo = useRef<HTMLDivElement>(null)

  const fechar = useCallback((devolverFoco: boolean) => {
    setAberto(false)
    if (devolverFoco) botao.current?.focus({ preventScroll: true })
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: closes on every route change
  useEffect(() => {
    setAberto(false)
  }, [caminho])

  // closed sheet leaves the layout once its 0.7s slide-out ends
  useEffect(() => {
    if (aberto) return
    const t = setTimeout(() => setOculto(true), 700)
    return () => clearTimeout(t)
  }, [aberto])

  useEffect(() => {
    const html = document.documentElement
    if (aberto) void menu.current?.offsetHeight
    html.classList.toggle('menu-open', aberto)
    if (!aberto) return
    menu.current?.querySelector<HTMLElement>('.mclose')?.focus({ preventScroll: true })
    const antes = html.style.overflow
    html.style.overflow = 'hidden'
    const aoTeclar = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') fechar(true)
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      html.style.overflow = antes
      html.classList.remove('menu-open')
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto, fechar])

  useEffect(() => {
    let ultimo = window.scrollY
    const aoRolar = () => {
      const y = window.scrollY
      const h = window.innerHeight
      const estado = y > h * 1.25 ? 3 : y >= h * 0.9 ? 2 : y > 0 ? 1 : 0
      setRolagem(estado)
      if (estado === 3) setFixoArmado(true)
      // fixed nav: slides in on scroll-up once past the hero, out on scroll-down
      setFixoVisivel(y > h && y < ultimo)
      ultimo = y
    }
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  useEffect(() => {
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return
    const html = document.documentElement
    html.classList.add('has-cursor')
    const mover = (e: MouseEvent) => {
      const t = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      if (cursorPonto.current) cursorPonto.current.style.transform = t
      if (cursorRotulo.current) cursorRotulo.current.style.transform = t
    }
    window.addEventListener('mousemove', mover, { passive: true })
    return () => {
      window.removeEventListener('mousemove', mover)
      html.classList.remove('has-cursor')
    }
  }, [])

  const prender = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const focaveis = [...(menu.current?.querySelectorAll<HTMLElement>('a[href], button') ?? [])]
    const destino = focoPreso(
      focaveis.length,
      focaveis.indexOf(document.activeElement as HTMLElement),
      e.shiftKey,
    )
    if (destino === null) return
    e.preventDefault()
    focaveis[destino]?.focus()
  }

  const abrir = () => {
    setOculto(false)
    setAberto(true)
  }

  return (
    <>
      <Nav rolagem={rolagem} caminho={caminho} aberto={aberto} onMenu={abrir} botaoRef={botao} />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="slash" viewBox="0 0 8 16">
          <path d="M7 0 1 16" stroke="#FF5A18" strokeWidth="2" fill="none" />
        </symbol>
        <symbol id="arr-l" viewBox="0 0 20 20">
          <path d="M17 10H3m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </symbol>
        <symbol id="arr-r" viewBox="0 0 20 20">
          <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </symbol>
      </svg>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Tab trap only; Esc and the close button close the menu */}
      <div
        className="mnav"
        id="mnav"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!aberto}
        inert={!aberto}
        hidden={oculto}
        ref={menu}
        onKeyDown={prender}
      >
        <div className="mtop">
          <span className="logo">
            <LogoSvg />
          </span>
          <button type="button" className="mclose" data-menu-close="" onClick={() => fechar(true)}>
            Close
          </button>
        </div>
        <ul>
          {[...LINKS, CONTATO].map((l) => (
            <li key={l.rotulo}>
              <Link href={l.href} aria-current={l.href === caminho ? 'page' : undefined}>
                {l.rotulo}
              </Link>
            </li>
          ))}
        </ul>
        <div className="minfo">
          <span>15 Central Ave, Suite 202, Jersey City, NJ 07306</span>
          <span>(201) 000-0000</span>
        </div>
      </div>
      <div className="cursor" aria-hidden="true" ref={cursorPonto} style={{ transform: 'translate3d(-100px, -100px, 0px)' }}>
        <span className="cd" />
      </div>
      <div className="cursor cw" aria-hidden="true" ref={cursorRotulo} style={{ transform: 'translate3d(-100px, -100px, 0px)' }}>
        <span className="cl" />
      </div>
      <Nav
        fixo
        visivel={fixoVisivel}
        armado={fixoArmado}
        caminho={caminho}
        aberto={aberto}
        onMenu={abrir}
      />
      <Abertura inicial={caminho === '/'} />
    </>
  )
}
