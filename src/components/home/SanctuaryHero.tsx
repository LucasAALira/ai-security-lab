import { useRef } from 'react'
import { BonfireScene } from './BonfireScene'
import { ArrowRight, BookOpen, FlaskConical, ScrollText, Swords, Hourglass, Shield, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { SanctuaryBackdrop } from '@/components/gothic/SanctuaryBackdrop'
import { usePointerParallax } from '@/components/gothic/use-pointer-parallax'
import { RiveSlot } from '@/components/rive/RiveSlot'
import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/format'
import { CORE_MODULE_COUNT } from '@/lib/progress'
import { journeyOf } from '@/lib/journey'
import { heroOf } from '@/lib/hero'
import { knightGear } from '@/lib/knight'
import { useProgress } from '@/state/ProgressProvider'

const atalhos = [
  { id: 'trilhas', icon: BookOpen, title: 'Estudar', detail: 'Todos os módulos' },
  { id: 'hoje', icon: Swords, title: 'Treinar', detail: 'Missão diária' },
  { id: 'laboratorio', icon: FlaskConical, title: 'Investigar', detail: 'Laboratório' },
  { id: 'cenarios', icon: ScrollText, title: 'Corrigir', detail: 'Cenários de correção' },
] as const

/** Topo da página inicial: o Santuário do Conhecimento e a missão atual, com uma única ação principal.
 *  A cena fica atrás de um véu escuro e encolhe no celular para a ação aparecer logo.
 *  Passar o ponteiro por cima move as camadas: a parede quase nada, o céu um pouco mais, a
 *  fogueira e o personagem na frente — e a luz da tocha acompanha o ponteiro. */
export function SanctuaryHero() {
  const painel = useRef<HTMLElement>(null)
  // o ponteiro sobre o painel move as camadas da cena em profundidades diferentes
  usePointerParallax(painel)
  const { state, ctx, derived } = useProgress()
  const j = journeyOf(state, ctx, derived.objective, derived.summary.xp)
  const cavaleiro = knightGear(state, derived.summary.xp)
  const classe = heroOf(state)
  return (
    <section ref={painel} id="inicio" aria-labelledby="santuario-titulo" className="relative mt-3 mb-4 overflow-hidden border border-[var(--line)] md:mt-6">
      <div className="relative h-[148px] sm:h-[220px] xl:absolute xl:inset-0 xl:h-auto" aria-hidden="true">
        {/* Um `hero.riv` em src/assets/rive substitui a cena; sem ele, a nave em pixel art, com a fogueira e o personagem. */}
        <RiveSlot src="hero.riv" stateMachine="Hero" className="size-full" fallback={<SanctuaryBackdrop />} />
        <BonfireScene />
      </div>
      {/* véu: escurece a cena atrás do texto (contraste garantido) e a deixa respirar à direita */}
      <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,color-mix(in_oklab,var(--background)_96%,transparent)_0%,color-mix(in_oklab,var(--background)_88%,transparent)_46%,transparent_78%)] xl:block" aria-hidden="true" />
      <div className="relative grid gap-3 bg-[var(--background)] p-4 sm:p-6 xl:max-w-[620px] xl:bg-transparent md:p-9 md:pr-0 lg:py-12 [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:py-4">
        <h1 id="santuario-titulo" className="gx-display text-[24px] sm:text-[32px] [@media(max-height:520px)]:text-[21px]">
          Santuário do Conhecimento
        </h1>
        {/* Quem é a figura ao lado da fogueira, e o que falta para a próxima peça dela. */}
        <p className="-mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
          <Shield className="size-4 text-primary" aria-hidden="true" />
          <span>
            <span className="font-semibold text-[var(--gold-anodized)]">{classe.nome}</span> · {cavaleiro.titulo} · {cavaleiro.completo} de {cavaleiro.total} peças
          </span>
          {cavaleiro.proxima ? (
            <Link to="/loja#armadura-titulo" className="text-primary underline-offset-4 hover:underline">
              próxima: {cavaleiro.proxima.peca.nome} ({cavaleiro.proxima.falta})
            </Link>
          ) : (
            <span className="text-primary">equipamento completo</span>
          )}
        </p>
        <div className="gx-frame grid gap-2 p-3 sm:p-6 [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:p-4" data-testid="jornada">
          <p className="gx-inscription">{j.label}</p>
          <h2 className="text-[19px] leading-snug sm:text-[23px] [@media(max-height:520px)]:text-[17px]">{j.title}</h2>
          {j.context ? <p className="text-[13px] text-primary">{j.context}</p> : null}
          <p className="text-[15px] leading-relaxed text-[color-mix(in_oklab,var(--foreground)_88%,transparent)]">{j.description}</p>
          {j.minutes || j.xp ? (
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px] text-muted-foreground">
              {j.minutes ? (
                <li className="inline-flex items-center gap-1.5">
                  <Hourglass className="size-4 text-primary" aria-hidden="true" />
                  Cerca de {j.minutes} min
                </li>
              ) : null}
              {j.xp ? (
                <li className="inline-flex items-center gap-1.5">
                  <Sparkles className="size-4 text-[var(--gold-anodized)]" aria-hidden="true" />
                  Recompensa: até {formatNumber(j.xp)} XP
                </li>
              ) : null}
            </ul>
          ) : null}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button asChild size="lg">
              <Link to={j.to}>
                {j.cta} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Link to="/areas" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Escolher outra área
            </Link>
          </div>
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">
            <strong className="text-primary">{derived.summary.complete}</strong> de {CORE_MODULE_COUNT} módulos
          </span>
        </div>
        <nav aria-label="Atalhos de estudo" className="grid grid-cols-2 gap-px border-t border-[var(--line)] bg-[var(--line)] lg:grid-cols-4">
          {atalhos.map(({ id, icon: Icon, title, detail }) => (
            <Link
              key={id}
              to={`/?secao=${id}`}
              className="group flex min-w-0 flex-col gap-2 bg-card p-4 hover:bg-[var(--tint-strong)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:flex-row sm:items-center sm:gap-3 sm:px-6"
            >
              <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <span className="grid gap-1">
                <strong className="text-sm group-hover:text-primary">{title}</strong>
                <span className="text-xs text-muted-foreground">{detail}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
