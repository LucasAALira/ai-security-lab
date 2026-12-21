import type { SearchEntry } from '@/data/search-index'
import { isChallengeDone, missionDone, subProgress, type ProgressContext, type StudyState } from './progress'

export const progressLabels = {
  'nao-iniciado': 'Não iniciado',
  'em-andamento': 'Em andamento',
  concluido: 'Concluído',
}
type Status = keyof typeof progressLabels

function status(done: boolean, started: boolean): Status {
  return done ? 'concluido' : started ? 'em-andamento' : 'nao-iniciado'
}

// Calcula uma vez por mudança no progresso. As aulas contam leitura, os
// submódulos incluem a prática e os itens planejados ficam fora dos totais.
export function searchProgress(state: StudyState, ctx: ProgressContext) {
  const groups = new Map<string, Status[]>()
  const subs = new Map<string, Status>()
  const lessons = new Map<string, Status>()
  for (const sub of ctx.curriculum.subs) {
    const p = subProgress(state, sub)
    if (!p) continue
    const classic = sub.legacy === null ? null : state.modules[sub.legacy]
    const started = !!classic?.reads.some(Boolean)
    lessons.set(sub.id, status(!!p.read, started))
    const current = status(p.complete, p.done > 0 || p.practiced || !!classic?.misses.some(Boolean))
    subs.set(sub.id, current)
    for (const key of ['área:' + sub.area, 'módulo:' + sub.module]) {
      const list = groups.get(key) ?? []
      list.push(current)
      groups.set(key, list)
    }
  }
  return ({ kind, id }: Pick<SearchEntry, 'kind' | 'id'>): Status => {
    switch (kind) {
      case 'área':
      case 'módulo': {
        const items = groups.get(kind + ':' + id) ?? []
        return status(items.length > 0 && items.every(s => s === 'concluido'), items.some(s => s !== 'nao-iniciado'))
      }
      case 'submódulo': return subs.get(id) ?? 'nao-iniciado'
      case 'aula': return lessons.get(id) ?? 'nao-iniciado'
      case 'desafio': {
        const c = state.challenges[id]
        return status(isChallengeDone(c), !!(c?.attempts || c?.identified || c?.hints || c?.run.identified))
      }
      case 'arquitetura': {
        const project = state.architect[id]
        return status(!!(project?.evaluated && project.adrDone), !!project?.started)
      }
      case 'caso real':
      case 'análise':
      case 'missão':
        return status(missionDone(state, id), !!(state.missions[id]?.started || state.dossiers[id]))
    }
  }
}
