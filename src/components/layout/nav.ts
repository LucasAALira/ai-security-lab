import {
  Award, BookOpen, BookOpenCheck, Bookmark, Bot, Boxes, Braces, BriefcaseBusiness, ChartNoAxesColumn,
  ClipboardCheck, Clock3, CodeXml, Compass, FileSearch, Flame, FlaskConical, GraduationCap, Library,
  ListChecks, Map, Network, Route, ScrollText, Search, Settings, ShieldCheck, Store, Swords, Telescope,
  Trophy, type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  hint: string
  icon: LucideIcon
  to: string
  nativeOnly?: boolean
  related?: string[]
}

export interface NavGroup extends NavItem {
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  { label: 'Jornada', hint: 'Retomar os estudos', to: '/', icon: Flame, items: [] },
  {
    label: 'Estudar', hint: 'Aulas e revisão', to: '/estudar', icon: BookOpen,
    items: [
      { label: 'Trilha de módulos', hint: 'Fogueiras e chefes', to: '/trilha', icon: Route, related: ['/chefe'] },
      { label: 'Arquivos', hint: 'Áreas, módulos e aulas', to: '/areas', icon: Boxes },
      { label: 'Módulos de estudo', hint: 'Filtrar por tema ou buscar por nome', to: '/modulos', icon: GraduationCap, related: ['/modulo'] },
      { label: 'Revisão com vidas', hint: 'Refazer questões já acertadas', to: '/revisao', icon: BookOpenCheck },
      { label: 'Pré-requisitos', hint: 'Fundamentos e ordem sugerida', to: '/requisitos', icon: ClipboardCheck },
      { label: 'Explorar o conteúdo', hint: 'Buscar em todas as áreas', to: '/explorar', icon: Search },
    ],
  },
  {
    label: 'Praticar', hint: 'Exercícios e casos', to: '/praticar', icon: Swords,
    items: [
      { label: 'Provações', hint: 'Desafios de código', to: '/desafios', icon: Braces },
      { label: 'Campanhas', hint: 'Missões investigativas', to: '/campanhas', icon: Map },
      { label: 'Casos reais', hint: 'Incidentes documentados', to: '/casos', icon: FileSearch },
      { label: 'Escrutínio', hint: 'Treino de análise de código', to: '/analise', icon: CodeXml },
      { label: 'Modo Arquiteto', hint: 'Revisões de arquitetura', to: '/arquiteto', icon: Network },
      { label: 'Laboratório de prompt', hint: 'Comparar defesas em uma simulação', to: '/laboratorio', icon: FlaskConical },
      { label: 'Cenários por porte', hint: 'Escolher uma empresa e propor correções', to: '/cenarios', icon: BriefcaseBusiness },
      { label: 'Ferramentas e pentest LLM', hint: 'Leitura técnica', to: '/pentest', icon: Bot },
    ],
  },
  {
    label: 'Progresso', hint: 'Metas e recompensas', to: '/progresso', icon: ChartNoAxesColumn,
    items: [
      { label: 'Contratos', hint: 'Missões do dia', to: '/contratos', icon: ScrollText },
      { label: 'Tarefas e XP', hint: 'Pendências e evolução por trilha', to: '/tarefas', icon: ListChecks },
      { label: 'Relicário', hint: 'Conquistas e backup', to: '/conquistas', icon: Award },
      { label: 'Sala de troféus', hint: 'Relíquias expostas', to: '/sala-de-trofeus', icon: Trophy },
      { label: 'Mercador', hint: 'Usar moedas e trocar equipamentos', to: '/loja', icon: Store },
      { label: 'Tempo de estudo', hint: 'Horas e dias de atividade', to: '/tempo', icon: Clock3 },
      { label: 'Crônicas', hint: 'Histórico de batalhas', to: '/cronicas', icon: ShieldCheck, related: ['/errantes'] },
      { label: 'Configurações', hint: 'Dificuldade e modo deus', to: '/configuracoes', icon: Settings, nativeOnly: true },
    ],
  },
  {
    label: 'Biblioteca', hint: 'Textos e fontes', to: '/biblioteca', icon: Library,
    items: [
      { label: 'Matérias', hint: 'Textos completos dos módulos', to: '/materias', icon: Bookmark },
      { label: 'Cobertura de frameworks', hint: 'Ver onde cada tema é abordado', to: '/cobertura', icon: Compass },
      { label: 'Referências', hint: 'Normas e documentos consultados', to: '/referencias', icon: BookOpen },
      { label: 'Em breve', hint: 'Próximos conteúdos', to: '/em-breve', icon: Telescope },
    ],
  },
]

export function containsPage(item: NavItem, pathname: string) {
  return [item.to, ...(item.related ?? [])].some((path) => pathname === path || pathname.startsWith(path + '/'))
}

export function groupOf(pathname: string) {
  return navGroups.find((g) => g.to === pathname || g.items.some((item) => containsPage(item, pathname)))
}

export function visibleItems(group: NavGroup, native: boolean) {
  return group.items.filter((item) => !item.nativeOnly || native)
}
