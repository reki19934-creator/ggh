import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { DASHBOARD_PATHS } from '../routes/paths.js'

export default function Login() {
  const { auth, loading, login, signUp, logout } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? DASHBOARD_PATHS.root
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  usePageTitle('Masuk')

  if (loading) {
    return (
      <main className="auth-pending" aria-busy="true">
        <p>Menyiapkan sesi…</p>
      </main>
    )
  }

  if (auth.user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid')
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus()
      return
    }

    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    const name = String(data.get('name') ?? '').trim()

    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (mode === 'signup') {
        const result = await signUp(email, password, name)
        if (result.session) await logout()
        setNotice('Akun dibuat. Hubungi pemilik untuk mengaktifkan akses admin, lalu masuk.')
      } else {
        await login(email, password)
        navigate(from, { replace: true })
      }
    } catch (cause) {
      setError(cause?.message || 'Autentikasi gagal. Silakan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <div className="login__card">
        <h1>{mode === 'signup' ? 'Buat akun admin' : 'Masuk'}</h1>
        <p className="login__hint">
          {mode === 'signup'
            ? 'Daftar untuk mengelola paket, pesanan, dan pengaturan.'
            : 'Masukkan email dan kata sandi akun Supabase Anda.'}
        </p>

        {error && <p className="login__error" role="alert">{error}</p>}
        {notice && <p className="login__notice" role="status">{notice}</p>}

        <form className="login__form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <p className="field">
              <label htmlFor="login-name">Nama</label>
              <input
                id="login-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Nama admin"
                required
              />
            </p>
          )}
          <p className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              required
            />
          </p>
          <p className="field">
            <label htmlFor="login-password">Kata sandi</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              minLength="6"
              required
            />
          </p>
          <button type="submit" className="btn btn--block" disabled={busy}>
            {busy ? 'Memproses…' : mode === 'signup' ? 'Daftar' : 'Masuk'}
          </button>
        </form>

        <button
          type="button"
          className="login__switch"
          onClick={() => {
            setMode((current) => (current === 'login' ? 'signup' : 'login'))
            setError('')
            setNotice('')
          }}
        >
          {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </button>
      </div>
    </div>
  )
}
