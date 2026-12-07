'use client'

/**
 * EfeitosDeTroca — part of the pattern `route-transition`, already in app/layout.tsx.
 * Page swap effects of an HTML made without View Transitions, per trigger (a menu link, a card, the
 * end of the page): `efeitos`, `gatilhos` and `fimDaPagina` of lib/site/transicao.json, written by
 * the esteira. Keep the classes and data attributes the `gatilhos` selectors name. Without them it
 * does nothing.
 */
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'
import { entrar, iniciarEfeitos } from '@/lib/naranja/efeitos'
import { transicao } from '@/lib/naranja/transicao'

// The layout is also rendered on the server, where layout effects do not run.
const useEfeitoDeLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function EfeitosDeTroca() {
  const router = useRouter()
  const caminho = usePathname()

  useEffect(
    () =>
      iniciarEfeitos(transicao, {
        navegar: (href) => router.push(href),
        preparar: (href) => router.prefetch(href),
      }),
    [router],
  )

  // Runs in the commit of the new page, before it paints.
  useEfeitoDeLayout(() => {
    if (caminho) entrar()
  }, [caminho])

  return null
}
