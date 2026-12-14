import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ModalShell from '../ModalShell.jsx'
import { formatPrice } from '../../data/products.js'
import { orderFinance } from '../../data/dashboard.js'

/** Modal for recording final H-3 settlement payment and proof for a client order. */
export default function SettlementModal({
  open,
  draft,
  error,
  orders,
  onClose,
  onChange,
  onProofChange,
  onSubmit,
}) {
  return (
    <ModalShell open={open} labelledBy="settlement-dialog-title" onClose={onClose}>
      {draft && (
        <form className="modal__form" onSubmit={onSubmit}>
          <h2 id="settlement-dialog-title" className="modal__title">
            Catat pelunasan
          </h2>
          <FieldGrid>
            <Field id="settlement-order" label="Pesanan" full>
              <select
                id="settlement-order"
                value={draft.orderId}
                onChange={(event) => {
                  const order = orders.find((item) => item.id === event.target.value)
                  const remaining = order ? orderFinance(order).remaining : 0
                  onChange((prev) => ({
                    ...prev,
                    orderId: event.target.value,
                    amount: remaining,
                  }))
                }}
                required
              >
                {orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.id} · Sisa {formatPrice(orderFinance(order).remaining)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="settlement-amount" label="Jumlah pelunasan">
              <input
                id="settlement-amount"
                name="settlementAmount"
                type="number"
                min="1"
                value={draft.amount}
                onChange={(event) => onChange((prev) => ({ ...prev, amount: event.target.value }))}
                required
              />
            </Field>
            <Field id="settlement-date" label="Tanggal transfer">
              <input
                id="settlement-date"
                name="settlementDate"
                type="date"
                value={draft.date}
                onChange={(event) => onChange((prev) => ({ ...prev, date: event.target.value }))}
                required
              />
            </Field>
            <Field id="settlement-proof" label="Bukti transfer" full>
              <input
                id="settlement-proof"
                name="settlementProof"
                type="file"
                accept="image/*"
                onChange={onProofChange}
                required={!draft.proof}
              />
              {draft.proof && (
                <div className="proof-picked">
                  <img src={draft.proof} alt="Pratinjau bukti pelunasan" />
                  <span>{draft.proofName}</span>
                </div>
              )}
              {error && (
                <span className="field__error" role="alert">
                  {error}
                </span>
              )}
            </Field>
          </FieldGrid>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              Simpan pelunasan
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
