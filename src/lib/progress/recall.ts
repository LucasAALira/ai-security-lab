import { LIMITS } from './constants'
import { addDays } from './dates'
import type { ModuleState, Recall, StudyState } from './types'

const gaps = [1, 3, 7]

export function recordRecall(m: ModuleState, index: number, correct: boolean, today: string, first = false) {
  m.recall ??= m.solved.map(() => ({ errors: 0, pending: false, due: '', step: 0 }))
  const entry = m.recall[index]
  if (!correct) {
    entry.errors = Math.min(LIMITS.small, entry.errors + 1)
    entry.pending = true
  }
  // Uma prática antecipada não encurta o intervalo nem repete créditos.
  if (correct && !first && !entry.pending && (entry.due > today || entry.step === gaps.length)) return
  entry.step = first || !correct || entry.pending ? 0 : entry.due ? entry.step + 1 : 0
  entry.pending = !correct
  entry.due = entry.step < gaps.length ? addDays(today, gaps[entry.step]) : ''
}

export function notebook(state: StudyState, today: string) {
  return Object.entries(state.modules).flatMap(([key, m]) => m.solved.map((solved, index) => {
    const item: Recall | undefined = m.recall?.[index]
    const errors = m.misses[index] + (item?.errors ?? 0)
    const pending = solved ? !!item?.pending : errors > 0
    const due = solved && (item?.step ?? 0) < gaps.length ? item?.due || today : ''
    return { module: Number(key), index, errors, pending, due, ready: !!due && due <= today }
  }))
}
