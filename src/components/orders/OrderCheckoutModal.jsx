import CheckoutPanel from '../CheckoutPanel.jsx'
import Field from '../Field.jsx'
import ModalShell from '../ModalShell.jsx'
import { formatPrice, formatProductPrice } from '../../data/products.js'
import { ORDER_APPROVED, ORDER_PENDING } from './orderUtils.jsx'

/** Modal for creating an order directly from the package catalog. */
export default function OrderCheckoutModal({
  open,
  onClose,
  products,
  selected,
  onToggleProduct,
  onSetQty,
  lines,
  totals,
  newStatus,
  onChangeStatus,
  onAddOnsChange,
  onSubmit,
}) {
  return (
    <ModalShell open={open} labelledBy="order-checkout-title" onClose={onClose} wide>
      <div className="modal__form">
        <div className="checkout__dialoghead">
          <h2 id="order-checkout-title" className="modal__title">
            Buat pesanan dari paket
          </h2>
          <button type="button" className="link-btn" onClick={onClose}>
            Tutup
          </button>
        </div>
        <CheckoutPanel
          lines={lines}
          onSubmit={onSubmit}
          onAddOnsChange={onAddOnsChange}
          submitLabel={`Simpan pesanan Â· DP ${formatPrice(totals.dp)}`}
          onChangeQty={(line, qty) => {
            const product = products.find((p) => p.id === line.productId)
            if (product) onSetQty(product, qty)
          }}
          onRemoveLine={(line) => {
            const product = products.find((p) => p.id === line.productId)
            if (product) onToggleProduct(product)
          }}
        >
          <fieldset className="repeat">
            <legend className="repeat__legend">Pilih paket</legend>
            <p className="repeat__note">
              Paket diambil dari katalog halaman Paket. Centang paket yang akan dipesan.
            </p>
            <ul className="pick-list">
              {products.map((product) => (
                <li key={product.id} className="pick-item">
                  <input
                    id={`pick-${product.id}`}
                    name={`pick-${product.id}`}
                    type="checkbox"
                    checked={Boolean(selected[product.id])}
                    onChange={() => onToggleProduct(product)}
                  />
                  <label htmlFor={`pick-${product.id}`} className="pick-item__label">
                    <img src={product.image} alt="" loading="lazy" />
                    <span>
                      {product.name} Â· {formatProductPrice(product)}
                    </span>
                  </label>
                  <label className="visually-hidden" htmlFor={`pick-qty-${product.id}`}>
                    Jumlah {product.name}
                  </label>
                  <input
                    id={`pick-qty-${product.id}`}
                    name={`qty-${product.id}`}
                    type="number"
                    min="1"
                    max="99"
                    disabled={!selected[product.id]}
                    value={selected[product.id]?.qty ?? 1}
                    onChange={(event) => onSetQty(product, event.target.value)}
                  />
                </li>
              ))}
            </ul>
            <Field id="o-new-status" label="Status awal">
              <select
                id="o-new-status"
                name="status"
                value={newStatus}
                onChange={(event) => onChangeStatus(event.target.value)}
              >
                {[ORDER_APPROVED, ORDER_PENDING].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
          </fieldset>
        </CheckoutPanel>
      </div>
    </ModalShell>
  )
}
