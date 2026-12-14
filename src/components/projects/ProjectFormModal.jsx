import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ImageUpload from '../ImageUpload.jsx'
import ModalShell from '../ModalShell.jsx'

/** Modal for adding or editing an event documentation entry. */
export default function ProjectFormModal({
  modalRef,
  draft,
  editingId,
  showNameError,
  onClearNameError,
  serviceCategories,
  onClose,
  onSave,
  onUpdate,
}) {
  return (
    <ModalShell
      ref={modalRef}
      open={Boolean(draft)}
      wide
      labelledBy="project-dialog-title"
      onClose={onClose}
    >
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="project-dialog-title" className="modal__title">
            {editingId ? 'Ubah Acara' : 'Tambah Acara'}
          </h2>

          <FieldGrid>
            <Field id="pr-name" label="Nama Acara" full>
              <input
                id="pr-name"
                name="name"
                type="text"
                value={draft.name}
                onChange={(event) => {
                  onUpdate({ name: event.target.value })
                  onClearNameError()
                }}
                aria-invalid={showNameError || undefined}
                aria-describedby={showNameError ? 'pr-name-error' : undefined}
                required
              />
              {showNameError && (
                <span className="field__error" id="pr-name-error">
                  Masukkan nama Acara.
                </span>
              )}
            </Field>
            <Field id="pr-category" label="Kategori">
              <input
                id="pr-category"
                name="category"
                type="text"
                list="project-categories"
                value={draft.category}
                onChange={(event) => onUpdate({ category: event.target.value })}
                placeholder="Photobooth"
              />
              <datalist id="project-categories">
                {serviceCategories.map((category) => (
                  <option key={category.slug} value={category.label} />
                ))}
              </datalist>
            </Field>
            <Field id="pr-location" label="Lokasi">
              <input
                id="pr-location"
                name="location"
                type="text"
                value={draft.location}
                onChange={(event) => onUpdate({ location: event.target.value })}
                placeholder="Bandung"
              />
            </Field>
            <Field id="pr-year" label="Tahun">
              <input
                id="pr-year"
                name="year"
                type="text"
                value={draft.year}
                onChange={(event) => onUpdate({ year: event.target.value })}
                placeholder="2026"
              />
            </Field>
            <ImageUpload
              id="pr-image"
              label="Gambar utama"
              value={draft.image}
              onChange={(image) => onUpdate({ image })}
              full
            />
            <Field id="pr-summary" label="Ringkasan" full>
              <textarea
                id="pr-summary"
                name="summary"
                rows="2"
                value={draft.summary}
                onChange={(event) => onUpdate({ summary: event.target.value })}
              />
            </Field>
            <Field id="pr-story" label="Ceritanya" full>
              <textarea
                id="pr-story"
                name="story"
                rows="3"
                value={draft.story}
                onChange={(event) => onUpdate({ story: event.target.value })}
              />
            </Field>
            <Field id="pr-details" label="Detail (satu per baris)" full>
              <textarea
                id="pr-details"
                name="details"
                rows="3"
                value={draft.detailsText}
                onChange={(event) => onUpdate({ detailsText: event.target.value })}
              />
            </Field>
            <ImageUpload
              id="pr-gallery"
              label="Galeri Acara"
              multiple
              full
              values={draft.gallery}
              onValuesChange={(gallery) => onUpdate({ gallery })}
            />
          </FieldGrid>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {editingId ? 'Simpan perubahan' : 'Simpan Acara'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
