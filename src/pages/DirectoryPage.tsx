import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { RecentRelics } from '@/components/home/RecentRelics'
import { StatsRow } from '@/components/home/StatsRow'
import { visibleItems, type NavGroup } from '@/components/layout/nav'
import { isNativeApp } from '@/lib/native'
import { useDocumentTitle } from '@/lib/use-document-title'

export function DirectoryPage({ group }: { group: NavGroup }) {
  useDocumentTitle(group.label)
  return (
    <div className="pb-6">
      <header className="lab-banner mb-4 px-4 py-5 md:mb-6 md:px-7 md:py-8">
        <p className="gx-inscription">AI Security Lab</p>
        <h1 className="mt-2">{group.label}</h1>
      </header>
      <nav aria-label={`Opções de ${group.label}`} className="mb-7 grid grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-3">
        {visibleItems(group, isNativeApp()).map(({ label, to, hint, icon: Icon }) => (
          <Link key={to} to={to} className="lab-entry">
            <Icon className="size-6" aria-hidden="true" />
            <span>
              <span className="block text-base font-semibold leading-tight md:text-lg">{label}</span>
              <span className="mt-1 block text-sm leading-snug text-muted-foreground">{hint}</span>
            </span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ))}
      </nav>
      {group.to === '/progresso' && <RecentRelics />}
      {group.to === '/estudar' && <StatsRow />}
    </div>
  )
}
