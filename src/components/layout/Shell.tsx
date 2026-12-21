import { Abertura } from '@/components/onboarding/Abertura'
import { SanctuaryPlayer } from '@/components/audio/SanctuaryPlayer'
import { Suspense, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import { NextObjective } from '@/components/gamification/NextObjective'
import { LoadingSigil, PageVeil } from '@/components/gothic/PageVeil'
import { TrialBanner } from '@/components/gothic/TrialBanner'
import { useProgress } from '@/state/ProgressProvider'
import { Footer } from './Footer'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

/** O tema ativo (comprado na loja) vai para o `data-theme` do documento. */
function useApplyTheme() {
  const { state } = useProgress()
  useEffect(() => {
    document.documentElement.dataset.theme = state.shop.theme
  }, [state.shop.theme])
}

function usePageChange(main: RefObject<HTMLElement | null>, pathname: string) {
  const navigation = useNavigationType()
  const positions = useRef(new Map<string, number>())
  const { key } = useLocation()
  const lastKey = useRef(key)
  useEffect(() => {
    const old = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const save = () => positions.current.set(lastKey.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => {
      window.removeEventListener('scroll', save)
      history.scrollRestoration = old
    }
  }, [])
  const previous = useRef(pathname)
  useLayoutEffect(() => {
    lastKey.current = key
    if (previous.current === pathname) return
    previous.current = pathname
    const top = navigation === 'POP' ? positions.current.get(key) ?? 0 : 0
    window.scrollTo({ top, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [pathname, main, navigation, key])
}

export function Shell() {
  useApplyTheme()
  const main = useRef<HTMLElement>(null)
  const { pathname: page } = useLocation()
  usePageChange(main, page)
  // Estas páginas já mostram o objetivo em destaque no próprio conteúdo.
  const showObjective = !['/', '/conquistas', '/trilha', '/sala-de-trofeus'].includes(page)
  return (
    <div className="min-h-screen pb-[var(--tab-space,0px)]">
      <button
        type="button"
        className="gx-btn gx-btn-plate sr-only z-[80] px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        onClick={() => main.current?.focus()}
      >
        Ir para o conteúdo
      </button>
      <Sidebar />
      <div className="lab-content px-4 md:px-7 xl:px-12 2xl:px-16">
        <TopBar />
        <SanctuaryPlayer />
        <main id="conteudo" ref={main} tabIndex={-1} className="mx-auto max-w-[1400px] pt-0 outline-none">
          <div key={page} className="gx-page-enter">
            <Suspense fallback={<LoadingSigil />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
        {showObjective ? <NextObjective className="mx-auto mt-6 max-w-[1400px]" /> : null}
        <Footer />
      </div>
      <PageVeil page={page} />
      <TrialBanner />
      {/* Primeira visita: caminho, tutorial e trilha inicial vêm antes do santuário. */}
      <Abertura />
    </div>
  )
}
