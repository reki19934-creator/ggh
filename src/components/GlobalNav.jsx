import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { BRAND } from '../data/brand.js'
import { PUBLIC_PATHS as P, DASHBOARD_PATHS as D } from '../routes/paths.js'

// Empat pintu utama; semua halaman kategori tetap tersedia lewat submenu Layanan.
const NAV_LINKS = [
  { label: 'Beranda', to: P.home },
  { label: 'Acara', to: P.projects },
  { label: 'Paket', to: P.packages },
  { label: 'Layanan', to: P.categories },
]

export default function GlobalNav() {
  const { auth, categories } = useStore()
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const location = useLocation()

  // Tutup panel mobile setiap kali pindah halaman.
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Nav mengecil setelah halaman digulir, mengikuti pola header editorial.
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`gnav${compact ? ' is-compact' : ''}`}>
      <nav className="gnav__inner" aria-label="Navigasi utama">
        <Link className="gnav__logo" to={P.home} aria-label={`${BRAND} — beranda`}>
          <span className="gnav__brand">{BRAND}</span>
        </Link>

        <button
          type="button"
          className="gnav__toggle"
          aria-expanded={open}
          aria-controls="globalnav-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="gnav__toggle-bar" aria-hidden="true" />
          <span className="gnav__toggle-bar" aria-hidden="true" />
          <span className="visually-hidden">{open ? 'Tutup menu' : 'Buka menu'}</span>
        </button>

        <ul id="globalnav-menu" className={`gnav__menu${open ? ' is-open' : ''}`}>
          {NAV_LINKS.map((l) => (
            <li key={l.label} className={l.label === 'Layanan' ? 'gnav__services' : undefined}>
              <NavLink to={l.to} end={l.to === P.home}>
                {l.label}
              </NavLink>
              {l.label === 'Layanan' && (
                <ul className="gnav__submenu" aria-label="Daftar layanan">
                  <li>
                    <NavLink to={P.categories} end>
                      Semua booth
                    </NavLink>
                  </li>
                  {categories.map((category) => (
                    <li key={category.slug}>
                      <NavLink to={`${P.categories}/${category.slug}`}>{category.label}</NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li className="gnav__sep" aria-hidden="true" />
          {auth.user ? (
            <li>
              <NavLink to={D.root}>Dashboard</NavLink>
            </li>
          ) : (
            <li>
              <NavLink to={P.login}>Masuk</NavLink>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
