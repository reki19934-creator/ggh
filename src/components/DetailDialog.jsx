import { useEffect, useRef } from 'react'
import { ModalCloseButton } from './ModalShell.jsx'

// Modal kotak seragam untuk pratinjau detail seluruh tabel dashboard.
// Dioptimalkan untuk layar kecil: satu kolom, isi bisa digulir, aksi melekat di bawah.
export default function DetailDialog({ open, title, eyebrow, onClose, sections = [], actions = [] }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="modal detail-modal"
      closedby="any"
      aria-labelledby="detail-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close()
      }}
    >
      <div className="detail-modal__inner">
        <div className="detail-modal__head">
          <div>
            {eyebrow && <p className="pd-eyebrow">{eyebrow}</p>}
            <h2 id="detail-title" className="modal__title">{title}</h2>
          </div>
          <ModalCloseButton onClick={onClose} label="Tutup detail" />
        </div>

        <div className="detail-modal__body">
          {sections.map((section, index) => (
            <section className="detail-section" key={section.title ?? index}>
              {section.title && <h3>{section.title}</h3>}
              {section.items?.length ? (
                <dl className="detail-grid">
                  {section.items.map((item) => (
                    <div className="detail-item" key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="detail-empty">{section.empty ?? 'Tidak ada data.'}</p>
              )}
            </section>
          ))}
        </div>

        {actions.length > 0 && (
          <div className="modal__actions detail-modal__actions">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                className={`btn ${action.variant ? `btn--${action.variant}` : ''}`}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Tutup
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
