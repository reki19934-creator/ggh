import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { ADMIN_WA_DISPLAY, BRAND_TAGLINE, BUSINESS_NAME, waLink } from '../data/brand.js'
import { formatPrice } from '../data/products.js'
import {
  buildTemplateContext,
  defaultTemplate,
  renderTemplate,
} from '../data/templates.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import { copyText } from '../utils/clipboard.js'
import { downloadInvoicePdf } from '../utils/invoicePdf.js'
import { orderFinance } from '../data/dashboard.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../routes/paths.js'

export default function InvoiceA4() {
  const { id } = useParams()
  const { orders, settings, templates, profile, products } = useStore()
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const sheetRef = useRef(null)
  const order = orders.find((item) => item.id === id)

  usePageTitle(order ? `Invoice ${order.id}` : 'Invoice')

  if (!order) {
    return (
      <div className="page">
        <EmptyState
          title="Pesanan tidak ditemukan."
          description="Pesanan mungkin sudah dihapus dari dashboard."
          action={
            <Link className="btn btn--sm" to={dashboardPath(D.orders)}>
              Kembali ke pesanan
            </Link>
          }
        />
      </div>
    )
  }

  const context = buildTemplateContext(order, settings)
  const noteTemplate = order.noteTemplateId
    ? templates.find((template) => template.id === order.noteTemplateId)
    : null
  const noteBody = order.note
    ? order.note
    : renderTemplate(
        (noteTemplate ?? defaultTemplate(templates, 'invoice'))?.body,
        context,
      )
  const waTemplate = order.waTemplateId
    ? templates.find((template) => template.id === order.waTemplateId)
    : defaultTemplate(templates, 'whatsapp')
  const waText = renderTemplate(waTemplate?.body, context)

  const totals = order.totals ?? {}
  const subtotal = Number(totals.subtotal ?? order.total) || 0
  const dp = Number(totals.dp ?? Math.round(subtotal * 0.3 * 100) / 100) || 0
  const activeAddOns = (order.addOns ?? []).filter((addOn) => (addOn.qty ?? 0) > 0)
  // Item hasil checkout sudah memuat deskripsi add on; jangan tampilkan dua kali di invoice.
  const addOnLabels = activeAddOns.map((addOn) => addOn.label)
  const packageItems = (order.items ?? []).filter(
    (item) => !addOnLabels.some((label) => item.startsWith(`${label} ×`)),
  )
  // Lengkapi tiap item dengan fitur paket agar rinciannya tampil di invoice.
  const packageRows = packageItems.map((text) => {
    const product = products.find((p) => text === p.name || text.startsWith(`${p.name} ·`))
    return { text, details: product?.features ?? [] }
  })
  const addOnSubtotal = activeAddOns.reduce(
    (sum, addOn) => sum + (addOn.lineTotal ?? addOn.price * addOn.qty),
    0,
  )
  const packageSubtotal = subtotal - addOnSubtotal
  const bank = settings.bank ?? {}
  const money = orderFinance(order)
  const remaining = money.remaining

  async function handleDownloadPdf() {
    setDownloading(true)
    try {
      await downloadInvoicePdf({
        order,
        profile,
        brand: { name: BUSINESS_NAME, tagline: BRAND_TAGLINE, contact: ADMIN_WA_DISPLAY },
        bank,
        noteBody,
        packageItems,
        addOns: activeAddOns,
        subtotal,
        dp,
        remaining,
      })
    } finally {
      setDownloading(false)
    }
  }

  async function handleCopy() {
    try {
      setCopied(await copyText(waText))
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="page invoice-page">
      <div className="invoice-toolbar">
        <Link className="btn btn--ghost btn--sm" to={dashboardPath(D.orders)}>
          ← Kembali ke pesanan
        </Link>
        <div className="row-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleCopy}>
            Salin pesan WhatsApp
          </button>
          <a className="btn btn--sm" href={waLink(waText)} target="_blank" rel="noreferrer">
            Kirim via WhatsApp
          </a>
          <button type="button" className="btn" onClick={handleDownloadPdf} disabled={downloading}>
            {downloading ? 'Membuat PDF…' : 'Unduh PDF'}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>
            Cetak
          </button>
        </div>
        {copied && (
          <span className="saved-flag" role="status" aria-live="polite">
            Pesan tersalin
          </span>
        )}
      </div>

      <article ref={sheetRef} className="invoice-sheet" aria-label={`Invoice ${order.id}`}>
        <header className="invoice-sheet__head">
          <div className="invoice-sheet__identity">
            {profile.logo && (
              <img className="invoice-sheet__logo" src={profile.logo} alt="Logo Waktu Foto" />
            )}
            <div>
              <p className="invoice-sheet__brand">{BUSINESS_NAME}</p>
              <p className="invoice-sheet__tagline">{BRAND_TAGLINE}</p>
            </div>
          </div>
          <div className="invoice-sheet__title">
            <h1>INVOICE</h1>
            <p>{order.id}</p>
          </div>
        </header>

        <div className="invoice-sheet__intro">
          <section className="invoice-sheet__block invoice-sheet__customer" aria-labelledby="invoice-customer-title">
            <h2 id="invoice-customer-title">Ditagihkan kepada</h2>
            <address>
              <div className="invoice-sheet__customer-name">
                <span>Nama</span>
                <strong>{order.customer?.name || 'Pelanggan'}</strong>
              </div>
              <dl>
                {order.customer?.address && (
                  <div><dt>Lokasi</dt><dd>{order.customer.address}</dd></div>
                )}
                {order.customer?.city && (
                  <div><dt>Kota</dt><dd>{order.customer.city}</dd></div>
                )}
                {order.customer?.phone && (
                  <div><dt>WhatsApp</dt><dd>{order.customer.phone}</dd></div>
                )}
                {order.customer?.email && (
                  <div><dt>Email</dt><dd>{order.customer.email}</dd></div>
                )}
              </dl>
            </address>
          </section>

          <dl className="invoice-sheet__meta">
            <div>
              <dt>Tanggal pesanan</dt>
              <dd>{order.date || '—'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{order.status || '—'}</dd>
            </div>
            <div>
              <dt>Dibuat oleh</dt>
              <dd>{BUSINESS_NAME}</dd>
            </div>
            <div>
              <dt>Kontak</dt>
              <dd>{ADMIN_WA_DISPLAY}</dd>
            </div>
          </dl>
        </div>

        <section className="invoice-sheet__block" aria-labelledby="invoice-items-title">
          <h2 id="invoice-items-title">Rincian pesanan</h2>
          <div
            className="invoice-sheet__table-wrap"
            role="region"
            aria-label="Rincian pesanan"
            tabIndex={0}
          >
            <table className="invoice-sheet__table">
              <thead>
                <tr>
                  <th scope="col">No</th>
                  <th scope="col">Keterangan</th>
                  <th scope="col">Jumlah</th>
                  <th scope="col">Harga</th>
                </tr>
              </thead>
              <tbody>
                {packageRows.map(({ text, details }, index) => (
                  <tr key={`${text}-${index}`}>
                    <td data-label="No">{String(index + 1).padStart(2, '0')}</td>
                    <td data-label="Keterangan">
                      {text}
                      {details.length > 0 && (
                        <ul className="invoice-sheet__item-details">
                          {details.map((detail, detailIndex) => (
                            <li key={`${text}-d-${detailIndex}`}>{detail}</li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td data-label="Jumlah">1</td>
                    <td data-label="Harga">
                      {index === 0 ? formatPrice(packageSubtotal) : '—'}
                    </td>
                  </tr>
                ))}
                {activeAddOns.map((addOn) => (
                  <tr key={`addon-${addOn.id}`}>
                    <td data-label="No">
                      {String((order.items?.length ?? 0) + 1).padStart(2, '0')}
                    </td>
                    <td data-label="Keterangan">{addOn.label}</td>
                    <td data-label="Jumlah">{addOn.qty}</td>
                    <td data-label="Harga">
                      {formatPrice(addOn.lineTotal ?? addOn.price * addOn.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="invoice-sheet__totals" aria-label="Ringkasan pembayaran">
          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div>
            <span>Down payment 30%</span>
            <strong>{formatPrice(dp)}</strong>
          </div>
          <div className="invoice-sheet__grand">
            <span>Pelunasan H-3</span>
            <strong>{formatPrice(remaining)}</strong>
          </div>
        </section>

        {order.settlement?.proof && (
          <section className="invoice-sheet__block" aria-labelledby="invoice-settlement-title">
            <h2 id="invoice-settlement-title">Pelunasan</h2>
            <p>
              {formatPrice(order.settlement.amount)} ·{' '}
              {order.settlement.date || 'Tanggal belum dicatat'} ·{' '}
              {remaining === 0 ? 'LUNAS' : `Sisa ${formatPrice(remaining)}`}
            </p>
            <img
              className="invoice-sheet__settlement-proof"
              src={order.settlement.proof}
              alt="Bukti transfer pelunasan"
            />
          </section>
        )}

        <section className="invoice-sheet__block" aria-labelledby="invoice-pay-title">
          <h2 id="invoice-pay-title">Tujuan transfer</h2>
          <p>
            {bank.bankName || 'Bank'} · {bank.accountNumber || '—'} a.n.{' '}
            {bank.accountHolder || BUSINESS_NAME}
          </p>
        </section>

        {noteBody && (
          <section className="invoice-sheet__block" aria-labelledby="invoice-note-title">
            <h2 id="invoice-note-title">Catatan</h2>
            <p>{noteBody}</p>
          </section>
        )}

        {order.statusLog?.length > 0 && (
          <section className="invoice-sheet__block" aria-labelledby="invoice-log-title">
            <h2 id="invoice-log-title">Riwayat status</h2>
            <ul className="invoice-sheet__log">
              {order.statusLog.map((entry, index) => (
                <li key={`${entry.at}-${index}`}>
                  {entry.status} · {new Date(entry.at).toLocaleDateString('id-ID')} · {entry.by}
                  {entry.reason ? ` · ${entry.reason}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="invoice-sheet__foot">
          <div>
            <p>Hormat kami,</p>
            {profile.signature && (
              <img className="invoice-sheet__signature" src={profile.signature} alt="Tanda tangan" />
            )}
            <strong>{BUSINESS_NAME}</strong>
          </div>
          <p>Terima kasih telah mempercayakan acara Anda kepada kami.</p>
        </footer>
      </article>
    </div>
  )
}
