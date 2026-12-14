import { Link } from 'react-router-dom'
import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ImageUpload from '../ImageUpload.jsx'
import ModalShell from '../ModalShell.jsx'
import RupiahInput from '../RupiahInput.jsx'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

/** Modal for adding or editing a package in the catalog. */
export default function ProductFormModal({
  modalRef,
  draft,
  isEditing,
  showNameError,
  onClearNameError,
  categoryOptions,
  onClose,
  onSave,
  onUpdate,
}) {
  return (
    <ModalShell
      ref={modalRef}
      open={Boolean(draft)}
      labelledBy="product-dialog-title"
      onClose={onClose}
    >
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="product-dialog-title" className="modal__title">
            {isEditing ? 'Ubah paket' : 'Tambah paket'}
          </h2>

          <FieldGrid>
            <Field id="p-name" label="Nama paket" full>
              <input
                id="p-name"
                name="name"
                type="text"
                value={draft.name}
                onChange={(event) => {
                  onUpdate({ name: event.target.value })
                  onClearNameError()
                }}
                aria-invalid={showNameError || undefined}
                aria-describedby={showNameError ? 'p-name-error' : undefined}
                required
              />
              {showNameError && (
                <span className="field__error" id="p-name-error">
                  Masukkan nama paket.
                </span>
              )}
            </Field>

            <Field id="p-category" label="Kategori" hint="Diambil dari nama booth di menu Layanan.">
              <select
                id="p-category"
                name="category"
                value={draft.category}
                onChange={(event) => onUpdate({ category: event.target.value })}
                required
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="p-duration" label="Durasi">
              <input
                id="p-duration"
                name="duration"
                type="text"
                value={draft.duration}
                onChange={(event) => onUpdate({ duration: event.target.value })}
                placeholder="Max 3 hours"
              />
            </Field>

            <Field id="p-eyebrow" label="Label kartu">
              <input
                id="p-eyebrow"
                name="eyebrow"
                type="text"
                value={draft.eyebrow}
                onChange={(event) => onUpdate({ eyebrow: event.target.value })}
                placeholder="Paling diminati"
              />
            </Field>

            <Field id="p-stock" label="Stok">
              <input
                id="p-stock"
                name="stock"
                type="number"
                min="0"
                value={draft.stock}
                onChange={(event) => onUpdate({ stock: event.target.value })}
                required
              />
            </Field>

            <Field id="p-description" label="Deskripsi paket" full>
              <textarea
                id="p-description"
                name="description"
                rows="2"
                value={draft.description}
                onChange={(event) => onUpdate({ description: event.target.value })}
                placeholder="Penjelasan singkat paket yang tampil di kartu."
              />
            </Field>

            <Field
              id="p-features"
              label="Isi paket (satu per baris)"
              hint={
                <>
                  Poin keterangan booth dan galeri ada di menu{' '}
                  <Link to={dashboardPath(D.services)}>Layanan</Link>.
                </>
              }
              full
            >
              <textarea
                id="p-features"
                name="features"
                rows="4"
                value={draft.featuresText}
                onChange={(event) => onUpdate({ featuresText: event.target.value })}
                placeholder={'1 Operator\n1 Asisten\nUnlimited Print'}
              />
            </Field>

            <Field
              id="p-price"
              label="Harga (Rp)"
              hint="Label harga dibentuk otomatis dari angka ini."
            >
              <RupiahInput
                id="p-price"
                name="price"
                value={draft.price}
                onChange={(price) => onUpdate({ price })}
                required
              />
            </Field>

            <ImageUpload
              id="p-image"
              label="Gambar kartu"
              full
              value={draft.image}
              onChange={(image) => onUpdate({ image })}
            />
          </FieldGrid>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {isEditing ? 'Simpan perubahan' : 'Simpan paket'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
