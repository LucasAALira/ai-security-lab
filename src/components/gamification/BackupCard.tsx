import { Download, HardDrive, Upload } from 'lucide-react'
import { useId, useRef, useState, useSyncExternalStore } from 'react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatNumber } from '@/lib/format'
import { backupFileName, exportProgress, parseBackup, summary, type StudyState } from '@/lib/progress'
import { isNativeApp, shareBackupFile } from '@/lib/native'
import { useProgress } from '@/state/ProgressProvider'

interface Pending {
  state: StudyState
  exportedAt: string | null
  xp: number
  medals: number
}

/** Exportar e importar o progresso. O site é só local: o arquivo é o único jeito de levar o
 *  progresso para outro navegador ou aparelho. Importar substitui o progresso atual, então confirma antes. */
export function BackupCard() {
  const { state, store, ctx } = useProgress()
  const hasCopy = useSyncExternalStore(store.subscribe, store.hasCopy)
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const confirmed = useRef(false)
  const status = useRef<HTMLParagraphElement>(null)
  const [operation, setOperation] = useState<'undo' | 'forget' | null>(null)
  function restoreFocus(event: Event) {
    event.preventDefault()
    if (confirmed.current) status.current?.focus()
    else trigger.current?.focus()
    confirmed.current = false
  }
  function report(ok: boolean, success: string) {
    confirmed.current = true
    setMessage(ok ? { tone: 'ok', text: success } : {
      tone: 'error', text: 'Operação cancelada. Confira a cópia, o espaço livre e a permissão de armazenamento. Seu progresso foi mantido.',
    })
  }
  const statusId = useId()
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)

  const doExport = async () => {
    // No app Android não há "Downloads" do navegador: o arquivo vai para o compartilhamento do sistema.
    if (isNativeApp()) {
      try {
        const name = await shareBackupFile(backupFileName(), exportProgress(state))
        setMessage({ tone: 'ok', text: `Arquivo ${name} pronto. Escolha onde guardar (Drive, Arquivos, e-mail): ele é a única cópia fora deste aparelho.` })
      } catch {
        setMessage({ tone: 'error', text: 'O compartilhamento foi cancelado ou não abriu. Nada mudou no seu progresso; tente de novo.' })
      }
      return
    }
    const blob = new Blob([exportProgress(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName()
    document.body.append(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setMessage({ tone: 'ok', text: `Arquivo ${a.download} gerado. Guarde-o: ele é a única cópia fora deste navegador.` })
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    const result = await file.text().then(parseBackup).catch(() => ({ ok: false as const, error: 'Não foi possível ler o arquivo.' }))
    if (input.current) input.current.value = ''
    if (!result.ok) {
      setPending(null)
      setMessage({ tone: 'error', text: result.error })
      return
    }
    const sm = summary(result.state, ctx)
    setMessage(null)
    setPending({ state: result.state, exportedAt: result.exportedAt, xp: sm.xp, medals: sm.medals })
  }

  const confirm = () => {
    if (!pending) return
    report(store.importBackup(pending.state), 'Progresso importado. Você pode desfazer a última importação neste navegador.')
    setPending(null)
  }

  const current = summary(state, ctx)

  return (
    <Card className="min-w-0 gap-4 p-5 [&_button]:h-auto [&_button]:max-w-full [&_button]:whitespace-normal">
      <div className="flex items-start gap-3">
        <HardDrive className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h3 className="text-base font-semibold">Backup do progresso</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Seu progresso fica salvo neste navegador (armazenamento local), sem conta e sem servidor. Ele <strong className="text-foreground">não é sincronizado entre dispositivos</strong>: para levar
            o progresso a outro aparelho, exporte o arquivo aqui e importe lá.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={doExport}>
          <Download aria-hidden="true" />
          Exportar progresso
        </Button>
        <Button variant="outline" onClick={e => { trigger.current = e.currentTarget; input.current?.click() }}>
          <Upload aria-hidden="true" />
          Importar progresso
        </Button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-label="Arquivo de backup do progresso (JSON)"
          aria-describedby={statusId}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {hasCopy && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={e => { trigger.current = e.currentTarget; setOperation('undo') }}>Desfazer última importação</Button>
          <Button variant="outline" onClick={e => { trigger.current = e.currentTarget; setOperation('forget') }}>Excluir cópia local</Button>
        </div>
      )}
      <p ref={status} tabIndex={-1} id={statusId} role="status" className={message?.tone === 'error' ? 'text-[13px] text-destructive' : 'text-[13px] text-muted-foreground'}>
        {message?.text ?? ''}
      </p>

      <AlertDialog open={operation !== null} onOpenChange={open => !open && setOperation(null)}>
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={restoreFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>{operation === 'undo' ? 'Restaurar o progresso anterior?' : 'Excluir a cópia local?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {operation === 'undo' ? 'Você perderá as alterações feitas desde a importação. Exporte o progresso atual se quiser guardá-lo.' : 'O progresso atual será mantido. Não será possível desfazer a importação.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              if (operation === 'undo') {
                const ok = store.undoImport()
                report(ok, store.hasCopy() ? 'Progresso restaurado. Não foi possível excluir a cópia local.' : 'Progresso anterior restaurado.')
              }
              else report(store.forgetImport(), 'Cópia local excluída.')
            }}>Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={restoreFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>Substituir o progresso deste navegador?</AlertDialogTitle>
            <AlertDialogDescription>
              O arquivo{pending?.exportedAt ? ` exportado em ${new Date(pending.exportedAt).toLocaleDateString('pt-BR')}` : ''} tem {pending ? formatNumber(pending.xp) : 0} XP e {pending?.medals ?? 0} conquistas. O progresso atual tem {formatNumber(current.xp)} XP e {current.medals}{' '}
              conquistas e será substituído. Uma cópia local substituirá a anterior e permitirá desfazer esta importação mesmo após recarregar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirm}>Substituir progresso</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
