import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { BRAND_TAGLINE } from '../data/brand.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function Linktree() {
  const { linktreeLinks } = useStore()
  const links = linktreeLinks
    .filter((link) => link.is_active)
    .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id))

  usePageTitle('Linktree')

  return (
    <section className="linktree-page" aria-labelledby="linktree-title">
      <div className="linktree-page__inner">
        <img
          className="linktree-page__cover"
          src="/Desain%20tanpa%20judul.png"
          alt="Photobooth Waktu Foto untuk acara pernikahan"
        />
        <header className="linktree-page__intro">
          <p>{BRAND_TAGLINE}</p>
          <h1 id="linktree-title">Waktu Foto</h1>
          <span>Temukan layanan dan hubungi kami melalui tautan berikut.</span>
        </header>
        <nav className="linktree-page__links" aria-label="Tautan Waktu Foto">
          {links.map((link, index) => (
            <a
              className="linktree-link"
              href={link.url}
              key={link.id}
              target="_blank"
              rel="noreferrer"
            >
              <span className="linktree-link__index">{String(index + 1).padStart(2, '0')}</span>
              <span className="linktree-link__copy">
                <strong>{link.title}</strong>
                {link.description && <small>{link.description}</small>}
              </span>
              <Icon name="arrow-right" size={18} />
            </a>
          ))}
          {links.length === 0 && (
            <p className="linktree-page__empty">Tautan sedang diperbarui.</p>
          )}
        </nav>
        <footer className="linktree-page__footer">
          <a
            className="linktree-page__instagram"
            href="https://www.instagram.com/waktufoto/"
            target="_blank"
            rel="noreferrer"
          >
            <span aria-hidden="true">IG</span>
            @waktufoto
          </a>
          <Link to="/">Kembali ke beranda</Link>
        </footer>
      </div>
    </section>
  )
}