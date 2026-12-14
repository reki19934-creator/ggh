import ModalShell from '../ModalShell.jsx'
import { ORDER_PENDING } from './orderUtils.jsx'

/** Modal for inspecting payment proof image and approving pending orders. */
export default function OrderProofModal({ preview, onClose, onApprove }) {
  return (
    <ModalShell
      open={Boolean(preview)}
      labelledBy="proof-dialog-title"
      onClose={onClose}
      wide
    >
      {preview && (
        <div className="modal__body">
          <h2 id="proof-dialog-title" className="modal__title">
            Bukti transfer â€” {preview.id}
          </h2>
          <img className="proof-full" src={preview.proof} alt={`Bukti transfer ${preview.id}`} />
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Tutup
            </button>
            {preview.status === ORDER_PENDING && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  onApprove(preview)
                  onClose()
                }}
              >
                Setujui pembayaran
              </button>
            )}
          </div>
        </div>
      )}
    </ModalShell>
  )
}
