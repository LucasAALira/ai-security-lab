import { useSearchParams } from 'react-router'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useProgress } from '@/state/ProgressProvider'
import { ImprovementsCard } from './ImprovementsCard'
import { MedalsSection } from './MedalsSection'
import { TaskList, type TaskFilter } from './TaskList'
import { TracksCard } from './TracksCard'
import { XpPanel } from './XpPanel'

export function TasksSection() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status')
  const filter: TaskFilter = status === 'all' || status === 'completed' ? status : 'pending'
  const { derived, storageOk } = useProgress()
  return (
    <section id="tarefas" aria-labelledby="tasktitle" className="mb-14 border-t border-tint-line pt-6">
      <SectionHeading level="h1"
        eyebrow="PLANO DE APRENDIZADO"
        id="tasktitle"
        title="Tarefas e XP"
        aside={
          <span className="font-sans text-foreground/80">
            {derived.summary.steps}/{derived.summary.total} tarefas concluídas
          </span>
        }
      />
      <details className="mt-4 border-y border-border">
        <summary className="cursor-pointer py-3 font-semibold text-primary">Ver XP, trilhas e sugestões</summary>
        <XpPanel />
        <div className="my-5 grid gap-4 min-[901px]:grid-cols-2">
          <TracksCard />
          <ImprovementsCard />
        </div>
      </details>
      <div className="mt-5 mb-3 flex flex-wrap items-center gap-3 text-xs">
        <Label htmlFor="task-filter" className="text-xs">
          Mostrar tarefas:
        </Label>
        <Select value={filter} onValueChange={(v) => setParams(v === 'pending' ? {} : { status: v }, { replace: true })}>
          <SelectTrigger id="task-filter" size="sm" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pendentes</SelectItem>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="completed">Concluídas</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <TaskList filter={filter} />
      <MedalsSection />
      <p role="status" className={storageOk ? 'mt-4 text-xs text-muted-foreground' : 'mt-4 rounded-md border border-warning/50 bg-warning/10 px-3 py-2.5 text-xs text-warning'}>
        {storageOk
          ? 'Progresso, XP e anotações ficam neste navegador. Limpar os dados do navegador remove esse histórico.'
          : 'Armazenamento indisponível: o progresso atual será mantido apenas enquanto esta página estiver aberta.'}
      </p>
    </section>
  )
}
