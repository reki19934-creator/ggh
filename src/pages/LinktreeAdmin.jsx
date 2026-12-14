import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../components/Field.jsx'
import PageHead from '../components/PageHead.jsx'
import { useStore } from '../context/StoreContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { PUBLIC_PATHS } from '../routes/paths.js'

const emptyForm = (sortOrder = 0) => ({
  title: '',
  url: '',
  description: '',
  is_active: true,
  sort_order: sortOrder,
})

export default function LinktreeAdmin() {
  const { linktreeLinks, saveLinktreeLink, deleteLinktreeLink } = useStore()
  const [form, setForm] = useState(() => emptyForm(linktreeLinks.length))
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const links = [...linktreeLinks].sort(
    (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
  )

  usePageTitle('Linktree')

  function updateForm(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function startEdit(link) {
    setEditingId(link.id)
    setForm({
      title: link.title,
      url: link.url,
      description: link.description ?? '',
      is_active: link.is_active,
      sort_order: link.sort_order,
    })
    setFeedback('')
    setError('')
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm(links.length))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFeedback('')
    setError('')
    try {
      const parsedUrl = new URL(form.url.trim())
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Gunakan URL website yang diawali http:// atau https://.')
      }
      await saveLinktreeLink({
        ...form,
        id: editingId,
        url: parsedUrl.toString(),
        sort_order: Number(form.sort_order),
      })
      setFeedback(editingId ? 'Tautan berhasil diperbarui.' : 'Tautan berhasil ditambahkan.')
      resetForm()
    } catch (saveError) {
      setError(saveError.message || 'Tautan gagal disimpan. Periksa koneksi dan izin admin.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(link) {
    if (!window.confirm(`Hapus tautan “${link.title}”?`)) return
    setFeedback('')
    setError('')
    try {
      await deleteLinktreeLink(link.id)
      if (editingId === link.id) resetForm()
      setFeedback('Tautan berhasil dihapus.')
    } catch (deleteError) {
      setError(deleteError.message || 'Tautan gagal dihapus.')
    }
  }

  return (
    <div className="page linktree-admin">
      <PageHead
        eyebrow="Kelola konten"
        title="Linktree"
        subtitle="Atur tautan yang tampil pada halaman publik Linktree."
        actions={(
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.linktree} target="_blank" rel="noreferrer">
              Buka halaman publik
            </Link>
          </div>
        )}
      />

      <section className="panel" aria-labelledby="linktree-form-title">
        <h2 className="panel__title" id="linktree-form-title">
          {editingId ? 'Edit tautan' : 'Tambah tautan'}
        </h2>
        <form className="linktree-admin__form" onSubmit={handleSubmit}>
          <div className="field-grid">
            <Field label="Nama tautan" htmlFor="linktree-title" full>
              <input
                id="linktree-title"
                name="title"
                value={form.title}
                onChange={updateForm}
                maxLength={80}
                required
              />
            </Field>
            <Field label="URL tujuan" htmlFor="linktree-url" full>
              <input
                id="linktree-url"
                name="url"
                type="url"
                inputMode="url"
                placeholder="https://"
                value={form.url}
                onChange={updateForm}
                required
              />
            </Field>
            <Field label="Keterangan" htmlFor="linktree-description" full>
              <input
                id="linktree-description"
                name="description"
                value={form.description}
                onChange={updateForm}
                maxLength={160}
              />
            </Field>
            <Field label="Urutan tampil" htmlFor="linktree-order">
              <input
                id="linktree-order"
                name="sort_order"
                type="number"
                min="0"
                step="1"
                value={form.sort_order}
                onChange={updateForm}
                required
              />
            </Field>
            <label className="checkbox-label linktree-admin__active">
              <input
                name="is_active"
                type="checkbox"
                checked={form.is_active}
                onChange={updateForm}
              />
              Tampilkan di halaman publik
            </label>
          </div>
          {error && <p className="field__error" role="alert">{error}</p>}
          {feedback && <p className="saved-flag" role="status">{feedback}</p>}
          <div className="panel__actions">
            <button className="btn" type="submit" disabled={saving}>
              {saving ? 'Menyimpan…' : editingId ? 'Simpan perubahan' : 'Tambah tautan'}
            </button>
            {editingId && (
              <button className="btn btn--ghost" type="button" onClick={resetForm}>
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel" aria-labelledby="linktree-list-title">
        <div className="panel__head">
          <div>
            <h2 className="panel__title" id="linktree-list-title">Tautan</h2>
            <p className="panel__note">{links.length} tautan tersimpan.</p>
          </div>
        </div>
        {links.length ? (
          <ul className="linktree-admin__list">
            {links.map((link) => (
              <li className="linktree-admin__item" key={link.id}>
                <div className="linktree-admin__info">
                  <div className="linktree-admin__title-row">
                    <strong>{link.title}</strong>
                    <span className={`badge ${link.is_active ? 'badge--selesai' : 'badge--pending'}`}>
                      {link.is_active ? 'Aktif' : 'Disembunyikan'}
                    </span>
                  </div>
                  <a href={link.url} target="_blank" rel="noreferrer">{link.url}</a>
                  {link.description && <p>{link.description}</p>}
                  <small>Urutan {link.sort_order + 1}</small>
                </div>
                <div className="linktree-admin__actions">
                  <button className="btn btn--sm btn--ghost" type="button" onClick={() => startEdit(link)}>
                    Edit
                  </button>
                  <button className="btn btn--sm btn--danger" type="button" onClick={() => handleDelete(link)}>
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="panel__note">Belum ada tautan. Tambahkan tautan melalui formulir di atas.</p>
        )}
      </section>
    </div>
  )
}