import { cn } from '@/lib/utils'
import type { MedalIcon, Tier } from '@/lib/progress'
import { medalIcons } from './medal-icons'

interface Props {
  icon: MedalIcon
  tier: Tier
  locked?: boolean
  hidden?: boolean
  className?: string
}

// Metal, reflexo e fita. O contorno também identifica o nível sem depender da cor.
const metals = {
  bronze: ['#c16b38', '#ffca81', '#843224'],
  prata: ['#799cb7', '#e1f9ff', '#224975'],
  ouro: ['#e59825', '#fff5a6', '#962542'],
  dragao: ['#d83736', '#ffb35b', '#762056'],
} satisfies Record<Tier, string[]>

export function MedalBadge({ icon, tier, locked = false, hidden = false, className }: Props) {
  const [metal, shine, silk] = locked ? ['#736e69', '#b9b2a6', '#454247'] : metals[tier]
  const rune = medalIcons[hidden ? 'circle-help' : icon]
  return (
    <span aria-hidden="true" className={cn(`tier-${tier} relative inline-grid size-11 shrink-0 place-items-center`, className)}>
      <svg viewBox="0 0 32 32" className="size-full drop-shadow-[0_3px_0_#090710]" shapeRendering="crispEdges">
        <path fill={silk} d="M9 18h14v13l-7-4-7 4Z" />
        <path fill={metal} d="M10 21h1v8h-1zM21 21h1v8h-1z" />
        {tier === 'prata' && <path fill={shine} d="M1 7h7v14H6v-3H4v-3H2v-4H1ZM31 7h-7v14h2v-3h2v-3h2v-4h1Z" />}
        {tier === 'ouro' && <path fill={shine} d="M8 1l5 3 3-4 3 4 5-3-2 6H10Z" />}
        {tier === 'dragao' && <path fill={metal} d="M1 1l4 5 7 2-5 15-6-9 5 1-5-7ZM31 1l-4 5-7 2 5 15 6-9-5 1 5-7Z" />}
        <path fill={metal} d="M10 4h12v2h3v3h2v11h-2v3h-3v2H10v-2H7v-3H5V9h2V6h3Z" />
        <path fill={shine} d="M10 4h12v2H10zM7 6h3v3H7zM5 9h2v9H5zM22 20h3v3h-3zM12 23h8v2h-8z" />
        <path fill="#191420" d="M11 7h10v2h3v11h-3v2H11v-2H8V9h3Z" />
        <path d={rune} fill={metal} transform="translate(10 9) scale(1.5)" />
        <path d={rune} fill={shine} transform="translate(10 8) scale(1.5)" />
        <path fill={silk} d="M16 21l3 3-3 3-3-3Z" />
        <path fill={shine} d="M15 23h2v2h-2z" />
        {locked && !hidden && (
          <g transform="translate(22 19)">
            <path fill="#110f16" d="M0 3h2V0h6v3h2v9H0Z" />
            <path fill={shine} d="M3 1h4v3H6V2H4v2H3zM1 5h8v6H1Z" />
            <path fill="#110f16" d="M4 6h2v3H4Z" />
          </g>
        )}
      </svg>
    </span>
  )
}
