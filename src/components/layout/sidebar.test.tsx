import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { progressContext } from '@/data/progress-context'
import { migrateLegacyUrl, sectionPath } from '@/lib/legacy-url'
import { DirectoryPage } from '@/pages/DirectoryPage'
import { HomePage } from '@/pages/HomePage'
import { SectionPage } from '@/pages/SectionPage'
import { ProgressProvider } from '@/state/ProgressProvider'
import { createProgressStore } from '@/state/progress-store'
import { Sidebar } from './Sidebar'
import { groupOf, navGroups, visibleItems } from './nav'

function openPage(path = '/') {
  const store = createProgressStore({ storage: null, ctx: progressContext })
  render(
    <MemoryRouter initialEntries={[path]}>
      <ProgressProvider store={store}>
        <Sidebar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            {navGroups.slice(1).map((g) => <Route key={g.to} path={g.to} element={<DirectoryPage group={g} />} />)}
            <Route path="/cenarios/:caso" element={<SectionPage />} />
            <Route path="*" element={<SectionPage />} />
          </Routes>
        </main>
      </ProgressProvider>
    </MemoryRouter>,
  )
  return within(screen.getByRole('navigation', { name: 'Navegação principal' }))
}

describe('navegação por páginas', () => {
  it('expõe cinco links únicos e destaca a Jornada na raiz', () => {
    const nav = openPage()
    expect(nav.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/', '/estudar', '/praticar', '/progresso', '/biblioteca'])
    expect(nav.getByRole('link', { current: 'page' })).toHaveAttribute('href', '/')
    expect(screen.queryByText('Contratos do dia')).not.toBeInTheDocument()
  })

  it('abre Praticar e o laboratório em telas distintas', async () => {
    const user = userEvent.setup()
    const nav = openPage()
    await user.click(nav.getByRole('link', { name: /Praticar/ }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Praticar')
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: /Laboratório de prompt/ }))
    expect(nav.getByRole('link', { current: 'location' })).toHaveAttribute('href', '/praticar')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Laboratório')
    expect(screen.queryByTestId('jornada')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Opções de Praticar' })).not.toBeInTheDocument()
  })

  it('mantém um grupo por destino, inclusive nas páginas internas', () => {
    const items = navGroups.flatMap((g) => [g, ...g.items])
    expect(new Set(items.map((i) => i.to)).size).toBe(items.length)
    for (const g of navGroups) {
      for (const item of g.items) {
        expect(item.to).not.toContain('?')
        expect(groupOf(item.to)).toBe(g)
      }
    }
    expect(groupOf('/modulo/2')?.to).toBe('/estudar')
    expect(groupOf('/materias/lgpd-ia')?.to).toBe('/biblioteca')
    expect(groupOf('/cenarios/small-docs')?.to).toBe('/praticar')
    expect(groupOf('/errantes/geada')?.to).toBe('/progresso')
  })

  it('só oferece configurações no app', () => {
    const group = groupOf('/progresso')!
    expect(visibleItems(group, false).map((i) => i.to)).not.toContain('/configuracoes')
    expect(visibleItems(group, true).map((i) => i.to)).toContain('/configuracoes')
  })

  it('migra favoritos de duas gerações sem abrir a tela inicial', () => {
    openPage('/?secao=hoje')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contratos do dia')
    expect(screen.queryByTestId('jornada')).not.toBeInTheDocument()
    expect(migrateLegacyUrl({ search: '', hash: '#trilhas' })).toBe('#/modulos')
    expect(migrateLegacyUrl({ search: '?modulo=2', hash: '#trilhas' })).toBe('#/modulo/2')
    expect(sectionPath('fontes')).toBe('/materias')
    expect(sectionPath('constructor')).toBeUndefined()
  })

  it('preserva a trilha escolhida e abre somente o cenário solicitado', async () => {
    const user = userEvent.setup()
    openPage('/tarefas')
    const main = within(screen.getByRole('main'))
    await user.click(main.getByText('Ver XP, trilhas e sugestões'))
    expect(main.getAllByRole('link', { name: 'Ver módulos da trilha' })[0].getAttribute('href')).toMatch(/^\/modulos\?trilha=.+/)
    await user.click(main.getAllByRole('link', { name: 'Resolver cenário' })[0])
    expect(main.getByRole('heading', { level: 1 })).toHaveTextContent('Chatbot da loja')
    expect(main.queryByRole('group', { name: 'Porte da empresa' })).not.toBeInTheDocument()
  })
})
