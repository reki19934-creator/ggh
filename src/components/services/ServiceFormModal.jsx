import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ImageUpload from '../ImageUpload.jsx'
import ModalShell from '../ModalShell.jsx'
import { slugifyService } from './serviceUtils.jsx'

/** Modal for adding or editing a public booth service category. */
export default function ServiceFormModal({
  modalRef,
  draft,
  isEditing,
  showLabelError,
  showSlugError,
  onClearLabelError,
  onClearSlugError,
  products,
  onClose,
  onSave,
  onUpdate,
  onTogglePackage,
}) {
  return (
    <ModalShell
      ref={modalRef}
      open={Boolean(draft)}
      wide
      labelledBy="service-dialog-title"
      onClose={onClose}
    >
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="service-dialog-title" className="modal__title">
            {isEditing ? 'Ubah layanan' : 'Tambah layanan'}
          </h2>

          <FieldGrid>
            <Field id="s-label" label="Nama layanan" full>
              <input
                id="s-label"
                name="label"
                type="text"
                value={draft.label}
                onChange={(event) => {
                  onUpdate({ label: event.target.value })
                  onClearLabelError()
                }}
                aria-invalid={showLabelError || undefined}
                aria-describedby={showLabelError ? 's-label-error' : undefined}
                required
              />
              {showLabelError && (
                <span className="field__error" id="s-label-error">
                  Masukkan nama layanan.
                </span>
              )}
            </Field>
            <Field id="s-slug" label="Slug halaman">
              <input
                id="s-slug"
                name="slug"
                type="text"
                value={isEditing ? draft.slug : slugifyService(draft.label)}
                onChange={(event) => {
                  onUpdate({ slug: event.target.value })
                  onClearSlugError()
                }}
                disabled={isEditing}
                aria-invalid={showSlugError || undefined}
                aria-describedby={showSlugError ? 's-slug-error' : undefined}
              />
              {showSlugError && (
                <span className="field__error" id="s-slug-error">
                  Slug ini sudah dipakai layanan lain.
                </span>
              )}
            </Field>
            <Field id="s-eyebrow" label="Keterangan atas">
              <input
                id="s-eyebrow"
                name="eyebrow"
                type="text"
                value={draft.eyebrow}
                onChange={(event) => onUpdate({ eyebrow: event.target.value })}
                placeholder="Keterangan photobooth"
              />
            </Field>
            <Field id="s-description" label="Deskripsi layanan" full>
              <textarea
                id="s-description"
                name="description"
                rows="3"
                value={draft.description}
                onChange={(event) => onUpdate({ description: event.target.value })}
                placeholder="Penjelasan singkat tentang booth ini."
              />
            </Field>
            <ImageUpload
              id="s-image"
              label="Gambar utama"
              full
              value={draft.image}
              onChange={(image) => onUpdate({ image })}
            />
            <ImageUpload
              id="s-gallery"
              label="Galeri booth"
              multiple
              full
              values={draft.gallery}
              onValuesChange={(gallery) => onUpdate({ gallery })}
            />
            <Field
              id="s-points"
              label="Poin keterangan (satu per baris)"
              hint="Pisahkan judul dan isi dengan tanda pipa ( | )."
              full
            >
              <textarea
                id="s-points"
                name="points"
                rows="5"
                value={draft.pointsText}
                onChange={(event) => onUpdate({ pointsText: event.target.value })}
                placeholder={'Unlimited Print. | Cetak foto sepuasnya.\nMax 3 hours. | Sesi selama tiga jam.'}
              />
            </Field>
          </FieldGrid>

          <fieldset className="repeat field--full">
            <legend className="repeat__legend">Paket terkait</legend>
            <p className="repeat__note">
              Pilih paket yang ditautkan dari halaman keterangan booth. Checkout tetap di /paket.
            </p>
            <div className="service-packages">
              {products.map((product) => (
                <label key={product.id} className="service-package">
                  <input
                    type="checkbox"
                    name={`package-${product.id}`}
                    checked={draft.packageIds.includes(product.id)}
                    onChange={() => onTogglePackage(product.id)}
                  />
                  <span>{product.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {isEditing ? 'Simpan perubahan' : 'Simpan layanan'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
