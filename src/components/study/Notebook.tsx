import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { modules } from '@/data/modules'
import { formatDay } from '@/lib/progress'
import { notebook } from '@/lib/progress/recall'
import { useProgress } from '@/state/ProgressProvider'
import { QuestionCard } from './QuestionCard'

type Entry = ReturnType<typeof notebook>[number]

export function Notebook() {
  const { state, dispatch, today } = useProgress()
  const entries = notebook(state, today)
  const [filter, setFilter] = useState<'today' | 'pending' | 'all'>('today')
  const [active, setActive] = useState<Entry | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const visible = entries.filter(e => filter === 'today' ? e.ready : filter === 'pending' ? e.pending : e.errors > 0)
  const q = active && modules[active.module].questions[active.index]
  useEffect(() => {
    if (active) panel.current?.focus()
  }, [active])

  return (
    <section aria-labelledby="notebook" className="mt-10 grid min-w-0 gap-4 border-t border-border pt-6">
      <h2 id="notebook" ref={heading} tabIndex={-1} className="text-xl">Caderno de erros e revisão</h2>
      <p className="text-sm text-muted-foreground">
        Revise após 1, 3 e 7 dias, contados a partir de cada acerto. Se errar, o intervalo volta a um dia.
        Só o primeiro acerto da questão vale XP.
      </p>
      <div className="flex flex-wrap gap-2">
        {([['today', 'Hoje', entries.filter(e => e.ready).length], ['pending', 'Pendentes', entries.filter(e => e.pending).length],
          ['all', 'Todos os erros', entries.filter(e => e.errors).length]] as const).map(([key, label, count]) => (
          <Button key={key} size="sm" aria-pressed={filter === key} variant={filter === key ? 'default' : 'outline'}
            onClick={() => { setActive(null); setFilter(key) }}>{label} ({count})</Button>
        ))}
      </div>
      {active && q ? (
        <div ref={panel} tabIndex={-1} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 [overflow-wrap:anywhere]" aria-label="Nova tentativa" role="group">
          <QuestionCard number={active.index + 1} {...q} solved={false} onAnswer={(_, correct) => {
            const { module, index } = active
            const solved = state.modules[module].solved[index]
            dispatch(solved ? { type: 'recall', module, index, correct } : { type: correct ? 'answer' : 'miss', module, index })
            if (solved) return 'Prática sem XP adicional.'
          }} />
          <Button variant="outline" onClick={() => { setActive(null); heading.current?.focus() }}>Voltar à lista</Button>
        </div>
      ) : visible.length === 0 ? (
        <p role="status" className="text-sm">{filter === 'today' ? 'Nenhuma revisão para hoje.' : 'Nenhuma questão neste filtro.'}</p>
      ) : modules.map((m, module) => {
        const group = visible.filter(e => e.module === module)
        if (!group.length) return null
        return (
          <section key={module} className="grid min-w-0 gap-3 border border-border bg-card p-4">
            <h3 className="text-base">{m.number} · {m.title}</h3>
            <Link className="text-sm text-primary underline" to={`/modulo/${module}?aba=conceito`}>Rever aula de {m.title}</Link>
            {group.map(e => (
              <div key={e.index} className="grid min-w-0 gap-2 border-t border-border pt-3">
                <p className="text-sm [overflow-wrap:anywhere]">{m.questions[e.index].title}</p>
                <p className="text-xs text-muted-foreground">
                  Erros registrados · {e.errors} · {e.pending ? 'Pendente' : 'Resolvida'}{e.due && ` · Revisão em ${formatDay(e.due)}`}
                </p>
                <Button className="justify-self-start" size="sm" onClick={() => setActive(e)}>
                  {e.errors ? 'Tentar novamente' : 'Revisar questão'}
                  <span className="sr-only"> {e.index + 1} do módulo {m.number}</span>
                </Button>
              </div>
            ))}
          </section>
        )
      })}
    </section>
  )
}
