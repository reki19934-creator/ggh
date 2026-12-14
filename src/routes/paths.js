// Sumber tunggal untuk URL. Mengubah rute cukup di satu tempat; menu dan
// tautan tidak lagi menyimpan string duplikat yang bisa melenceng.
export const PUBLIC_PATHS = Object.freeze({
  home: '/',
  projects: '/proyek',
  projectDetail: '/proyek/:id',
  categories: '/kategori',
  categoryDetail: '/kategori/:slug',
  packages: '/paket',
  linktree: '/linktree',
  eventPage: '/acara/:slug',
  eventPrint: '/acara/:slug/cetak',
  login: '/login',
})

export const DASHBOARD_PATHS = Object.freeze({
  root: '/dashboard',
  orders: 'orders',
  orderInvoice: 'orders/:id/invoice',
  clients: 'klien',
  finance: 'keuangan',
  calendar: 'kalender',
  services: 'layanan',
  packages: 'paket',
  projects: 'proyek',
  linktree: 'linktree',
  eventLinks: 'link-acara',
  templates: 'templates',
  profile: 'profile',
  settings: 'settings',
})

/** Build an absolute dashboard URL from a subpath in DASHBOARD_PATHS. */
export function dashboardPath(subpath = '') {
  return subpath ? `${DASHBOARD_PATHS.root}/${subpath}` : DASHBOARD_PATHS.root
}

/** Build the A4 invoice route for a given order ID. */
export function orderInvoicePath(orderId) {
  return `${DASHBOARD_PATHS.root}/${DASHBOARD_PATHS.orders}/${encodeURIComponent(orderId)}/invoice`
}

/** Build public detail routes from slugs/IDs. */
export const categoryPath = (slug) => `${PUBLIC_PATHS.categories}/${encodeURIComponent(slug)}`
export const projectPath = (id) => `${PUBLIC_PATHS.projects}/${encodeURIComponent(id)}`
export const eventPath = (slug) => `/acara/${encodeURIComponent(slug)}`
export const eventPrintPath = (slug) => `/acara/${encodeURIComponent(slug)}/cetak`
