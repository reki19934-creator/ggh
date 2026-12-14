import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import CheckoutPanel from '../components/CheckoutPanel.jsx'
import PackageCard from '../components/PackageCard.jsx'
import { ADD_ONS, PAYMENT_TERMS, formatPrice } from '../data/products.js'
import { calculateTotals } from '../data/orderTotals.js'
import { BUSINESS_NAME, waLink } from '../data/brand.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import ModalShell from '../components/ModalShell.jsx'
import PageHead from '../components/PageHead.jsx'
import { PUBLIC_PATHS } from '../routes/paths.js'

const FILTERS = [
  { slug: 'semua', label: 'Semua', match: () => true },
  { slug: 'photobooth', label: 'Photobooth', match: (p) => p.category === 'Photobooth' },
  { slug: 'hellobooth', label: 'Hellobooth', match: (p) => p.category === 'Hellobooth' },
  { slug: 'videobooth', label: 'Videobooth 360', match: (p) => p.category === 'Videobooth' },
  { slug: 'bundling', label: 'Bundling', match: (p) => p.category === 'Bundling' },
]

export default function Paket() {
  const {
    products,
    cartLines,
    cartCount,
    cartSubtotal,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useStore()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [filter, setFilter] = useState('semua')
  const [added, setAdded] = useState('')
  const [status, setStatus] = useState(null)

  useReveal(filter)
  usePageTitle('Paket')

  const active = FILTERS.find((item) => item.slug === filter) ?? FILTERS[0]
  const visible = products.filter(active.match)

  function handleOrder(product, checkout) {
    addToCart(product.id, { qty: 1 })
    setAdded(`${product.name} ditambahkan ke keranjang.`)
    if (checkout) setCheckoutOpen(true)
  }

  function handleSubmit({ customer, proof, addOns = [] }) {
    const totals = calculateTotals(cartLines, addOns)
    const order = placeOrder({ lines: cartLines, addOns, total: totals.total, proof, customer })
    clearCart()
    setCheckoutOpen(false)
    setStatus({ order, customer })
  }

  function isInCart(product) {
    return cartLines.some((line) => line.productId === product.id)
  }

  function togglePackage(product) {
    if (isInCart(product)) {
      const line = cartLines.find((item) => item.productId === product.id)
      if (line) removeFromCart(product.id, line)
    } else {
      addToCart(product.id, { qty: 1 })
    }
  }

  return (
    <div className="page page--wide pf-page pf-page--paket">
      <PageHead
        className="pf-reveal"
        eyebrow="Layanan photobooth"
        title={BUSINESS_NAME}
        subtitle="Pilih paket, lalu checkout langsung di halaman ini. Setiap paket memuat daftar isi, gambar, durasi, dan harga sesuai daftar resmi."
        actions={
          <Link className="btn btn--ghost" to={PUBLIC_PATHS.projects}>
            Lihat Acara
          </Link>
        }
      />

      {status && (
        <section className="pkg-success pkg-invoice pf-reveal" role="status" aria-live="polite">
          <div className="pkg-invoice__head">
            <div>
              <p className="pd-eyebrow">Pesanan berhasil dibuat</p>
              <h2>Invoice {status.order.id}</h2>
            </div>
            <strong>{status.order.status}</strong>
          </div>
          <p>
            Terima kasih, {status.customer?.name || 'tamu'}. Bukti transfer sudah diterima.
            Admin akan memverifikasi pembayaran sebelum pesanan disetujui.
          </p>
          <dl className="pkg-invoice__summary">
            <div><dt>Tanggal</dt><dd>{status.order.date}</dd></div>
            <div><dt>Nama</dt><dd>{status.customer?.name || '-'}</dd></div>
            <div><dt>Lokasi</dt><dd>{status.customer?.address || '-'}, {status.customer?.city || '-'}</dd></div>
          </dl>
          <div className="pkg-invoice__items">
            {(status.order.items || []).map((item, index) => (
              <div key={`${item}-${index}`}><span>{item}</span></div>
            ))}
          </div>
          <dl className="pkg-invoice__totals">
            <div><dt>Subtotal</dt><dd>{formatPrice(status.order.totals?.subtotal ?? status.order.total)}</dd></div>
            <div><dt>DP 30%</dt><dd>{formatPrice(status.order.totals?.dp ?? Math.ceil(status.order.total * 0.3))}</dd></div>
            <div><dt>Sisa pelunasan</dt><dd>{formatPrice(status.order.totals?.remaining ?? status.order.total * 0.7)}</dd></div>
            <div className="pkg-invoice__total"><dt>Total</dt><dd>{formatPrice(status.order.total)}</dd></div>
          </dl>
          <div className="checkout-success__actions pkg-invoice__actions">
            <a
              className="btn"
              href={waLink(`Halo ${BUSINESS_NAME}, saya sudah konfirmasi pesanan ${status.order.id}.\nNama: ${status.customer?.name || '-'}\nPaket: ${(status.order.items || []).join(', ')}\nTotal: ${formatPrice(status.order.total)}\nLokasi: ${status.customer?.address || '-'}, ${status.customer?.city || '-'}`)}
              target="_blank"
              rel="noreferrer"
            >
              Konfirmasi via WhatsApp
            </a>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              Unduh / Simpan PDF
            </button>
            <button type="button" className="link-btn" onClick={() => setStatus(null)}>
              Pilih paket lagi
            </button>
          </div>
        </section>
      )}

      <nav className="filter-nav pf-reveal" aria-label="Filter paket">
        {FILTERS.map((item) => (
          <button
            key={item.slug}
            type="button"
            className={`chip${item.slug === filter ? ' is-active' : ''}`}
            aria-pressed={item.slug === filter}
            onClick={() => setFilter(item.slug)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="pkg-cartbar panel pf-reveal">
        <p>
          <strong>{cartCount} paket</strong> dipilih · {formatPrice(cartSubtotal)}
        </p>
        <button
          type="button"
          className="btn btn--sm"
          disabled={cartLines.length === 0}
          onClick={() => setCheckoutOpen(true)}
        >
          Checkout paket
        </button>
      </div>
      <p className="pkg-added" role="status" aria-live="polite">
        {added}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          title="Belum ada paket untuk kategori ini."
          description="Coba filter lain atau buka semua paket."
          action={
            <button type="button" className="btn btn--sm" onClick={() => setFilter('semua')}>
              Lihat semua paket
            </button>
          }
        />
      ) : (
        <div className="wf-package-grid">
          {visible.map((product) => (
            <PackageCard
              key={product.id}
              product={product}
              onOrder={handleOrder}
              className="pf-reveal"
            />
          ))}
        </div>
      )}

      <section className="pkg-notes" aria-label="Syarat pembayaran dan add on">
        <div className="panel pf-reveal">
          <h2 className="panel__title">Payment Terms</h2>
          <ul className="pkg-notes__list">
            {PAYMENT_TERMS.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
        <div className="panel pf-reveal">
          <h2 className="panel__title">Add Ons</h2>
          <ul className="pkg-notes__list">
            {ADD_ONS.map((addOn) => (
              <li key={addOn.label}>
                {addOn.label}: {addOn.detail}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ModalShell
        open={checkoutOpen}
        labelledBy="checkout-dialog-title"
        onClose={() => setCheckoutOpen(false)}
        wide
      >
        <div className="modal__form">
          <div className="checkout__dialoghead">
            <h2 id="checkout-dialog-title" className="modal__title">
              Checkout paket
            </h2>
            <button
              type="button"
              className="link-btn"
              onClick={() => setCheckoutOpen(false)}
            >
              Tutup
            </button>
          </div>
          <CheckoutPanel
            lines={cartLines}
            onSubmit={handleSubmit}
            onChangeQty={(line, qty) => updateQty(line.productId, line, qty)}
            onRemoveLine={(line) => removeFromCart(line.productId, line)}
          >
            <fieldset className="repeat">
              <legend className="repeat__legend">Pilih paket lain</legend>
              <p className="repeat__note">Centang atau hapus paket langsung dari form checkout.</p>
              <ul className="pick-list">
                {products.map((product) => (
                  <li key={product.id} className="pick-item">
                    <input
                      id={`checkout-pick-${product.id}`}
                      name={`checkout-pick-${product.id}`}
                      type="checkbox"
                      checked={isInCart(product)}
                      onChange={() => togglePackage(product)}
                    />
                    <label htmlFor={`checkout-pick-${product.id}`} className="pick-item__label">
                      <img src={product.image} alt="" loading="lazy" />
                      <span>{product.name} · {formatPrice(product.price)}</span>
                    </label>
                    {isInCart(product) ? (
                      <span className="pick-item__selected">Dipilih</span>
                    ) : (
                      <span />
                    )}
                  </li>
                ))}
              </ul>
            </fieldset>
          </CheckoutPanel>
        </div>
      </ModalShell>
    </div>
  )
}
