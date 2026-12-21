import { MODULE_COUNT } from '@/lib/progress'

/** Só os identificadores conhecidos podem redirecionar para outra página. */
const sections = new Map(Object.entries({
  inicio: '/', proximo: '/', areas: '/areas', hoje: '/contratos', tempo: '/tempo',
  cronicas: '/cronicas', relicario: '/conquistas', tarefas: '/tarefas', medalhas: '/conquistas',
  requisitos: '/requisitos', trilhas: '/modulos', laboratorio: '/laboratorio',
  cenarios: '/cenarios', pentest: '/pentest', fontes: '/materias',
}))

export const sectionPath = (id: string) => sections.get(id)

/** Endereços antigos abertos diretamente, antes de montar o HashRouter. */
export function migrateLegacyUrl({ search, hash }: { search: string; hash: string }): string | null {
  const modulo = new URLSearchParams(search).get('modulo')
  if (modulo !== null && /^\d+$/.test(modulo) && Number(modulo) < MODULE_COUNT) return `#/modulo/${Number(modulo)}`
  const path = sectionPath(hash.replace(/^#/, ''))
  return path ? '#' + path : null
}
