import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import NotFound from '../pages/NotFound.jsx'
import { DASHBOARD_PATHS as D, PUBLIC_PATHS as P, dashboardPath } from './paths.js'

const DashboardHome = lazy(() => import('../pages/DashboardHome.jsx'))
const Orders = lazy(() => import('../pages/Orders.jsx'))
const InvoiceA4 = lazy(() => import('../pages/InvoiceA4.jsx'))
const Clients = lazy(() => import('../pages/Clients.jsx'))
const Finance = lazy(() => import('../pages/Finance.jsx'))
const Calendar = lazy(() => import('../pages/Calendar.jsx'))
const ServiceAdmin = lazy(() => import('../pages/ServiceAdmin.jsx'))
const ProductAdmin = lazy(() => import('../pages/ProductAdmin.jsx'))
const ProjectAdmin = lazy(() => import('../pages/ProjectAdmin.jsx'))
const Templates = lazy(() => import('../pages/Templates.jsx'))
const LinktreeAdmin = lazy(() => import('../pages/LinktreeAdmin.jsx'))
const WeddingEventAdmin = lazy(() => import('../pages/WeddingEventAdmin.jsx'))
const Profile = lazy(() => import('../pages/Profile.jsx'))
const Settings = lazy(() => import('../pages/Settings.jsx'))

// Rute di bawah /dashboard. Path bersifat relatif terhadap layout dashboard.
export const dashboardRoutes = [
  { index: true, element: <DashboardHome /> },
  { path: D.orders, element: <Orders /> },
  { path: D.orderInvoice, element: <InvoiceA4 /> },
  { path: D.clients, element: <Clients /> },
  { path: D.finance, element: <Finance /> },
  { path: D.calendar, element: <Calendar /> },
  { path: D.services, element: <ServiceAdmin /> },
  { path: D.packages, element: <ProductAdmin /> },
  { path: D.projects, element: <ProjectAdmin /> },
  { path: D.linktree, element: <LinktreeAdmin /> },
  { path: D.eventLinks, element: <WeddingEventAdmin /> },
  { path: D.templates, element: <Templates /> },
  { path: D.profile, element: <Profile /> },
  { path: D.settings, element: <Settings /> },
  { path: 'products', element: <Navigate to={dashboardPath(D.packages)} replace /> },
  { path: 'bag', element: <Navigate to={P.packages} replace /> },
  { path: '*', element: <NotFound /> },
]
