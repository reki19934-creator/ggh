import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ModalShell from '../ModalShell.jsx'
import { waLink } from '../../data/brand.js'
import { ORDER_STATUSES } from './orderUtils.jsx'

/** Modal for manually adding or editing an order, customer info, and templates. */
export default function OrderEditModal({
  modalRef,
  draft,
  isEditing,
  showIdError,
  onClearIdError,
  clients,
  noteOptions,
  waOptions,
  waText,
  copied,
  conflictOrders = [],
  onClose,
  onSave,
  onUpdate,
  onUpdateCustomer,
  onApplyClient,
  onApplyNoteTemplate,
  onCopyWa,
}) {
  return (
    <ModalShell
      ref={modalRef}
      open={Boolean(draft)}
      labelledBy="order-dialog-title"
      onClose={onClose}
      wide
    >
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="order-dialog-title" className="modal__title">
            {isEditing ? 'Ubah pesanan' : 'Tambah pesanan'}
          </h2>

          <fieldset className="repeat">
            <legend className="repeat__legend">Data pesanan</legend>
            <FieldGrid>
              <Field id="o-id" label="ID pesanan">
                <input
                  id="o-id"
                  name="id"
                  type="text"
                  value={draft.id}
                  onChange={(event) => {
                    onUpdate({ id: event.target.value })
                    onClearIdError()
                  }}
                  aria-invalid={showIdError || undefined}
                  aria-describedby={showIdError ? 'o-id-error' : 'o-id-help'}
                  disabled={isEditing}
                  required={!isEditing}
                />
                <span className="field__hint" id="o-id-help">
                  {isEditing ? 'ID pesanan tidak dapat diubah.' : 'Nomor pesanan dibuat otomatis.'}
                </span>
                {showIdError && (
                  <span className="field__error" id="o-id-error">
                    ID pesanan ini sudah digunakan.
                  </span>
                )}
              </Field>
              <Field id="o-date" label="Tanggal">
                <input
                  id="o-date"
                  name="date"
                  type="date"
                  value={draft.date}
                  onChange={(event) => onUpdate({ date: event.target.value })}
                  required
                />
                {conflictOrders.length > 0 && (
                  <span className="field__error" role="status">
                    Tanggal ini sudah memiliki {conflictOrders.length} pesanan aktif (
                    {conflictOrders.map((o) => o.id).join(', ')}).
                  </span>
                )}
              </Field>
              <Field id="o-status" label="Status">
                <select
                  id="o-status"
                  name="status"
                  value={draft.status}
                  onChange={(event) => onUpdate({ status: event.target.value })}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="o-total" label="Total (Rp)">
                <input
                  id="o-total"
                  name="total"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.total}
                  onChange={(event) => onUpdate({ total: event.target.value })}
                  required
                />
              </Field>
              <Field id="o-items" label="Item (satu per baris)" full>
                <textarea
                  id="o-items"
                  name="items"
                  rows="3"
                  value={draft.itemsText}
                  onChange={(event) => onUpdate({ itemsText: event.target.value })}
                  placeholder={'PHOTOBOOTH Â· Max 3 hours\nVideobooth 360 Â· Max 3 hours'}
                />
              </Field>
              <Field as="div" full>
                <span className="field__label">Bukti transfer</span>
                {draft.proof ? (
                  <div className="proof-picked">
                    <img src={draft.proof} alt="Bukti transfer" />
                    <button
                      type="button"
                      className="link-btn link-btn--danger"
                      onClick={() => onUpdate({ proof: null })}
                    >
                      Hapus bukti
                    </button>
                  </div>
                ) : (
                  <p className="repeat__note">Belum ada bukti transfer yang diunggah.</p>
                )}
              </Field>
            </FieldGrid>
          </fieldset>

          <fieldset className="repeat">
            <legend className="repeat__legend">Data pemesan</legend>
            <FieldGrid>
              <Field
                id="o-client"
                label="Pilih klien (opsional)"
                hint="Memilih klien mengisi nama, telepon, email, dan alamat otomatis."
                full
              >
                <select
                  id="o-client"
                  name="clientId"
                  value={draft.customer?.clientId ?? ''}
                  onChange={(event) => onApplyClient(event.target.value)}
                >
                  <option value="">Isi manual / klien baru</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} â€” {client.phone}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="o-customer" label="Nama pemesan">
                <input
                  id="o-customer"
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  value={draft.customer?.name ?? ''}
                  onChange={(event) => onUpdateCustomer({ name: event.target.value })}
                  required
                />
              </Field>
              <Field id="o-phone" label="Telepon">
                <input
                  id="o-phone"
                  name="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  value={draft.customer?.phone ?? ''}
                  onChange={(event) => onUpdateCustomer({ phone: event.target.value })}
                />
              </Field>
              <Field id="o-email" label="Email" full>
                <input
                  id="o-email"
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  value={draft.customer?.email ?? ''}
                  onChange={(event) => onUpdateCustomer({ email: event.target.value })}
                />
              </Field>
              <Field id="o-address" label="Alamat acara" full>
                <input
                  id="o-address"
                  name="customerAddress"
                  type="text"
                  autoComplete="street-address"
                  value={draft.customer?.address ?? ''}
                  onChange={(event) => onUpdateCustomer({ address: event.target.value })}
                />
              </Field>
              <Field id="o-city" label="Kota" full>
                <input
                  id="o-city"
                  name="customerCity"
                  type="text"
                  autoComplete="address-level2"
                  value={draft.customer?.city ?? ''}
                  onChange={(event) => onUpdateCustomer({ city: event.target.value })}
                />
              </Field>
            </FieldGrid>
          </fieldset>

          <fieldset className="repeat">
            <legend className="repeat__legend">Catatan & pesan WhatsApp</legend>
            <FieldGrid>
              <Field id="o-note-template" label="Template catatan invoice">
                <select
                  id="o-note-template"
                  name="noteTemplateId"
                  value={draft.noteTemplateId ?? ''}
                  onChange={(event) => onApplyNoteTemplate(event.target.value)}
                >
                  <option value="">Tanpa template</option>
                  {noteOptions.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="o-wa-template" label="Template pesan WhatsApp">
                <select
                  id="o-wa-template"
                  name="waTemplateId"
                  value={draft.waTemplateId ?? ''}
                  onChange={(event) => onUpdate({ waTemplateId: event.target.value })}
                >
                  <option value="">Template default</option>
                  {waOptions.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="o-note" label="Catatan pesanan / invoice" full>
                <textarea
                  id="o-note"
                  name="note"
                  rows="3"
                  value={draft.note ?? ''}
                  onChange={(event) => onUpdate({ note: event.target.value })}
                  placeholder="Catatan akan tampil di invoice A4."
                />
              </Field>
              <Field id="o-wa-preview" label="Pratinjau pesan WhatsApp" full>
                <textarea
                  id="o-wa-preview"
                  name="waPreview"
                  rows="4"
                  value={waText}
                  readOnly
                />
              </Field>
            </FieldGrid>
            <div className="panel__actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={onCopyWa}
                disabled={!waText}
              >
                Salin pesan
              </button>
              {waText && (
                <a className="btn btn--sm" href={waLink(waText)} target="_blank" rel="noreferrer">
                  Kirim via WhatsApp
                </a>
              )}
              {copied && (
                <span className="saved-flag" role="status" aria-live="polite">
                  Tersalin
                </span>
              )}
            </div>
          </fieldset>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {isEditing ? 'Simpan perubahan' : 'Simpan pesanan'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
