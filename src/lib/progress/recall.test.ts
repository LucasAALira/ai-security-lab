import { expect, it } from 'vitest'
import { progressContext as ctx } from '@/data/progress-context'
import { applyAction, emptyState, exportProgress, parseBackup, summary } from './index'
import { notebook } from './recall'

const question = { module: 0, index: 0 }
const date = new Date(2026, 11, 31, 23, 59)
it('preserva erros antigos, corrige pendências e não repete XP', () => {
  const old = emptyState()
  old.modules[0].misses[0] = 2
  const backup = parseBackup(exportProgress(old))
  if (!backup.ok) throw Error(backup.error)
  expect(notebook(backup.state, '2026-12-31')[0]).toMatchObject({ pending: true, errors: 2 })
  const solved = applyAction(backup.state, { ...question, type: 'answer' }, ctx, date).state
  const missed = applyAction(solved, { ...question, type: 'recall', correct: false }, ctx, date).state
  const retry = applyAction(missed, { ...question, type: 'recall', correct: true }, ctx, date)
  expect(retry.events).toEqual([])
  expect(summary(solved, ctx).xp).toBe(summary(retry.state, ctx).xp)
  expect(notebook(retry.state, '2026-12-31')[0]).toMatchObject({ pending: false, errors: 3 })
})
it('vira o ano no calendário local, inclui atrasos e encerra os intervalos de 1, 3 e 7 dias', () => {
  let s = applyAction(emptyState(), { ...question, type: 'answer' }, ctx, date).state
  expect(notebook(s, '2026-12-31')[0].ready).toBe(false)
  expect(notebook(s, '2027-01-01')[0].ready).toBe(true)
  expect(notebook(s, '2027-01-02')[0].ready).toBe(true)
  for (const [day, due] of [[1, '2027-01-04'], [4, '2027-01-11'], [11, '']] as const) {
    s = applyAction(s, { ...question, type: 'recall', correct: true }, ctx, new Date(2027, 0, day)).state
    expect(notebook(s, '2027-01-11')[0].due).toBe(due)
  }
})

it('guarda a fila no backup, não antecipa e reinicia após um erro', () => {
  const solved = applyAction(emptyState(), { ...question, type: 'answer' }, ctx, date).state
  const early = applyAction(solved, { ...question, type: 'recall', correct: true }, ctx, date).state
  const backup = parseBackup(exportProgress(early))
  if (!backup.ok) throw Error(backup.error)
  expect(notebook(backup.state, '2026-12-31')[0].due).toBe('2027-01-01')
  const missed = applyAction(backup.state, { ...question, type: 'recall', correct: false }, ctx, new Date(2027, 0, 1)).state
  expect(notebook(missed, '2027-01-01')[0]).toMatchObject({ pending: true, due: '2027-01-02' })
})
