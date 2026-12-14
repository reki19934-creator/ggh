import { Navigate } from 'react-router-dom'
import Home from '../pages/Home.jsx'
import Projects from '../pages/Projects.jsx'
import ProjectDetail from '../pages/ProjectDetail.jsx'
import Categories from '../pages/Categories.jsx'
import CategoryInfo from '../pages/CategoryInfo.jsx'
import Paket from '../pages/Paket.jsx'
import Linktree from '../pages/Linktree.jsx'
import WeddingEventPage from '../pages/WeddingEventPage.jsx'
import WeddingEventPrint from '../pages/WeddingEventPrint.jsx'
import Login from '../pages/Login.jsx'
import { PUBLIC_PATHS as P } from './paths.js'

// Halaman publik: checkout hanya di /paket; /proyek dan /kategori hanya informasi.
// Tautan lama dialihkan agar bookmark tidak menemui halaman kosong.
export const publicRoutes = [
  { path: P.home, element: <Home /> },
  { path: P.projects, element: <Projects /> },
  { path: P.projectDetail, element: <ProjectDetail /> },
  { path: P.categories, element: <Categories /> },
  { path: P.categoryDetail, element: <CategoryInfo /> },
  { path: P.packages, element: <Paket /> },
  { path: P.linktree, element: <Linktree /> },
  { path: P.eventPrint, element: <WeddingEventPrint /> },
  { path: P.eventPage, element: <WeddingEventPage /> },
  { path: P.login, element: <Login /> },
  { path: '/product/:id', element: <Navigate to={P.projects} replace /> },
  { path: '/checkout', element: <Navigate to={P.packages} replace /> },
  { path: '/bag', element: <Navigate to={P.packages} replace /> },
]
