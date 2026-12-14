import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ModalShell from '../ModalShell.jsx'

/** Modal for adding or editing a client contact. */
export default function ClientFormModal({ draft, editingId, onClose, onSave, onChange }) {
  return (
    <ModalShell open={Boolean(draft)} labelledBy="client-dialog-title" onClose={onClose}>
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="client-dialog-title" className="modal__title">
            {editingId ? 'Ubah klien' : 'Tambah klien'}
          </h2>
          <FieldGrid>
            <Field id="c-name" label="Nama klien" full>
              <input
                id="c-name"
                name="name"
                value={draft.name}
                onChange={(event) => onChange({ ...draft, name: event.target.value })}
                required
              />
            </Field>
            <Field id="c-phone" label="Nomor WhatsApp">
              <input
                id="c-phone"
                name="phone"
                value={draft.phone}
                onChange={(event) => onChange({ ...draft, phone: event.target.value })}
                placeholder="0812…"
                required
              />
            </Field>
            <Field id="c-email" label="Email">
              <input
                id="c-email"
                name="email"
                type="email"
                value={draft.email}
                onChange={(event) => onChange({ ...draft, email: event.target.value })}
                placeholder="opsional"
              />
            </Field>
            <Field id="c-address" label="Alamat" full>
              <input
                id="c-address"
                name="address"
                value={draft.address}
                onChange={(event) => onChange({ ...draft, address: event.target.value })}
              />
            </Field>
            <Field id="c-notes" label="Catatan" full>
              <textarea
                id="c-notes"
                name="notes"
                rows="3"
                value={draft.notes}
                onChange={(event) => onChange({ ...draft, notes: event.target.value })}
              />
            </Field>
          </FieldGrid>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {editingId ? 'Simpan perubahan' : 'Simpan klien'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
