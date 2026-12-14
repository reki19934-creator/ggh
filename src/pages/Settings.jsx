import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { DEFAULT_SETTINGS } from '../data/defaults.js'
import { financeSummary } from '../data/dashboard.js'
import { formatPrice } from '../data/products.js'
import usePageTitle from '../hooks/usePageTitle.js'
import Field from '../components/Field.jsx'
import FieldGrid from '../components/FieldGrid.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'

export default function Settings() {
  const { settings, setSettings, resetAll, products, projects, templates, orders } = useStore()
  const finance = financeSummary(orders)
  const [bank, setBank] = useState(settings.bank)
  const [prefs, setPrefs] = useState({
    darkMode: settings.darkMode,
    notifications: settings.notifications,
  })
  const [saved, setSaved] = useState(false)
  const [prefsSaved, setPrefsSaved] = useState(false)

  usePageTitle('Pengaturan')

  function update(patch) {
    setBank((prev) => ({ ...prev, ...patch }))
    setSaved(false)
  }

  function handleSave(event) {
    event.preventDefault()
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.querySelector(':invalid')?.focus()
      return
    }
    setSettings((prev) => ({ ...prev, bank }))
    setSaved(true)
  }

  function handleBankCancel() {
    setBank(settings.bank)
    setSaved(false)
  }

  function updatePrefs(patch) {
    setPrefs((prev) => ({ ...prev, ...patch }))
    setPrefsSaved(false)
  }

  function handlePrefsSave(event) {
    event.preventDefault()
    setSettings((prev) => ({ ...prev, ...prefs }))
    setPrefsSaved(true)
  }

  function handlePrefsCancel() {
    setPrefs({
      darkMode: settings.darkMode,
      notifications: settings.notifications,
    })
    setPrefsSaved(false)
  }

  function handleReset() {
    if (
      window.confirm(
        'Setel ulang paket, Acara, pesanan, template, profil, dan pengaturan di browser ini?',
      )
    ) {
      resetAll()
      setBank(DEFAULT_SETTINGS.bank)
      setPrefs({
        darkMode: DEFAULT_SETTINGS.darkMode,
        notifications: DEFAULT_SETTINGS.notifications,
      })
      setSaved(false)
      setPrefsSaved(false)
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Preferensi sistem"
        title="Pengaturan"
        subtitle="Atur tampilan, rekening pembayaran, dan data lokal yang dipakai seluruh dashboard."
      />

      <MiniStats
        label="Ringkasan sistem"
        items={[
          { label: 'Paket aktif', value: products.length },
          { label: 'Acara', value: projects.length },
          { label: 'Template', value: templates.length },
          { label: 'Nilai pesanan', value: formatPrice(finance.total) },
        ]}
      />

      <form className="panel" aria-labelledby="pref-title" onSubmit={handlePrefsSave}>
        <h2 id="pref-title" className="panel__title">
          Preferensi
        </h2>
        <p className="panel__note">Antarmuka menggunakan Bahasa Indonesia.</p>
        <div className="setting-row">
          <div>
            <p className="setting-row__label">Mode gelap</p>
            <p className="setting-row__help">Tampilan dashboard dan halaman publik lebih gelap.</p>
          </div>
          <label className="switch" htmlFor="s-dark">
            <input
              id="s-dark"
              name="darkMode"
              type="checkbox"
              checked={Boolean(prefs.darkMode)}
              onChange={(event) => updatePrefs({ darkMode: event.target.checked })}
            />
            <span className="visually-hidden">Aktifkan mode gelap</span>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <p className="setting-row__label">Notifikasi</p>
            <p className="setting-row__help">Tampilkan pengingat pesanan yang menunggu verifikasi.</p>
          </div>
          <label className="switch" htmlFor="s-notify">
            <input
              id="s-notify"
              name="notifications"
              type="checkbox"
              checked={Boolean(prefs.notifications)}
              onChange={(event) => updatePrefs({ notifications: event.target.checked })}
            />
            <span className="visually-hidden">Aktifkan notifikasi</span>
          </label>
        </div>
        <div className="panel__actions">
          <button type="button" className="btn btn--ghost" onClick={handlePrefsCancel}>
            Batal
          </button>
          <button type="submit" className="btn">
            Simpan preferensi
          </button>
          {prefsSaved && (
            <span className="saved-flag" role="status" aria-live="polite">
              Tersimpan
            </span>
          )}
        </div>
      </form>

      <form className="panel" aria-labelledby="bank-title" onSubmit={handleSave}>
        <h2 id="bank-title" className="panel__title">Rekening pembayaran</h2>
        <p className="panel__note">
          Rekening ini ditampilkan di halaman Paket sebagai tujuan transfer pembeli.
        </p>
        <FieldGrid>
          <Field id="s-bank-name" label="Bank">
            <input
              id="s-bank-name"
              name="bankName"
              type="text"
              value={bank.bankName}
              onChange={(e) => update({ bankName: e.target.value })}
              required
            />
          </Field>
          <Field id="s-bank-account" label="Nomor rekening">
            <input
              id="s-bank-account"
              name="accountNumber"
              type="text"
              inputMode="numeric"
              value={bank.accountNumber}
              onChange={(e) => update({ accountNumber: e.target.value })}
              required
            />
          </Field>
          <Field id="s-bank-holder" label="Atas nama" full>
            <input
              id="s-bank-holder"
              name="accountHolder"
              type="text"
              value={bank.accountHolder}
              onChange={(e) => update({ accountHolder: e.target.value })}
              required
            />
          </Field>
        </FieldGrid>
        <div className="panel__actions">
          <button type="button" className="btn btn--ghost" onClick={handleBankCancel}>
            Batal
          </button>
          <button type="submit" className="btn">
            Simpan rekening
          </button>
          {saved && (
            <span className="saved-flag" role="status" aria-live="polite">
              Tersimpan
            </span>
          )}
        </div>
      </form>

      <section className="panel" aria-label="Data">
        <h2 className="panel__title">Data</h2>
        <p className="setting-row__help">
          Menghapus paket, Acara, pesanan, profil, dan pengaturan yang tersimpan di browser ini.
        </p>
        <div className="panel__actions">
          <button type="button" className="btn btn--danger" onClick={handleReset}>
            Setel ulang data lokal
          </button>
        </div>
      </section>
    </div>
  )
}
