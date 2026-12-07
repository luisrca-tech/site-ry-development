/**
 * Page swap effects of an HTML made without View Transitions (crossfade by opacity, a fade through
 * a color, a curtain): the layers the esteira saw on the HTML, replayed with the Web Animations API
 * (`efeitos`, `gatilhos` and `fimDaPagina` of lib/site/transicao.json). The effect belongs to the
 * trigger: only the links a `gatilhos` selector matches (on its routes) and the end of a page in
 * `fimDaPagina` play one; every other link, back/forward and prefers-reduced-motion swap with none.
 * Framework-agnostic: the router comes in by `iniciarEfeitos`, and `entrar` runs when the new page
 * is in the document, before it paints.
 */
export type CamadaEfeito = {
  alvo: 'pagina' | 'recipiente' | 'cobertura'
  inicioMs: number
  atrasoMs: number
  duracaoMs: number
  easing: string
  keyframes: Record<string, string | number>[]
  estilo: Record<string, string> | null
}
export type EfeitoTroca = {
  trocaMs: number
  fundo: string
  saida: CamadaEfeito[]
  entrada: CamadaEfeito[]
}
export type ConfigEfeitos = {
  efeitos?: Record<string, EfeitoTroca>
  /** `rotas`: routes of the pages the links are on (`/projetos/*` = items); null = every page. */
  gatilhos?: { seletor: string; rotas: string[] | null; efeito: string }[]
  /** Route → the page its end opens. */
  fimDaPagina?: Record<string, { destino: string; efeito: string | null }>
}
export type Roteador = { navegar(href: string): void; preparar(href: string): void }

/** A scroll is the visitor's only this long after a wheel, touch or key (momentum keeps it alive). */
const JANELA_GESTO_MS = 600
/** The end of the page only counts after this much scroll. */
const ARMAR_PX = 200
/** A navigation that never lands does not leave the page covered. */
const LIMITE_MS = 8000

type Troca = {
  efeito: EfeitoTroca
  navegou: boolean
  saida: Animation[]
  entrada: Animation[]
  camadas: HTMLElement[]
  relogios: ReturnType<typeof setTimeout>[]
}

let config: ConfigEfeitos = {}
let roteador: Roteador | null = null
let atual: Troca | null = null

const limpa = (rota: string) => rota.replace(/\/+$/, '') || '/'

export function rotaCasa(rotas: string[] | null, rota: string): boolean {
  if (!rotas) return true
  const r = limpa(rota)
  return rotas.some((x) =>
    x.endsWith('/*') ? r.startsWith(x.slice(0, -1)) && r.length > x.length - 1 : limpa(x) === r,
  )
}

const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function tocar(t: Troca, camadas: CamadaEfeito[]): Animation[] {
  const usaPagina = camadas.some((c) => c.alvo !== 'cobertura')
  if (usaPagina) document.documentElement.style.backgroundColor = t.efeito.fundo
  return camadas.flatMap((c) => {
    let alvo: Element | null = document.body
    if (c.alvo === 'recipiente') alvo = document.querySelector('main') ?? document.body
    if (c.alvo === 'cobertura') {
      const camada = document.createElement('div')
      camada.setAttribute('aria-hidden', 'true')
      camada.dataset.nwEfeito = ''
      Object.assign(camada.style, c.estilo, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483000',
        pointerEvents: 'none',
      })
      // Outside <body>: a router that replaces the body keeps the screen covered.
      document.documentElement.append(camada)
      t.camadas.push(camada)
      alvo = camada
    }
    return [
      alvo.animate(c.keyframes as unknown as Keyframe[], {
        delay: c.inicioMs + c.atrasoMs,
        duration: c.duracaoMs,
        easing: c.easing,
        fill: 'both',
      }),
    ]
  })
}

/** Stops the swap in progress and uncovers the page. */
export function cancelarEfeito(): void {
  const t = atual
  if (!t) return
  atual = null
  for (const r of t.relogios) clearTimeout(r)
  for (const a of [...t.saida, ...t.entrada]) a.cancel()
  for (const c of t.camadas) c.remove()
  document.documentElement.style.backgroundColor = ''
}

/** Leaves for `href` with an effect. False: nothing to play, navigate as usual. */
export function sairCom(efeitoId: string | null | undefined, href: string): boolean {
  const efeito = efeitoId ? config.efeitos?.[efeitoId] : undefined
  if (!efeito || !roteador || menosMovimento()) return false
  cancelarEfeito()
  const r = roteador
  const t: Troca = { efeito, navegou: false, saida: [], entrada: [], camadas: [], relogios: [] }
  atual = t
  r.preparar(href)
  t.saida = tocar(t, efeito.saida)
  t.relogios.push(
    setTimeout(() => {
      t.navegou = true
      r.navegar(href)
    }, efeito.trocaMs),
    setTimeout(() => {
      if (atual === t) cancelarEfeito()
    }, efeito.trocaMs + LIMITE_MS),
  )
  return true
}

/** The new page is in the document: shows its top and plays the entering part. */
export function entrar(): void {
  const t = atual
  if (!t?.navegou || t.entrada.length) return
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  const antigas = t.camadas
  t.camadas = []
  t.entrada = tocar(t, t.efeito.entrada)
  for (const a of t.saida) a.cancel()
  for (const c of antigas) c.remove()
  Promise.all(t.entrada.map((a) => a.finished)).then(
    () => {
      if (atual === t) cancelarEfeito()
    },
    () => {},
  )
}

/** Effect of the end of the page `rota`, when it has one. */
export const efeitoDoFim = (rota: string): string | null =>
  config.fimDaPagina?.[limpa(rota)]?.efeito ?? null

function aoClicar(e: MouseEvent): void {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
  const url = new URL(link.href, location.href)
  if (url.origin !== location.origin || limpa(url.pathname) === limpa(location.pathname)) return
  const g = config.gatilhos?.find((x) => rotaCasa(x.rotas, location.pathname) && link.matches(x.seletor))
  // A second click while the page leaves changes nothing; a link without an effect goes at once.
  if (g && atual && !atual.navegou) return e.preventDefault()
  if (!g) return cancelarEfeito()
  if (sairCom(g.efeito, url.pathname + url.search + url.hash)) e.preventDefault()
}

/** Installs the triggers; returns the cleanup. */
export function iniciarEfeitos(c: ConfigEfeitos, r: Roteador): () => void {
  config = c
  roteador = r
  const parar = new AbortController()
  const { signal } = parar
  if (c.gatilhos?.length) document.addEventListener('click', aoClicar, { capture: true, signal })
  window.addEventListener('popstate', cancelarEfeito, { signal })
  if (c.fimDaPagina && Object.keys(c.fimDaPagina).length) {
    let gestoEm = Number.NEGATIVE_INFINITY
    let ultimoY = window.scrollY
    let rota = ''
    const marcar = () => {
      gestoEm = performance.now()
    }
    const passivo = { passive: true, signal }
    window.addEventListener('wheel', marcar, passivo)
    window.addEventListener('touchmove', marcar, passivo)
    window.addEventListener(
      'keydown',
      (e) => {
        if (/^(ArrowDown|PageDown|End| )$/.test(e.key)) marcar()
      },
      { signal },
    )
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY
        const desceu = y > ultimoY
        ultimoY = y
        const doVisitante = performance.now() - gestoEm < JANELA_GESTO_MS
        if (doVisitante) marcar()
        if (rota !== location.pathname) rota = ''
        const fim = c.fimDaPagina?.[limpa(location.pathname)]
        if (!fim || rota || !doVisitante || !desceu || y <= ARMAR_PX || menosMovimento()) return
        // A PageRunway on the page navigates by itself.
        if ((atual && !atual.navegou) || document.querySelector('[data-page-runway]')) return
        if (y + window.innerHeight < document.documentElement.scrollHeight - 2) return
        rota = location.pathname
        if (!sairCom(fim.efeito, fim.destino)) r.navegar(fim.destino)
      },
      passivo,
    )
  }
  return () => {
    parar.abort()
    cancelarEfeito()
    roteador = null
  }
}
