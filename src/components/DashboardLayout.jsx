import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icon.jsx'
import { DASHBOARD_PATHS as D, PUBLIC_PATHS as P, dashboardPath } from '../routes/paths.js'

// Tiap jenis konten punya menu sendiri: layanan, paket, dan Acara tidak digabung.
const NAV_GROUPS = [
  {
    label: 'Menu utama',
    items: [
      { label: 'Ringkasan', to: D.root, end: true },
      { label: 'Pesanan', to: D.orders, pending: true },
    ],
  },
  {
    label: 'Data & keuangan',
    items: [
      { label: 'Klien', to: D.clients },
      { label: 'Keuangan', to: D.finance },
      { label: 'Kalender', to: D.calendar },
    ],
  },
  {
    label: 'Kelola konten',
    items: [
      { label: 'Layanan', to: D.services },
      { label: 'Kelola paket', to: D.packages },
      { label: 'Kelola Acara', to: D.projects },
      { label: 'Link Acara Pengantin', to: D.eventLinks },
      { label: 'Linktree', to: D.linktree },
      { label: 'Template', to: D.templates },
    ],
  },
  {
    label: 'Akun',
    items: [
      { label: 'Profil', to: D.profile },
      { label: 'Pengaturan', to: D.settings },
    ],
  },
]

function DashboardNavGroups({ groupClassName, pending, onNavigate }) {
  return NAV_GROUPS.map((group) => (
    <div className={groupClassName} key={group.label}>
      <p className="dash__nav-label">{group.label}</p>
      <ul>
        {group.items.map((section) => (
          <li key={section.to}>
            <NavLink
              className="dash__link"
              to={section.to}
              end={section.end}
              onClick={onNavigate}
            >
              {section.label}
              {section.pending && pending > 0 && (
                <span className="count-badge">{pending}</span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  ))
}

export default function DashboardLayout() {
  const { auth, logout, orders, settings } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const mobileMenuRef = useRef(null)
  const pending = settings.notifications
    ? orders.filter((order) => order.status === 'Menunggu').length
    : 0
  const currentMenuItem = NAV_GROUPS.flatMap((group) => group.items).find((item) => {
    const target = item.end ? D.root : dashboardPath(item.to)
    return location.pathname === target || (!item.end && location.pathname.startsWith(`${target}/`))
  })

  useEffect(() => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false
  }, [location.pathname])

  function closeMobileMenu() {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false
  }

  function handleSignOut() {
    logout()
    navigate(P.home, { replace: true })
  }

  const initials = String(auth.user?.name ?? 'Admin')
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="dash">
      <aside className="dash__side" aria-label="Dashboard">
        <div className="dash__user">
          <span className="dash__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="dash__user-text">
            <span className="dash__user-name">{auth.user?.name ?? 'Admin'}</span>
            <span className="dash__user-email">{auth.user?.email ?? '—'}</span>
          </span>
        </div>

        <nav className="dash__nav" aria-label="Menu dashboard">
          <DashboardNavGroups groupClassName="dash__nav-group" pending={pending} />
        </nav>

        <details className="dash__mobile-menu" ref={mobileMenuRef}>
          <summary className="dash__mobile-menu-summary">
            <span className="dash__mobile-menu-copy">
              <span>Halaman aktif</span>
              <strong>{currentMenuItem?.label ?? 'Menu dashboard'}</strong>
            </span>
            <Icon name="chevron-down" size={16} />
          </summary>
          <div className="dash__mobile-menu-panel">
            <nav className="dash__mobile-nav" aria-label="Menu dashboard">
              <DashboardNavGroups
                groupClassName="dash__mobile-nav-group"
                pending={pending}
                onNavigate={closeMobileMenu}
              />
            </nav>
            <div className="dash__mobile-menu-footer">
              <span>Data tersimpan di Supabase.</span>
              <button type="button" className="btn btn--ghost btn--sm" onClick={handleSignOut}>
                Keluar
              </button>
            </div>
          </div>
        </details>

        <p className="dash__side-note">Data tersimpan di Supabase.</p>
        <button type="button" className="btn btn--ghost btn--sm dash__signout" onClick={handleSignOut}>
          Keluar
        </button>
      </aside>

      <div className="dash__content">
        <Suspense
          fallback={
            <div className="page">
              <p className="panel__note" role="status">Memuat halaman…</p>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
