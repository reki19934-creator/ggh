import { useState } from 'react'
import { Link } from 'react-router-dom'
import SearchField from '../SearchField.jsx'
import { waLink } from '../../data/brand.js'
import { eventPath, eventPrintPath } from '../../routes/paths.js'

/** Saved wedding event pages list with search, copy, WA share, QR print, edit, and delete actions. */
export default function WeddingEventList({
  events,
  loading,
  copiedId,
  onCopyLink,
  onEdit,
  onDelete,
}) {
  const [query, setQuery] = useState('')
  const visibleEvents = events.filter((eventPage) =>
    `${eventPage.groom_name} ${eventPage.bride_name} ${eventPage.slug}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )

  return (
    <section className="panel" aria-labelledby="wedding-event-list-title">
      <div className="panel__head">
        <div>
          <h2 className="panel__title" id="wedding-event-list-title">
            Halaman acara
          </h2>
          <p className="panel__note">{events.length} halaman tersimpan.</p>
        </div>
        {events.length > 0 && (
          <SearchField
            id="wedding-event-search"
            label="Cari pasangan"
            value={query}
            onChange={setQuery}
            placeholder="Cari nama pasangan"
          />
        )}
      </div>
      {loading ? (
        <p className="panel__note" role="status">
          Memuat halaman acara…
        </p>
      ) : visibleEvents.length ? (
        <ul className="wedding-event-admin__list">
          {visibleEvents.map((eventPage) => {
            const publicUrl = `${window.location.origin}${eventPath(eventPage.slug)}`
            const waText = `Halo ${eventPage.groom_name} & ${eventPage.bride_name}, berikut tautan galeri foto & video acara Anda dari Waktu Foto:\n${publicUrl}`
            return (
              <li className="wedding-event-admin__item" key={eventPage.id}>
                <div className="wedding-event-admin__info">
                  <div className="wedding-event-admin__title-row">
                    <strong>
                      {eventPage.groom_name} &amp; {eventPage.bride_name}
                    </strong>
                    <span className={`badge ${eventPage.is_published ? 'badge--selesai' : 'badge--pending'}`}>
                      {eventPage.is_published ? 'Publik' : 'Draft'}
                    </span>
                  </div>
                  <Link to={eventPath(eventPage.slug)} target="_blank">
                    {eventPath(eventPage.slug)}
                  </Link>
                  <small>{eventPage.drive_links?.length ?? 0} link Drive</small>
                </div>
                <div className="wedding-event-admin__actions">
                  <button
                    className="btn btn--sm btn--ghost"
                    type="button"
                    onClick={() => onCopyLink(eventPage)}
                  >
                    {copiedId === eventPage.id ? 'Tersalin' : 'Salin link'}
                  </button>
                  <a
                    className="btn btn--sm btn--ghost"
                    href={waLink(waText)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Kirim WA
                  </a>
                  <Link
                    className="btn btn--sm btn--ghost"
                    to={eventPrintPath(eventPage.slug)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Cetak QR 4R
                  </Link>
                  <button
                    className="btn btn--sm btn--ghost"
                    type="button"
                    onClick={() => onEdit(eventPage)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn--sm btn--danger"
                    type="button"
                    onClick={() => onDelete(eventPage)}
                  >
                    Hapus
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : events.length ? (
        <p className="panel__note">Tidak ada halaman acara yang cocok dengan pencarian.</p>
      ) : (
        <p className="panel__note">
          Belum ada halaman acara. Isi formulir di atas untuk membuat link publik.
        </p>
      )}
    </section>
  )
}
