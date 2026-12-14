import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import PageHead from '../components/PageHead.jsx'
import { PUBLIC_PATHS } from '../routes/paths.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'

// Indeks keterangan layanan. Halaman ini dan turunannya tidak menjual apa pun:
// semua pemesanan tetap diarahkan ke /paket.
export default function Categories() {
  const { categories } = useStore()

  useReveal()
  usePageTitle('Layanan')

  return (
    <div className="pf-page pf-page--layanan">
      <div className="page page--wide">
        <PageHead
          className="pf-reveal"
          eyebrow="Waktu Foto"
          title="Keterangan booth"
          subtitle="Pelajari Photobooth, Hellobooth, dan Videobooth 360. Pemesanan dilakukan di halaman paket."
          actions={
            <Link className="btn" to={PUBLIC_PATHS.packages}>
              Lihat paket
            </Link>
          }
        />

        <ul className="cat-grid">
          {categories.map((category, index) => (
            <li key={category.slug}>
              <article
                className="cat-card pf-reveal"
                style={{ '--pf-i': index }}
              >
                <Link to={`${PUBLIC_PATHS.categories}/${category.slug}`}>
                  <img src={category.image} alt={`Booth ${category.label}`} loading="lazy" />
                  <div className="cat-card__body">
                    <p className="pd-eyebrow">Booth {String(index + 1).padStart(2, '0')}</p>
                    <h2>{category.label}</h2>
                    <p>{category.description}</p>
                    <span className="link-inline">Baca keterangan</span>
                  </div>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
