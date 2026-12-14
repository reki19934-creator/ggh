import Field from '../Field.jsx'
import ImageUpload from '../ImageUpload.jsx'
import { COVER_IMAGE, emptyLink } from './weddingEventUtils.js'

/** Form panel for creating or editing a wedding event public link page. */
export default function WeddingEventForm({
  form,
  slug,
  editingId,
  saving,
  error,
  feedback,
  onUpdateForm,
  onUpdateDriveLink,
  onSetForm,
  onSubmit,
  onReset,
}) {
  return (
    <section className="panel" aria-labelledby="wedding-event-form-title">
      <div className="panel__head">
        <div>
          <h2 className="panel__title" id="wedding-event-form-title">
            {editingId ? 'Edit halaman acara' : 'Tambah halaman acara'}
          </h2>
          <p className="panel__note">Cover menggunakan desain Waktu Foto.</p>
        </div>
      </div>
      <div className="wedding-event-admin__cover">
        <img src={COVER_IMAGE} alt="Pratinjau cover halaman acara" />
        <span>Cover publik</span>
      </div>
      <form className="wedding-event-admin__form" onSubmit={onSubmit}>
        <div className="field-grid">
          <Field label="Nama pengantin pria" htmlFor="event-groom-name">
            <input
              id="event-groom-name"
              name="groom_name"
              value={form.groom_name}
              onChange={onUpdateForm}
              maxLength={80}
              required
            />
          </Field>
          <Field label="Nama pengantin wanita" htmlFor="event-bride-name">
            <input
              id="event-bride-name"
              name="bride_name"
              value={form.bride_name}
              onChange={onUpdateForm}
              maxLength={80}
              required
            />
          </Field>
        </div>

        <div className="wedding-event-admin__public-url">
          <span>Link publik</span>
          <code>{slug ? `${window.location.origin}/acara/${slug}` : `${window.location.origin}/acara/nama-pasangan`}</code>
        </div>

        <fieldset className="wedding-event-admin__links">
          <legend>Link Google Drive</legend>
          {form.drive_links.map((link, index) => (
            <div className="wedding-event-admin__drive-row" key={link.id}>
              <div className="wedding-event-admin__drive-fields">
                <Field label={`Nama link ${index + 1}`} htmlFor={`event-link-title-${link.id}`}>
                  <input
                    id={`event-link-title-${link.id}`}
                    value={link.title}
                    onChange={(event) => onUpdateDriveLink(index, 'title', event.target.value)}
                    placeholder="Album foto"
                    maxLength={80}
                    required
                  />
                </Field>
                <Field label="URL Google Drive" htmlFor={`event-link-url-${link.id}`}>
                  <input
                    id={`event-link-url-${link.id}`}
                    type="url"
                    inputMode="url"
                    value={link.url}
                    onChange={(event) => onUpdateDriveLink(index, 'url', event.target.value)}
                    placeholder="https://drive.google.com/..."
                    required
                  />
                </Field>
              </div>
              <div className="wedding-event-admin__drive-photo-row">
                <ImageUpload
                  id={`event-link-image-${link.id}`}
                  label={`Foto kartu ${index + 1}`}
                  value={link.image ?? ''}
                  onChange={(image) => onUpdateDriveLink(index, 'image', image)}
                  hint="JPG, PNG, atau WebP. Otomatis diperkecil sebelum diunggah."
                />
                <button
                  className="btn btn--sm btn--ghost"
                  type="button"
                  aria-label={`Hapus link ${index + 1}`}
                  onClick={() =>
                    onSetForm((current) => ({
                      ...current,
                      drive_links:
                        current.drive_links.length === 1
                          ? [emptyLink()]
                          : current.drive_links.filter((_, linkIndex) => linkIndex !== index),
                    }))
                  }
                >
                  Hapus link
                </button>
              </div>
            </div>
          ))}
          <button
            className="btn btn--sm btn--ghost"
            type="button"
            onClick={() =>
              onSetForm((current) => ({
                ...current,
                drive_links: [...current.drive_links, emptyLink()],
              }))
            }
          >
            Tambah link Drive
          </button>
        </fieldset>

        <label className="checkbox-label wedding-event-admin__publish">
          <input
            name="is_published"
            type="checkbox"
            checked={form.is_published}
            onChange={onUpdateForm}
          />
          Publikasikan halaman
        </label>

        {error && <p className="field__error" role="alert">{error}</p>}
        {feedback && <p className="saved-flag" role="status">{feedback}</p>}
        <div className="panel__actions">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Menyimpan…' : editingId ? 'Simpan perubahan' : 'Buat halaman publik'}
          </button>
          {editingId && (
            <button className="btn btn--ghost" type="button" onClick={onReset}>
              Batal
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
