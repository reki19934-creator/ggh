import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../data/products.js'
import EmptyState from '../components/EmptyState.jsx'
import PageHead from '../components/PageHead.jsx'
import { PUBLIC_PATHS } from '../routes/paths.js'

// Halaman warisan; URL /bag dialihkan ke /paket. Komponennya tetap dirapikan
// agar tidak menyimpan markup lama yang berbeda dari halaman lain.
export default function Bag() {
  const { cartLines, updateQty, removeFromCart, cartSubtotal } = useStore()

  if (cartLines.length === 0) {
    return (
      <EmptyState
        title="Keranjang Anda kosong."
        description="Tambahkan paket untuk ditinjau sebelum checkout."
        action={
          <Link className="btn" to={PUBLIC_PATHS.packages}>
            Lanjut pilih paket
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <PageHead
        title="Keranjang"
        subtitle={`${cartLines.length} item di keranjang Anda.`}
        actions={
          <Link className="btn" to={PUBLIC_PATHS.packages}>
            Checkout
          </Link>
        }
      />

      <section className="panel" aria-label="Isi keranjang">
        <ul className="bag-list">
          {cartLines.map((line) => (
            <li key={`${line.productId}-${line.color}-${line.capacity}`} className="bag-item">
              <img className="bag-item__img" src={line.image} alt="" loading="lazy" />
              <div className="bag-item__info">
                <p className="bag-item__name">{line.name}</p>
                <p className="bag-item__meta">
                  {[line.color, line.capacity].filter(Boolean).join(' · ')}
                </p>
                <div className="bag-item__qty">
                  <label htmlFor={`bag-qty-${line.productId}-${line.color}-${line.capacity}`}>
                    Jml
                  </label>
                  <input
                    id={`bag-qty-${line.productId}-${line.color}-${line.capacity}`}
                    type="number"
                    min="1"
                    max="99"
                    value={line.qty}
                    onChange={(e) => updateQty(line.productId, line, Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => removeFromCart(line.productId, line)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
              <p className="bag-item__price">{formatPrice(line.lineTotal, line.currency)}</p>
            </li>
          ))}
        </ul>

        <div className="panel__actions">
          <p className="pd-price">{formatPrice(cartSubtotal)}</p>
          <Link className="btn" to="/paket">
            Checkout
          </Link>
        </div>
      </section>
    </div>
  )
}
