import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { ADD_ONS, createAddOnState, formatPrice } from '../data/products.js'
import { calculateTotals, orderLineKey } from '../data/orderTotals.js'
import EmptyState from './EmptyState.jsx'
import { fileToProofDataUrl } from '../utils/imageUpload.js'
import { copyText } from '../utils/clipboard.js'

// Form checkout yang sama dipakai di /paket (pelanggan) dan dashboard Pesanan (admin).
export default function CheckoutPanel({
  lines,
  onSubmit,
  onAddOnsChange,
  submitLabel,
  onChangeQty,
  onRemoveLine,
  children,
}) {
  const { settings } = useStore()
  const [proof, setProof] = useState(null)
  const [proofError, setProofError] = useState(null)
  const [addOns, setAddOns] = useState(createAddOnState)
  const [accountCopied, setAccountCopied] = useState(false)
  const proofInputRef = useRef(null)
  const bank = settings.bank
  const totals = calculateTotals(lines, addOns)

  // Admin ikut menghitung DP di dialog, jadi perubahan add on juga dikirim ke induk.
  function updateAddOns(next) {
    setAddOns(next)
    onAddOnsChange?.(next)
  }

  async function handleProofChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      setProof(null)
      return
    }
    try {
      const { dataUrl } = await fileToProofDataUrl(file)
      setProof({ name: file.name, dataUrl })
      setProofError(null)
    } catch {
      setProof(null)
      setProofError('failed')
    }
  }

  async function handleCopyAccount() {
    const copied = await copyText(bank.accountNumber)
    setAccountCopied(copied)
    if (copied) window.setTimeout(() => setAccountCopied(false), 1800)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid')
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus()
      return
    }

    if (!proof) {
      setProofError('missing')
      proofInputRef.current?.focus()
      return
    }

    const data = new FormData(form)
    onSubmit({
      customer: {
        name: String(data.get('shipName') || '').trim(),
        address: String(data.get('shipAddress') || '').trim(),
        city: String(data.get('shipCity') || '').trim(),
        email: String(data.get('shipEmail') || '').trim(),
        phone: String(data.get('shipPhone') || '').trim(),
      },
      proof: proof.dataUrl,
      addOns: addOns
        .filter((addOn) => addOn.qty > 0)
        .map((addOn) => ({ ...addOn, lineTotal: addOn.price * addOn.qty })),
    })
    form.reset()
    setProof(null)
    updateAddOns(createAddOnState())
  }

  return (
    <form className="checkout__form" onSubmit={handleSubmit}>
      {children && <div className="checkout__picker">{children}</div>}

      <section className="panel" aria-label="Paket dipilih">
        <h2 className="panel__title">Paket dipilih</h2>
        {lines.length === 0 ? (
          <EmptyState title="Belum ada paket dipilih." />
        ) : (
          <ul className="bag-list">
            {lines.map((line) => {
              const key = orderLineKey(line)
              return (
                <li key={key} className="bag-item">
                  <img className="bag-item__img" src={line.image} alt="" loading="lazy" />
                  <div className="bag-item__info">
                    <p className="bag-item__name">{line.name}</p>
                    <p className="bag-item__meta">
                      {[line.color, line.capacity].filter(Boolean).join(' · ')}
                    </p>
                    {onChangeQty && (
                      <div className="bag-item__qty">
                        <label htmlFor={`qty-${key}`}>Jumlah</label>
                        <input
                          id={`qty-${key}`}
                          name={`qty-${key}`}
                          type="number"
                          min="1"
                          max="99"
                          value={line.qty}
                          onChange={(event) => onChangeQty(line, Number(event.target.value))}
                        />
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => onRemoveLine?.(line)}
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="bag-item__price">{formatPrice(line.lineTotal, line.currency)}</p>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <fieldset className="panel addons-panel">
        <legend className="panel__title">Add Ons</legend>
        <p className="panel__note">
          Tambahan bisa dipilih di checkout. Biayanya ikut masuk subtotal dan DP 30%.
        </p>
        <ul className="addon-list">
          {ADD_ONS.map((addOn) => {
            const value = addOns.find((item) => item.id === addOn.id)?.qty ?? 0
            return (
              <li className="addon-item" key={addOn.id}>
                <div className="addon-item__info">
                  <label className="addon-item__label" htmlFor={`addon-${addOn.id}`}>
                    {addOn.label}
                  </label>
                  <span className="addon-item__price" id={`addon-price-${addOn.id}`}>
                    {addOn.detail}
                  </span>
                </div>
                <div className="addon-item__qty">
                  <input
                    id={`addon-${addOn.id}`}
                    name={`addon-${addOn.id}`}
                    type="number"
                    min="0"
                    max="99"
                    step="1"
                    inputMode="numeric"
                    value={value}
                    onChange={(event) => {
                      const qty = Math.max(0, Math.min(99, Number(event.target.value) || 0))
                      updateAddOns(
                        addOns.map((item) => (item.id === addOn.id ? { ...item, qty } : item)),
                      )
                    }}
                    aria-describedby={`addon-price-${addOn.id}`}
                  />
                  <span>{addOn.unit}</span>
                </div>
                <strong className="addon-item__total">{formatPrice(addOn.price * value)}</strong>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <section className="panel" aria-label="Data pemesan dan lokasi acara">
        <h2 className="panel__title">Data pemesan dan lokasi acara</h2>
        <div className="field-grid">
          <p className="field field--full">
            <label htmlFor="ship-name">Nama lengkap</label>
            <input
              id="ship-name"
              name="shipName"
              type="text"
              autoComplete="name"
              maxLength="100"
              required
            />
          </p>
          <p className="field field--full">
            <label htmlFor="ship-address">Lokasi acara</label>
            <textarea
              id="ship-address"
              name="shipAddress"
              rows="3"
              maxLength="300"
              placeholder="Alamat gedung / rumah tempat acara"
              required
            />
          </p>
          <p className="field">
            <label htmlFor="ship-city">Kota</label>
            <input
              id="ship-city"
              name="shipCity"
              type="text"
              autoComplete="address-level2"
              required
            />
          </p>
          <p className="field">
            <label htmlFor="ship-email">Email</label>
            <input
              id="ship-email"
              name="shipEmail"
              type="email"
              autoComplete="email"
              required
            />
          </p>
          <p className="field">
            <label htmlFor="ship-phone">No. WhatsApp</label>
            <input
              id="ship-phone"
              name="shipPhone"
              type="tel"
              autoComplete="tel"
            />
          </p>
        </div>
      </section>

      <section className="panel" aria-label="Transfer pembayaran">
        <h2 className="panel__title">Transfer pembayaran</h2>
        <p className="panel__note">
          Bayar down payment 30% ke rekening kami, lalu unggah bukti transfernya. Pelunasan
          dilakukan H-3. Pesanan diproses setelah admin menyetujui pembayaran.
        </p>

        <div className="bank">
          <p className="bank__bank">{bank.bankName}</p>
          <div className="bank__number-row">
            <p className="bank__number">{bank.accountNumber}</p>
            <button
              type="button"
              className="btn btn--ghost btn--sm bank__copy"
              onClick={handleCopyAccount}
              aria-label={`Salin nomor rekening ${bank.accountNumber}`}
            >
              {accountCopied ? 'Tersalin' : 'Salin nomor'}
            </button>
          </div>
          <p className="bank__holder">a/n {bank.accountHolder}</p>
          <div className="bank__amount">
            <span>Down payment 30%</span>
            <strong>{formatPrice(totals.dp)}</strong>
          </div>
        </div>

        <p className="field">
          <label htmlFor="proof">Bukti transfer (gambar)</label>
          <input
            ref={proofInputRef}
            id="proof"
            name="proof"
            type="file"
            accept="image/*"
            onChange={handleProofChange}
            aria-invalid={Boolean(proofError) || undefined}
            aria-describedby={proofError ? 'proof-help' : undefined}
          />
          {proofError && (
            <span className="field__error" id="proof-help">
              {proofError === 'missing'
                ? 'Unggah bukti transfer sebelum melanjutkan.'
                : 'Gambar tidak bisa dibaca. Coba file lain (JPG atau PNG).'}
            </span>
          )}
        </p>

        {proof && (
          <div className="proof-picked">
            <img src={proof.dataUrl} alt="Pratinjau bukti transfer" />
            <span>{proof.name}</span>
          </div>
        )}
      </section>

      <aside className="checkout__summary checkout__summary--inline" aria-label="Ringkasan pesanan">
        <h2 className="panel__title">Ringkasan pesanan</h2>
        <dl className="summary">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.addOnSubtotal > 0 && (
            <div>
              <dt>Add Ons</dt>
              <dd>{formatPrice(totals.addOnSubtotal)}</dd>
            </div>
          )}
          <div>
            <dt>Down payment 30%</dt>
            <dd>{formatPrice(totals.dp)}</dd>
          </div>
          <div>
            <dt>Sisa pelunasan (H-3)</dt>
            <dd>{formatPrice(totals.remaining)}</dd>
          </div>
          <div className="summary__total">
            <dt>Total</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </dl>
      </aside>

      <button type="submit" className="btn btn--block" disabled={lines.length === 0}>
        {submitLabel ?? `Konfirmasi pesanan · DP ${formatPrice(totals.dp)}`}
      </button>
    </form>
  )
}
