import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../data/products.js'
import { financeSummary } from '../data/dashboard.js'
import usePageTitle from '../hooks/usePageTitle.js'
import Field from '../components/Field.jsx'
import FieldGrid from '../components/FieldGrid.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import ImageUpload from '../components/ImageUpload.jsx'
import { DASHBOARD_PATHS as D, dashboardPath } from '../routes/paths.js'

export default function Profile() {
  const { profile, setProfile, orders } = useStore()
  const [draft, setDraft] = useState(profile)
  const [saved, setSaved] = useState(false)

  usePageTitle('Profil')

  const finance = financeSummary(orders)
  const initials = profile.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  function handleSave(event) {
    event.preventDefault()
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.querySelector(':invalid')?.focus()
      return
    }
    setProfile(draft)
    setSaved(true)
  }

  function handleCancel() {
    setDraft(profile)
    setSaved(false)
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Akun admin"
        title="Profil"
        subtitle="Identitas pengelola yang dipakai pada faktur dan pesan WhatsApp."
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={dashboardPath(D.settings)}>
              Pengaturan
            </Link>
          </div>
        }
      />

      <div className="profile">
        <section className="profile__card" aria-label="Akun">
          {profile.logo ? (
            <img className="avatar avatar--logo" src={profile.logo} alt="Logo Waktu Foto" />
          ) : (
            <div className="avatar" aria-hidden="true">
              {initials}
            </div>
          )}
          <div>
            <p className="profile__name">{profile.name}</p>
            <p className="profile__email">{profile.email}</p>
            <p className="profile__since">Anggota sejak {profile.joinedAt}</p>
          </div>
        </section>

        <section className="profile__stats" aria-label="Aktivitas">
          <div className="stat">
            <p className="stat__value">{orders.length}</p>
            <p className="stat__label">Pesanan dikelola</p>
          </div>
          <div className="stat">
            <p className="stat__value">{formatPrice(finance.total)}</p>
            <p className="stat__label">Total nilai pesanan</p>
          </div>
        </section>
      </div>

      <MiniStats
        label="Pembayaran yang dikelola"
        items={[
          { label: 'DP diterima', value: formatPrice(finance.dp) },
          { label: 'Pelunasan H-3', value: formatPrice(finance.remaining) },
          { label: 'Sudah lunas', value: formatPrice(finance.settled) },
          { label: 'Belum ditagih', value: formatPrice(finance.outstanding) },
        ]}
      />

      <section className="panel" aria-label="Ubah akun">
        <h2 className="panel__title">Detail akun</h2>
        <form onSubmit={handleSave}>
          <FieldGrid>
            <Field id="pf-name" label="Nama">
              <input
                id="pf-name"
                name="name"
                type="text"
                autoComplete="name"
                value={draft.name}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, name: e.target.value }))
                  setSaved(false)
                }}
                required
              />
            </Field>
            <Field id="pf-email" label="Email">
              <input
                id="pf-email"
                name="email"
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, email: e.target.value }))
                  setSaved(false)
                }}
                required
              />
            </Field>
            <ImageUpload
              id="pf-logo"
              label="Logo"
              value={draft.logo ?? ''}
              onChange={(logo) => {
                setDraft((d) => ({ ...d, logo }))
                setSaved(false)
              }}
              full
            />
            <ImageUpload
              id="pf-signature"
              label="Tanda tangan"
              value={draft.signature ?? ''}
              onChange={(signature) => {
                setDraft((d) => ({ ...d, signature }))
                setSaved(false)
              }}
              full
              hint="PNG transparan untuk hasil tanda tangan paling rapi."
            />
          </FieldGrid>
          <div className="panel__actions">
            <button type="button" className="btn btn--ghost" onClick={handleCancel}>
              Batal
            </button>
            <button type="submit" className="btn">
              Simpan perubahan
            </button>
            {saved && (
              <span className="saved-flag" role="status" aria-live="polite">
                Tersimpan
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="panel" aria-label="Pesanan">
        <h2 className="panel__title">Pesanan</h2>
        <p className="panel__note">
          {orders.length === 0
            ? 'Belum ada pesanan. Pesanan yang dibuat saat checkout akan muncul di sini.'
            : `Anda memiliki ${orders.length} pesanan dalam riwayat.`}
        </p>
        <div className="panel__actions">
          <Link to={dashboardPath(D.orders)} className="btn btn--ghost btn--sm">
            Kelola pesanan
          </Link>
        </div>
      </section>
    </div>
  )
}
