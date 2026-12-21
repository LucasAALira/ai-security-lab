import { useLocation } from 'react-router'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { BattleGallery } from '@/components/home/BattleGallery'
import { DailyPanel } from '@/components/home/DailyPanel'
import { LabSection } from '@/components/home/LabSection'
import { LibrarySection } from '@/components/home/LibrarySection'
import { ModulesSection } from '@/components/home/ModulesSection'
import { PentestSection } from '@/components/home/PentestSection'
import { RemediationSection } from '@/components/home/RemediationSection'
import { RequirementsSection } from '@/components/home/RequirementsSection'
import { StudyTimeSection } from '@/components/home/StudyTimeSection'
import { TasksSection } from '@/components/home/TasksSection'
import { containsPage, groupOf } from '@/components/layout/nav'
import { useDocumentTitle } from '@/lib/use-document-title'
import { NotFoundPage } from './NotFoundPage'

const pages = {
  '/contratos': DailyPanel,
  '/tempo': StudyTimeSection,
  '/cronicas': BattleGallery,
  '/tarefas': TasksSection,
  '/requisitos': RequirementsSection,
  '/modulos': ModulesSection,
  '/laboratorio': LabSection,
  '/cenarios': RemediationSection,
  '/pentest': PentestSection,
  '/materias': LibrarySection,
}

export function SectionPage() {
  const { pathname } = useLocation()
  const group = groupOf(pathname)
  const item = group?.items.find((entry) => containsPage(entry, pathname))
  useDocumentTitle(item?.label)
  if (!group || !item || !Object.hasOwn(pages, item.to)) return <NotFoundPage />
  const Page = pages[item.to as keyof typeof pages]
  return (
    <div className="pt-2">
      <Breadcrumbs items={[{ label: group.label, to: group.to }, { label: item.label }]} />
      <Page />
    </div>
  )
}
