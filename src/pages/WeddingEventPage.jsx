import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ADMIN_WA_DISPLAY, waLink } from '../data/brand.js'
import { supabase } from '../lib/supabaseClient.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function WeddingEventPage() {
  const { slug } = useParams()
  const [eventPage, setEventPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  usePageTitle(eventPage ? `${eventPage.groom_name} & ${eventPage.bride_name}` : 'Link Acara')

  useEffect(() => {
    let active = true

    async function loadEvent() {
      const { data, error } = await supabase
        .from('wedding_event_pages')
        .select('slug, bride_name, groom_name, cover_image, drive_links')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle()

      if (!active) return
      setEventPage(data)
      setFailed(Boolean(error))
      setLoading(false)
    }

    loadEvent()
    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return <section className="wedding-event-page" role="status">Memuat halaman acara…</section>
  }

  if (failed || !eventPage) {
    return (
      <section className="wedding-event-page wedding-event-page--empty" role={failed ? 'alert' : undefined}>
        <h1>{failed ? 'Halaman belum tersedia' : 'Acara tidak ditemukan'}</h1>
        <p>{failed ? 'Coba buka kembali beberapa saat lagi.' : 'Link ini mungkin belum dipublikasikan atau sudah tidak aktif.'}</p>
        <Link to="/">Kembali ke beranda</Link>
      </section>
    )
  }

  return (
    <section className="wedding-event-page" aria-labelledby="wedding-event-title">
      <div className="wedding-event-page__inner">
        <img
          className="wedding-event-page__cover"
          src={eventPage.cover_image}
          alt={`Cover acara ${eventPage.groom_name} dan ${eventPage.bride_name}`}
        />
        <header className="wedding-event-page__intro">
          <p>Waktu Foto</p>
          <h1 id="wedding-event-title">{eventPage.groom_name} <span>&amp;</span> {eventPage.bride_name}</h1>
          <span>Kenangan hari bahagia</span>
        </header>
        <nav className="wedding-event-page__links" aria-label="Album acara">
          {(eventPage.drive_links ?? []).map((driveLink, index) => (
            <a
              className="wedding-event-page__link"
              href={driveLink.url}
              key={driveLink.id ?? driveLink.url}
              target="_blank"
              rel="noreferrer"
            >
              <img
                className="wedding-event-page__link-image"
                src={driveLink.image || eventPage.cover_image}
                alt=""
                loading="lazy"
              />
              <span className="wedding-event-page__link-copy">
                <strong>{driveLink.title}</strong>
                <small>Klik untuk melihat foto</small>
              </span>
              <span className="wedding-event-page__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
            </a>
          ))}
        </nav>
        <footer className="wedding-event-page__footer">
          <nav className="wedding-event-page__contacts" aria-label="Kontak Waktu Foto">
            <a href={waLink()} target="_blank" rel="noreferrer">
              WhatsApp Admin {ADMIN_WA_DISPLAY}
            </a>
            <a href="https://www.instagram.com/waktufoto/" target="_blank" rel="noreferrer">
              Instagram @waktufoto
            </a>
          </nav>
          <Link to="/">Waktu Foto</Link>
        </footer>
      </div>
    </section>
  )
}