import { useRoutes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import NotFound from './pages/NotFound.jsx'
import { publicRoutes } from './routes/publicRoutes.jsx'
import { dashboardRoutes } from './routes/dashboardRoutes.jsx'
import { DASHBOARD_PATHS } from './routes/paths.js'

// Pemisaan halaman:
// Publik → /paket (satu-satunya tempat checkout), /proyek (dokumentasi),
// /kategori (keterangan layanan). Dashboard → pesanan, paket, dan proyek terpisah.
// Konfigurasi rute dipindah ke src/routes agar App.jsx tetap menjadi komposisi shell.
const routes = [
  {
    element: <Layout />,
    children: [
      ...publicRoutes,
      {
        path: DASHBOARD_PATHS.root,
        element: (
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        ),
        children: dashboardRoutes,
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export default function App() {
  return <ErrorBoundary>{useRoutes(routes)}</ErrorBoundary>
}
