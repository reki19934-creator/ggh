import { useRef } from 'react'
import Field from '../Field.jsx'
import FieldGrid from '../FieldGrid.jsx'
import ModalShell from '../ModalShell.jsx'
import { TEMPLATE_TYPES } from '../../data/templates.js'
import { TEMPLATE_PLACEHOLDERS } from './templateUtils.jsx'

/** Modal for adding or editing an invoice or WhatsApp message template. */
export default function TemplateFormModal({
  modalRef,
  draft,
  editingId,
  showTitleError,
  onClearTitleError,
  onClose,
  onSave,
  onUpdate,
}) {
  const bodyRef = useRef(null)

  function insertPlaceholder(placeholder) {
    const textarea = bodyRef.current
    if (!textarea) {
      onUpdate({ body: `${draft.body ?? ''}${placeholder}` })
      return
    }
    const start = textarea.selectionStart ?? draft.body.length
    const end = textarea.selectionEnd ?? draft.body.length
    const nextBody = `${draft.body.slice(0, start)}${placeholder}${draft.body.slice(end)}`
    onUpdate({ body: nextBody })
    window.requestAnimationFrame(() => {
      textarea.focus()
      const pos = start + placeholder.length
      textarea.setSelectionRange(pos, pos)
    })
  }

  return (
    <ModalShell
      ref={modalRef}
      open={Boolean(draft)}
      wide
      labelledBy="template-dialog-title"
      onClose={onClose}
    >
      {draft && (
        <form className="modal__form" onSubmit={onSave}>
          <h2 id="template-dialog-title" className="modal__title">
            {editingId ? 'Ubah template' : 'Tambah template'}
          </h2>

          <FieldGrid>
            <Field id="t-type" label="Jenis">
              <select
                id="t-type"
                name="type"
                value={draft.type}
                onChange={(event) => onUpdate({ type: event.target.value })}
                required
              >
                {TEMPLATE_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="t-title" label="Judul template">
              <input
                id="t-title"
                name="title"
                type="text"
                value={draft.title}
                onChange={(event) => {
                  onUpdate({ title: event.target.value })
                  onClearTitleError()
                }}
                aria-invalid={showTitleError || undefined}
                aria-describedby={showTitleError ? 't-title-error' : undefined}
                required
              />
              {showTitleError && (
                <span className="field__error" id="t-title-error">
                  Masukkan judul template.
                </span>
              )}
            </Field>
            <Field id="t-body" label="Isi template" full>
              <div className="quick-filters" role="group" aria-label="Sisipkan placeholder">
                {TEMPLATE_PLACEHOLDERS.map((placeholder) => (
                  <button
                    key={placeholder}
                    type="button"
                    className="chip"
                    onClick={() => insertPlaceholder(placeholder)}
                  >
                    {placeholder}
                  </button>
                ))}
              </div>
              <textarea
                ref={bodyRef}
                id="t-body"
                name="body"
                rows="6"
                value={draft.body}
                onChange={(event) => onUpdate({ body: event.target.value })}
                placeholder="Halo {{nama}}, pesanan {{id}} sudah kami terima."
                required
              />
            </Field>
            <Field as="label" htmlFor="t-default" full className="switch">
              <input
                id="t-default"
                name="isDefault"
                type="checkbox"
                checked={Boolean(draft.isDefault)}
                onChange={(event) => onUpdate({ isDefault: event.target.checked })}
              />
              <span>Jadikan template default untuk jenis ini</span>
            </Field>
          </FieldGrid>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn">
              {editingId ? 'Simpan perubahan' : 'Simpan template'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  )
}
