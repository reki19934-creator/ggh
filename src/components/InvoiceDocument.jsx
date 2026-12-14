import { formatPrice } from '../data/products.js'
import { lineItemsFromOrder } from '../data/invoiceForm.js'
import { BUSINESS_NAME } from '../data/brand.js'

// Dokumen invoice A4. Dipakai halaman invoice maupun modal pratinjau.
// Layout mengikuti struktur InvoiceDocument (ven3456): header, grid billing,
// tabel 3 kolom, panel total, tanda tangan, dan lampiran bukti.
export default function InvoiceDocument({
  order,
  profile = {},
  products = [],
  bank = {},
  noteBody = '',
  brandName = BUSINESS_NAME,
  id = 'invoice-document',
}) {
  const items = lineItemsFromOrder(order, products)
  const totals = order?.totals ?? {}
  const subtotal =
    Number(totals.subtotal) || items.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0)
  const discount = Number(order?.discountAmount) || 0
  const grandTotal = Number(order?.total) || subtotal - discount
  const paid = Number(order?.settlement?.amount) || 0
  const balanceDue = Math.max(0, grandTotal - paid)
  const isPaid = balanceDue <= 0

  const customer = order?.customer ?? {}
  const invoice = order?.invoice ?? {}
  const title = invoice.title || items[0]?.description || 'Layanan'

  return (
    <article id={id} className="invoice-sheet" aria-label={`Invoice ${order?.id ?? ''}`}>
      <header className="invoice-sheet__head">
        <div className="invoice-sheet__identity">
          {profile.logo ? (
            <img className="invoice-sheet__logo" src={profile.logo} alt={`Logo ${brandName}`} />
          ) : (
            <span className="invoice-sheet__logo-fallback" aria-hidden="true">
              {brandName.charAt(0)}
            </span>
          )}
          <div>
            <p className="invoice-sheet__brand">{brandName}</p>
            <p className="invoice-sheet__tagline">{invoice.projectType || 'Layanan photobooth'}</p>
          </div>
        </div>
        <div className="invoice-sheet__title">
          <h1>INVOICE</h1>
          <p className="invoice-sheet__badge">ID: {order?.id || '—'}</p>
          <dl className="invoice-sheet__meta-lines">
            <div>
              <dt>Diterbitkan</dt>
              <dd>{invoice.invoiceDate || order?.date || '—'}</dd>
            </div>
            <div>
              <dt>Status pembayaran</dt>
              <dd className={isPaid ? 'is-paid' : 'is-due'}>{isPaid ? 'LUNAS' : 'BELUM LUNAS'}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="invoice-sheet__intro">
        <section
          className="invoice-sheet__block invoice-sheet__customer"
          aria-labelledby={`${id}-customer`}
        >
          <h2 id={`${id}-customer`}>Penerima invoice</h2>
          <address>
            <p className="invoice-sheet__customer-name">{customer.name || 'Pelanggan'}</p>
            <dl>
              {customer.phone && (
                <div><dt>WhatsApp</dt><dd>{customer.phone}</dd></div>
              )}
              {customer.email && (
                <div><dt>Email</dt><dd>{customer.email}</dd></div>
              )}
              {customer.address && (
                <div><dt>Alamat</dt><dd>{customer.address}</dd></div>
              )}
              {customer.city && (
                <div><dt>Kota</dt><dd>{customer.city}</dd></div>
              )}
            </dl>
          </address>
        </section>

        <section className="invoice-sheet__block" aria-labelledby={`${id}-detail`}>
          <h2 id={`${id}-detail`}>Detail layanan</h2>
          <dl className="invoice-sheet__meta">
            <div><dt>Layanan</dt><dd>{title}</dd></div>
            <div><dt>Tanggal acara</dt><dd>{invoice.eventDate || order?.date || '—'}</dd></div>
            {invoice.location && <div><dt>Lokasi</dt><dd>{invoice.location}</dd></div>}
            {invoice.address && <div><dt>Alamat</dt><dd>{invoice.address}</dd></div>}
          </dl>
        </section>
      </div>

      <section className="invoice-sheet__block" aria-labelledby={`${id}-items`}>
        <h2 id={`${id}-items`}>Rincian item / layanan</h2>
        <div
          className="invoice-sheet__table-wrap"
          role="region"
          aria-label="Rincian item"
          tabIndex={0}
        >
          <table className="invoice-sheet__table">
            <colgroup>
              <col style={{ width: '8%' }} />
              <col style={{ width: '68%' }} />
              <col style={{ width: '24%' }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">No</th>
                <th scope="col">Deskripsi produk / layanan</th>
                <th scope="col">Total harga</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id ?? index}>
                  <td data-label="No">{String(index + 1).padStart(2, '0')}</td>
                  <td data-label="Deskripsi">
                    <p className="invoice-sheet__item-title">
                      {item.description}
                      {item.quantity > 1 ? ` (${item.quantity}×)` : ''}
                    </p>
                    {item.packageDetails?.length > 0 && (
                      <ul className="invoice-sheet__item-details">
                        {item.packageDetails.map((detail, detailIndex) => (
                          <li key={`${item.id}-${detailIndex}`}>{detail}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td data-label="Total harga">{formatPrice(item.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="invoice-sheet__summary" aria-label="Ringkasan pembayaran">
        <div className="invoice-sheet__paybox">
          <h2>Informasi pembayaran</h2>
          <p className="invoice-sheet__bank">
            {bank.bankName || 'Bank'} · {bank.accountNumber || '—'}
            {bank.accountHolder ? ` a.n. ${bank.accountHolder}` : ''}
          </p>
          <p className="invoice-sheet__paynote">
            Silakan kirimkan bukti transfer melalui WhatsApp setelah melakukan pembayaran.
          </p>
          {noteBody && <p className="invoice-sheet__terms">&ldquo;{noteBody}&rdquo;</p>}
        </div>

        <dl className="invoice-sheet__totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          {discount > 0 && (
            <div className="invoice-sheet__discount">
              <dt>Diskon</dt>
              <dd>−{formatPrice(discount)}</dd>
            </div>
          )}
          <div className="invoice-sheet__grand">
            <dt>Grand total</dt>
            <dd>{formatPrice(grandTotal)}</dd>
          </div>
          <div className="invoice-sheet__paid">
            <dt>Sudah dibayar</dt>
            <dd>{formatPrice(paid)}</dd>
          </div>
          <div className={`invoice-sheet__balance ${isPaid ? 'is-paid' : ''}`}>
            <dt>{isPaid ? 'Lunas' : 'Sisa pembayaran'}</dt>
            <dd>{formatPrice(balanceDue)}</dd>
          </div>
        </dl>
      </section>

      {order?.settlement?.proof && (
        <section className="invoice-sheet__proof" aria-labelledby={`${id}-proof`}>
          <h2 id={`${id}-proof`}>Bukti transfer pelunasan</h2>
          <img
            className="invoice-sheet__settlement-proof"
            src={order.settlement.proof}
            alt="Bukti transfer pelunasan"
          />
        </section>
      )}

      <footer className="invoice-sheet__foot">
        <p className="invoice-sheet__foot-note">Dicetak otomatis {brandName}</p>
        <div className="invoice-sheet__signature">
          <p>Hormat kami,</p>
          {profile.signature && (
            <img className="invoice-sheet__signature-img" src={profile.signature} alt="Tanda tangan" />
          )}
          <strong>{profile.name || brandName}</strong>
          <span>{brandName}</span>
        </div>
      </footer>
    </article>
  )
}
