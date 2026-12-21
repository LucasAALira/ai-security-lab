import { CalendarCheck, Map, Search } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { JourneyNext } from '@/components/home/JourneyNext'
import { SanctuaryHero } from '@/components/home/SanctuaryHero'
import { sectionPath } from '@/lib/legacy-url'
import { useDocumentTitle } from '@/lib/use-document-title'

export function HomePage() {
  useDocumentTitle()
  const [params] = useSearchParams()
  const target = sectionPath(params.get('secao') ?? '')
  if (target) return <Navigate to={target} replace />

  return (
    <>
      <SanctuaryHero />
      <nav aria-label="Ações da jornada" className="grid gap-2 sm:grid-cols-3">
        {[
          { to: '/trilha', label: 'Minha trilha', icon: Map },
          { to: '/contratos', label: 'Missões do dia', icon: CalendarCheck },
          { to: '/explorar', label: 'Buscar conteúdo', icon: Search },
        ].map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="lab-entry text-sm font-semibold">
            <Icon className="size-5" aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>
      <JourneyNext />
    </>
  )
}
