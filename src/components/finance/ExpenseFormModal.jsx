import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ModalShell from '../ModalShell.jsx'
import { EXPENSE_CATEGORIES } from './financeUtils.jsx'

/** Modal for adding or editing a manual expense entry. */
export default function ExpenseFormModal({ draft, editingId, onClose, onSave, onChange }) {
  return (
    <ModalShell open={Boolean(draft)} labelledBy="expense-dialog-title" onClose={onClose}>
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="expense-dialog-title" className="modal__title">
            {editingId ? 'Ubah pengeluaran' : 'Tambah pengeluaran'}
          </h2>
          <FieldGrid>
            <Field id="f-label" label="Nama pengeluaran" full>
              <input
                id="f-label"
                name="label"
                value={draft.label}
                onChange={(event) => onChange({ ...draft, label: event.target.value })}
                placeholder="Contoh: beli kertas foto"
                required
              />
            </Field>
            <Field id="f-category" label="Kategori">
              <select
                id="f-category"
                name="category"
                value={draft.category}
                onChange={(event) => onChange({ ...draft, category: event.target.value })}
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="f-amount" label="Jumlah (Rp)">
              <input
                id="f-amount"
                name="amount"
                type="number"
                min="0"
                value={draft.amount}
                onChange={(event) => onChange({ ...draft, amount: event.target.value })}
                required
              />
            </Field>
            <Field id="f-date" label="Tanggal">
              <input
                id="f-date"
                name="date"
                type="date"
                value={draft.date}
                onChange={(event) => onChange({ ...draft, date: event.target.value })}
                required
              />
            </Field>
            <Field id="f-note" label="Catatan" full>
              <textarea
                id="f-note"
                name="note"
                rows="3"
                value={draft.note}
                onChange={(event) => onChange({ ...draft, note: event.target.value })}
              />
            </Field>
          </FieldGrid>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {editingId ? 'Simpan perubahan' : 'Simpan pengeluaran'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
