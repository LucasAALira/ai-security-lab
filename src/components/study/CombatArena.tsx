import { useState } from 'react'
import { bossSpriteUrl, formaDoModulo } from '@/components/gothic/BossArt'
import { HeroArt } from '@/components/hero/HeroArt'
import { heroOf, trajeOf } from '@/lib/hero'
import { useProgress } from '@/state/ProgressProvider'
import './combat-arena.css'

export function useCombat() {
  const [turn, setTurn] = useState({ id: 0, hit: false })
  function strike(hit: boolean) {
    setTurn(previous => ({ id: previous.id + 1, hit }))
  }
  function reset() {
    setTurn({ id: 0, hit: false })
  }
  return { turn, strike, reset }
}

interface Props {
  module: number
  turn?: ReturnType<typeof useCombat>['turn']
  solved: number
  total: number
  opponent?: string
}

export function CombatArena({ module, turn, solved, total, opponent = 'Guardião' }: Props) {
  const { state } = useProgress()
  const hero = heroOf(state)
  const [compact, setCompact] = useState(false)
  const won = total > 0 && solved >= total
  const action = !turn?.id ? 'idle' : turn.hit ? 'hit' : 'miss'
  const caption = won ? 'Vitória!' : action === 'hit' ? 'Golpe certeiro!' : action === 'miss' ? 'Contra-ataque!' : 'Em guarda'
  return (
    <section className="duel" aria-label="Arena de combate" data-compact={compact}>
      <button type="button" className="duel-bar" aria-expanded={!compact} onClick={() => setCompact(!compact)}
        aria-label={compact ? 'Expandir arena' : 'Recolher arena'}>
        <span>{hero.nome}</span>
        <strong>{solved} / {total}</strong>
        <span>{opponent}</span>
        <b aria-hidden="true">{compact ? '+' : '−'}</b>
      </button>
      <div className="duel-scene" hidden={compact} aria-hidden="true"
        style={{ backgroundImage: `linear-gradient(#0b081566, #100c14aa), url("${import.meta.env.BASE_URL}assets/cursemark/ruinas-faixa.png")` }}>
        {/* Cada envio reinicia o golpe, inclusive dois erros seguidos. */}
        <div className="duel-stage" key={turn?.id} data-action={action} data-won={won}>
          <div className="duel-unit duel-hero">
            <HeroArt heroi={hero} traje={trajeOf(state)} altura={144} />
          </div>
          <div className="duel-unit duel-enemy">
            <img src={bossSpriteUrl(formaDoModulo(module))} alt="" />
          </div>
          {action !== 'idle' && (
            <svg className="duel-impact" viewBox="0 0 120 100" fill="currentColor">
              <path className="duel-cut" d="M4 91Q14 24 115 4Q42 32 4 91M23 88Q39 48 106 23Q55 50 23 88" />
              <path className="duel-sparks" d="M60 0L65 41L91 23L71 48L117 55L69 58L81 86L61 64L48 99L52 62L17 78L47 55L4 40L53 45Z" />
            </svg>
          )}
          <span className="duel-call">{caption}</span>
        </div>
      </div>
      <span className="sr-only" role="status">{caption} · {solved} de {total} questões resolvidas</span>
    </section>
  )
}

