import { describe, it, expect } from 'vitest'
import { progressContext as ctx } from '@/data/progress-context'
import { emptyState, STORAGE_KEY } from '@/lib/progress'
import { createProgressStore } from './progress-store'

function setup() {
  const data = new Map<string, string>()
  let failure = ''
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem(k: string, value: string) {
      if (failure === k) throw new Error('quota')
      data.set(k, value)
    },
    removeItem(k: string) { data.delete(k) },
  }
  const open = () => createProgressStore({ storage, ctx })
  const store = open()
  store.dispatch({ type: 'answer', module: 0, index: 0 })
  return { store, open, fail: (key: string) => { failure = key } }
}

describe('cópia da última importação', () => {
  it('restaura após recarregar e permite excluir a cópia', () => {
    const { store, open } = setup()
    expect(store.importBackup(emptyState())).toBe(true)
    expect(open().getState().modules[0].solved[0]).toBe(false)
    expect(open().undoImport()).toBe(true)
    expect(open().getState().modules[0].solved[0]).toBe(true)
    expect(open().hasCopy()).toBe(false)
    expect(open().importBackup(emptyState())).toBe(true)
    expect(open().forgetImport()).toBe(true)
    expect(open().undoImport()).toBe(false)
  })
  it('preserva a cópia anterior em falha de importação ou restauração', () => {
    const { store, open, fail } = setup()
    expect(store.importBackup(emptyState())).toBe(true)
    fail(STORAGE_KEY)
    expect(store.importBackup(emptyState())).toBe(false)
    expect(store.undoImport()).toBe(false)
    expect(open().getState().modules[0].solved[0]).toBe(false)
    fail('')
    expect(open().undoImport()).toBe(true)
    expect(open().getState().modules[0].solved[0]).toBe(true)
  })
  it.each([STORAGE_KEY, STORAGE_KEY + '.ultima-importacao'])('preserva o progresso quando falta espaço em %s', key => {
    const { store, open, fail } = setup()
    fail(key)
    expect(store.importBackup(emptyState())).toBe(false)
    expect(store.getState().modules[0].solved[0]).toBe(true)
    expect(open().getState().modules[0].solved[0]).toBe(true)
  })
})
