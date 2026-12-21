import { cn } from '@/lib/utils'

/** Arte decorativa em pixel art. O cartão identifica a peça. */
export function RelicArt({ icon, tier = 'ouro', className }: { icon: string; tier?: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn(`relic-art tier-${tier}`, className)}>
      <StonePedestal />
      <img src={`${import.meta.env.BASE_URL}assets/relics/${icon}.svg`} alt="" className="relic-symbol" />
    </span>
  )
}

export function StonePedestal() {
  return (
    <svg className="relic-pedestal" viewBox="0 0 40 8" shapeRendering="crispEdges" focusable="false">
      <path fill="#100e17" d="M4 0h32v3h-2v2h5v3H1V5h5V3H4z" />
      <path fill="#655649" d="M5 1h30v2H5zM7 3h26v2H7zM2 6h36v1H2z" />
      <path fill="#302b31" d="M8 3h24v2H8zM4 6h32v1H4z" />
      <path fill="currentColor" d="M5 0h30v1H5zM7 3h2v2H7zM31 3h2v2h-2zM18 3h4v2h-4zM19 2h2v4h-2z" />
    </svg>
  )
}
