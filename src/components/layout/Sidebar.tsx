import { Link, useLocation } from 'react-router'
import { LogoMark } from '@/components/gothic/PageVeil'
import { isNativeApp } from '@/lib/native'
import { containsPage, groupOf, navGroups, visibleItems } from './nav'
import './navigation.css'

const compact = globalThis.matchMedia?.('(max-width: 767px)')
function subscribe(onChange: () => void) {
  compact?.addEventListener?.('change', onChange)
  return () => compact?.removeEventListener?.('change', onChange)
}

export function Sidebar() {
  const { pathname } = useLocation()
  const current = groupOf(pathname)
  const native = isNativeApp()
  return (
    <aside className="lab-nav">
      <Link to="/" className="hidden min-h-12 items-center gap-2 md:flex">
        <LogoMark className="!size-9 shrink-0 !animate-none" />
        <span className="gx-brand">AI Security Lab</span>
      </Link>
      <nav aria-label="Navegação principal" className="lab-tabs">
        {navGroups.map(({ label, hint, to, icon: Icon }) => (
          <Link key={to} to={to} aria-current={pathname === to ? 'page' : current?.to === to ? 'location' : undefined}>
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span>
              <strong>{label}</strong>
              <span className="hidden text-[13px] text-muted-foreground md:block">{hint}</span>
            </span>
          </Link>
        ))}
      </nav>
      {current && current.to !== pathname && (
        <nav aria-label={current.label} className="mt-5 hidden border-t border-border pt-3 md:grid">
          {visibleItems(current, native).map((item) => (
            <Link key={item.to} to={item.to} className="flex min-h-11 items-center gap-2 px-2 text-sm"
              aria-current={item.to === pathname ? 'page' : containsPage(item, pathname) ? 'location' : undefined}>
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </aside>
  )
}
