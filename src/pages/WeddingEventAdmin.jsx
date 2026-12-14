import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead.jsx'
import WeddingEventForm from '../components/wedding-events/WeddingEventForm.jsx'
import WeddingEventList from '../components/wedding-events/WeddingEventList.jsx'
import {
  COVER_IMAGE,
  emptyEventForm,
  emptyLink,
  isGoogleDriveUrl,
  slugifyPair,
} from '../components/wedding-events/weddingEventUtils.js'
import { prepareAssets } from '../lib/assets.js'
import { supabase } from '../lib/supabaseClient.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { eventPath } from '../routes/paths.js'
import { copyText } from '../utils/clipboard.js'

export default function WeddingEventAdmin() {
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(emptyEventForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const slug = slugifyPair(form.groom_name, form.bride_name)

  usePageTitle('Link Acara Pengantin')

  useEffect(() => {
    let active = true

    async function loadEvents() {
      const { data, error: loadError } = await supabase
        .from('wedding_event_pages')
        .select('*')
        .order('created_at', { ascending: false })

      if (!active) return
      if (loadError) setError('Data acara belum tersedia. Pastikan migration Link Acara sudah diterapkan.')
      else setEvents(data ?? [])
      setLoading(false)
    }

    loadEvents()
    return () => {
      active = false
    }
  }, [])

  function updateForm(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function updateDriveLink(index, key, value) {
    setForm((current) => ({
      ...current,
      drive_links: current.drive_links.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [key]: value } : link,
      ),
    }))
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyEventForm())
    setError('')
  }

  async function handleCopyLink(eventPage) {
    const publicUrl = `${window.location.origin}${eventPath(eventPage.slug)}`
    try {
      const copied = await copyText(publicUrl)
      if (!copied) throw new Error('Link gagal disalin.')
      setCopiedId(eventPage.id)
      setFeedback('Link publik berhasil disalin.')
      setError('')
    } catch (copyError) {
      setError(copyError.message || 'Link gagal disalin.')
    }
  }

  function startEdit(eventPage) {
    setEditingId(eventPage.id)
    setForm({
      bride_name: eventPage.bride_name,
      groom_name: eventPage.groom_name,
      drive_links: eventPage.drive_links?.length
        ? eventPage.drive_links.map((link) => ({ ...link, id: link.id ?? crypto.randomUUID() }))
        : [emptyLink()],
      is_published: eventPage.is_published,
    })
    setError('')
    setFeedback('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFeedback('')

    const driveLinks = form.drive_links.map((link) => ({
      id: link.id,
      title: link.title.trim(),
      url: link.url.trim(),
      image: link.image ?? '',
    }))

    try {
      if (!slug) throw new Error('Nama pengantin harus menghasilkan URL yang valid.')
      if (driveLinks.some((link) => !link.title || !link.url)) {
        throw new Error('Lengkapi nama dan URL untuk setiap link Drive.')
      }
      if (driveLinks.some((link) => !isGoogleDriveUrl(link.url))) {
        throw new Error('Gunakan link HTTPS dari drive.google.com atau docs.google.com.')
      }
      const preparedDriveLinks = await prepareAssets(driveLinks, 'wedding-events')
      if (preparedDriveLinks.some((link) => link.image.startsWith('data:'))) {
        throw new Error('Foto gagal diunggah. Periksa koneksi dan coba lagi.')
      }

      const payload = {
        ...(editingId ? { id: editingId } : {}),
        slug,
        bride_name: form.bride_name.trim(),
        groom_name: form.groom_name.trim(),
        cover_image: COVER_IMAGE,
        drive_links: preparedDriveLinks,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      }
      const { data, error: saveError } = await supabase
        .from('wedding_event_pages')
        .upsert(payload)
        .select('*')
        .single()

      if (saveError) {
        if (saveError.code === '23505') throw new Error('Nama pasangan ini sudah memiliki URL publik.')
        throw saveError
      }

      setEvents((current) => [data, ...current.filter((item) => item.id !== data.id)])
      setFeedback(editingId ? 'Halaman acara berhasil diperbarui.' : 'Halaman acara berhasil dibuat.')
      resetForm()
    } catch (saveError) {
      setError(saveError.message || 'Halaman acara gagal disimpan. Periksa koneksi dan izin admin.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(eventPage) {
    if (!window.confirm(`Hapus halaman acara ${eventPage.groom_name} & ${eventPage.bride_name}?`)) return
    setError('')
    setFeedback('')
    const { data, error: deleteError } = await supabase
      .from('wedding_event_pages')
      .delete()
      .eq('id', eventPage.id)
      .select('id')
      .maybeSingle()

    if (deleteError || !data) {
      setError(deleteError?.message || 'Halaman acara tidak ditemukan atau tidak dapat dihapus.')
      return
    }

    setEvents((current) => current.filter((item) => item.id !== eventPage.id))
    if (editingId === eventPage.id) resetForm()
    setFeedback('Halaman acara berhasil dihapus.')
  }

  return (
    <div className="page wedding-event-admin">
      <PageHead
        eyebrow="Kelola konten"
        title="Link Acara Pengantin"
        subtitle="Buat halaman publik berisi nama pasangan dan tautan foto atau video dari Google Drive."
      />

      <WeddingEventForm
        form={form}
        slug={slug}
        editingId={editingId}
        saving={saving}
        error={error}
        feedback={feedback}
        onUpdateForm={updateForm}
        onUpdateDriveLink={updateDriveLink}
        onSetForm={setForm}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />

      <WeddingEventList
        events={events}
        loading={loading}
        copiedId={copiedId}
        onCopyLink={handleCopyLink}
        onEdit={startEdit}
        onDelete={handleDelete}
      />
    </div>
  )
}
