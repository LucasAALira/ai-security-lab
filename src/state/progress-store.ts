import {
  applyAction,
  exportProgress,
  parseBackup,
  emptyState,
  loadState,
  saveState,
  STORAGE_KEY,
  type Action,
  type ApplyResult,
  type ProgressContext,
  type StudyState,
} from '@/lib/progress'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>
const UNDO = STORAGE_KEY + '.ultima-importacao'

export interface ProgressStore {
  importBackup(next: StudyState): boolean
  undoImport(): boolean
  forgetImport(): boolean
  hasCopy(): boolean
  getState(): StudyState
  /** false quando o navegador recusou gravar (modo privado, cota cheia ou bloqueio). */
  getStorageOk(): boolean
  subscribe(listener: () => void): () => void
  /** Chamado a cada ação, inclusive as recusadas, com o resultado e os eventos. */
  onResult(listener: (result: ApplyResult, action: Action) => void): () => void
  dispatch(action: Action): ApplyResult
  /** Troca todo o progresso (importação de backup): grava e avisa a interface. */
  replace(next: StudyState): void
  /** Relê o armazenamento (outra aba mudou o progresso). */
  reload(): void
  /** Reage a um evento `storage` do navegador. */
  handleStorageEvent(event: Pick<StorageEvent, 'key'>): void
}

/** Acesso seguro: em alguns navegadores só ler `localStorage` já lança erro. */
export function browserStorage(): StorageLike | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function createProgressStore(options: { storage: StorageLike | null; ctx: ProgressContext; now?: () => Date }): ProgressStore {
  const { storage, ctx, now = () => new Date() } = options
  let state = storage ? loadState(storage) : emptyState()
  let storageOk = storage !== null
  const listeners = new Set<() => void>()
  const resultListeners = new Set<(result: ApplyResult, action: Action) => void>()
  const emit = () => listeners.forEach((l) => l())
  const reload = () => {
    if (!storage) return
    state = loadState(storage)
    emit()
  }

  function forgetImport() {
    if (!storage) return false
    try {
      if (storage.removeItem) storage.removeItem(UNDO)
      else storage.setItem(UNDO, '')
      return !storage.getItem(UNDO)
    } catch { return false }
  }
  function hasCopy() {
    try { return Boolean(storage?.getItem(UNDO)) } catch { return false }
  }

  return {
    hasCopy,
    forgetImport() {
      const removed = forgetImport()
      if (removed) emit()
      return removed
    },
    importBackup(next) {
      if (!storage) return false
      try {
        const previous = storage.getItem(UNDO)
        const copy = exportProgress(state, now())
        if (!parseBackup(copy).ok) return false
        storage.setItem(UNDO, copy)
        // setItem é atômico por chave. Se a segunda gravação falhar,
        // restaure também a cópia da importação anterior.
        let committed = false
        try {
          committed = storage.getItem(UNDO) === copy && saveState(storage, next)
        } finally {
          if (!committed) {
            if (previous) storage.setItem(UNDO, previous)
            else forgetImport()
          }
        }
        if (!committed) return false
      } catch { return false }
      storageOk = true
      state = next
      emit()
      return true
    },
    undoImport() {
      if (!storage) return false
      try {
        const raw = storage.getItem(UNDO)
        if (!raw) return false
        const copy = parseBackup(raw)
        // Apenas o envelope gerado aqui pode restaurar a cópia local.
        if (!copy.ok || !copy.exportedAt || !JSON.parse(raw)?.state?.modules) return false
        if (!saveState(storage, copy.state)) return false
        state = copy.state
      } catch { return false }
      storageOk = true
      forgetImport()
      emit()
      return true
    },
    getState: () => state,
    getStorageOk: () => storageOk,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    onResult(listener) {
      resultListeners.add(listener)
      return () => resultListeners.delete(listener)
    },
    dispatch(action) {
      const result = applyAction(state, action, ctx, now())
      if (result.changed) {
        state = result.state
        if (storage) storageOk = saveState(storage, state)
        emit()
      }
      resultListeners.forEach((l) => l(result, action))
      return result
    },
    replace(next) {
      state = next
      if (storage) storageOk = saveState(storage, state)
      emit()
    },
    reload,
    handleStorageEvent(event) {
      if (event.key === STORAGE_KEY || event.key === null) reload()
      if (event.key === UNDO) emit()
    },
  }
}
