import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'

import { formatProductPrice } from '../data/products.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { PUBLIC_PATHS } from '../routes/paths.js'

// Halaman keterangan kategori. Tidak ada tombol beli/checkout di sini:
// semua pemesanan diarahkan ke halaman Paket yang berdiri sendiri.
export default function CategoryInfo() {
  const { slug } = useParams()
  const { products, categories } = useStore()
  const category = categories.find((item) => item.slug === slug)

  useReveal(slug)
  usePageTitle(category ? category.label : 'Layanan tidak ditemukan')

  if (!category) {
    return (
      <div className="page page--narrow pf-page pf-page--detail">
        <h1>Kategori tidak ditemukan</h1>
        <p>Kami tidak menemukan keterangan booth untuk kategori ini.</p>
        <Link className="btn" to={PUBLIC_PATHS.packages}>
          Lihat paket
        </Link>
      </div>
    )
  }

  const related = products.filter((product) => category.packageIds.includes(product.id))

  return (
    <div className="page page--wide pf-page pf-page--layanan-detail">
      <nav className="filter-nav pf-reveal" aria-label="Jenis booth">
        <Link className="chip" to={PUBLIC_PATHS.categories}>
          Semua booth
        </Link>
        {categories.map((item) => (
          <Link
            key={item.slug}
            className={`chip${item.slug === category.slug ? ' is-active' : ''}`}
            to={`${PUBLIC_PATHS.categories}/${item.slug}`}
            aria-current={item.slug === category.slug ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="info-hero">
        <div className="info-hero__copy pf-reveal">
          <p className="pd-eyebrow">{category.eyebrow}</p>
          <h1 className="page-title">{category.label}</h1>
          <p className="info-hero__lead">{category.description}</p>
          <div className="panel__actions">
            <Link className="btn" to={PUBLIC_PATHS.packages}>
              Lihat paket terkait
            </Link>
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.projects}>
              Lihat Acara
            </Link>
          </div>
        </div>
        <img
          className="info-hero__img pf-reveal"
          src={category.image}
          alt={`Booth ${category.label}`}
          fetchpriority="high"
        />
      </section>

      <section
        className="panel pf-reveal"
        aria-label={`Keterangan booth ${category.label}`}
      >
        <h2 className="panel__title">Yang bisa Anda dapatkan</h2>
        <ul className="info-points">
          {category.points.map((point) => (
            <li key={point.title}>
              <strong>{point.title}</strong>
              <span>{point.text}</span>
            </li>
          ))}
        </ul>
        <p className="panel__note">
          Keterangan ini menjelaskan layanan. Pemesanan dan checkout dilakukan di halaman paket.
        </p>
      </section>

      {category.gallery.length > 0 && (
        <section className="gallery" aria-label="Galeri kategori">
          <h2 className="section-heading pf-reveal">Suasana {category.label.toLowerCase()}.</h2>
          <div className="gallery__grid">
            {category.gallery.map((image, index) => (
              <figure
                key={image}
                className="gallery__item pf-reveal"
                style={{ '--pf-i': index % 3 }}
              >
                <img src={image} alt={`Booth ${category.label} — foto ${index + 1}`} loading="lazy" />
                <figcaption>Dokumentasi booth {category.label.toLowerCase()}.</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="info-related" aria-label="Paket terkait">
          <h2 className="section-heading pf-reveal">Paket terkait.</h2>
          <ul>
            {related.map((product, index) => (
              <li key={product.id}>
                <Link
                  to={`/paket#${product.id}`}
                  className="pf-reveal"
                  style={{ '--pf-i': index }}
                >
                  <img src={product.image} alt="" loading="lazy" />
                  <span className="info-related__name">{product.name}</span>
                  <span className="info-related__price">{formatProductPrice(product)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
