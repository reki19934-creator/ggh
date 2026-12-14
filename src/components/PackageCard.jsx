import { formatProductPrice } from '../data/products.js'

// Daftar isi paket dipakai beranda dan halaman paket supaya penomorannya konsisten.
// `role="list"` dipertahankan karena CSS flex + list-style:none menghapus
// semantik daftar di Safari.
export function PackageFeatures({ items, name }) {
  return (
    <ul className="wf-package__features" role="list" aria-label={`Isi paket ${name}`}>
      {items.map((item, index) => (
        <li key={item}>
          <span className="wf-package__num" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

// Satu paket = satu kartu bergaya beranda: gambar, deskripsi, fitur ringkas,
// harga, dan aksi checkout. Footer memakai tombol asli karena kartu ini
// bukan tautan tunggal.
export default function PackageCard({ product, onOrder, className = '' }) {
  const chips = [product.duration ?? 'Max 3 hours', ...(product.features ?? []).slice(0, 3)]

  return (
    <article className={`wf-package${className ? ` ${className}` : ''}`} id={product.id}>
      <div className="wf-package__img">
        <img src={product.image} alt={`${product.name} — ${product.tagline}`} loading="lazy" />
      </div>
      <div className="wf-package__body">
        <p className="wf-lbl">{product.eyebrow}</p>
        <h3>{product.name}</h3>
        <p className="wf-package__desc">{product.description}</p>
        <PackageFeatures items={chips} name={product.name} />
        <footer className="wf-package__foot">
          <strong>{formatProductPrice(product)}</strong>
          <div className="wf-package__actions">
            <button
              type="button"
              className="wf-btn wf-btn--ink wf-btn--sm"
              onClick={() => onOrder(product, true)}
            >
              Pesan &amp; checkout <i aria-hidden="true">→</i>
            </button>
            <button
              type="button"
              className="wf-btn wf-btn--line wf-btn--sm"
              onClick={() => onOrder(product, false)}
            >
              Tambah paket
            </button>
          </div>
        </footer>
      </div>
    </article>
  )
}
