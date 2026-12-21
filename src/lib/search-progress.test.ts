import { expect, it } from 'vitest'
import { progressContext as ctx } from '@/data/progress-context'
import { searchIndex } from '@/data/search-index'
import { emptyState } from './progress'
import { searchProgress } from './search-progress'

it('distingue leitura parcial, aula concluída e práticas em andamento', () => {
  const state = emptyState()
  const sub = ctx.curriculum.subs.find(s => s.legacy === 0)!
  const lesson = { kind: 'aula', id: sub.id } as const
  const initial = searchProgress(state, ctx)
  expect(searchIndex.every(r => initial(r) === 'nao-iniciado')).toBe(true)
  state.modules[0].reads[0] = true
  expect(searchProgress(state, ctx)(lesson)).toBe('em-andamento')
  state.modules[0].reads.fill(true)
  const status = searchProgress(state, ctx)
  expect(status(lesson)).toBe('concluido')
  expect(status({ kind: 'submódulo', id: sub.id })).toBe('em-andamento')
  expect(status({ kind: 'área', id: sub.area })).toBe('em-andamento')
})
