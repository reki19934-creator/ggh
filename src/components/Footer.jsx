import { Link } from 'react-router-dom'
import { BRAND, BUSINESS_NAME, ADMIN_WA_DISPLAY, waLink } from '../data/brand.js'
import { useStore } from '../context/StoreContext.jsx'

const columnsFor = (categories) => [
  {
    title: 'Halaman',
    links: [
      { label: 'Beranda', to: '/' },
      { label: 'Acara', to: '/proyek' },
      { label: 'Paket', to: '/paket' },
      { label: 'Layanan', to: '/kategori' },
      { label: 'Linktree', to: '/linktree' },
    ],
  },
  {
    title: 'Jenis booth',
    links: categories.map((category) => ({
      label: category.label,
      to: `/kategori/${category.slug}`,
    })),
  },
  {
    title: 'Akun',
    links: [
      { label: 'Masuk', to: '/login' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Pesanan', to: '/dashboard/orders' },
    ],
  },
  {
    title: 'Kontak',
    links: [
      { label: 'Instagram @waktufoto', to: '/', external: 'https://www.instagram.com/waktufoto/' },
      { label: `Kontak Admin ${ADMIN_WA_DISPLAY}`, to: '/', external: waLink('Halo Waktu Foto, saya ingin bertanya soal Photobooth, Hellobooth, atau Videobooth 360.') },
      { label: 'Bantuan pemesanan', to: '/paket' },
      { label: 'Cek pesanan', to: '/dashboard/orders' },
    ],
  },
]

export default function Footer() {
  const { categories } = useStore()
  const columns = columnsFor(categories)

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__note">
          {BUSINESS_NAME} — hadir di momen yang ingin Anda simpan.
        </p>
        <div className="footer__cols">
          {columns.map((col) => (
            <nav key={col.title} className="footer__col" aria-label={col.title}>
              <h2 className="footer__col-title">{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.external} target="_blank" rel="noreferrer">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer__legal">
          <p>Copyright © 2026 {BRAND}. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
