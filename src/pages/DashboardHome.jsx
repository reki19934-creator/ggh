import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice } from '../data/products.js'
import {
  activityFeed,
  financeSummary,
  formatActivityDate,
  orderFinance,
  packageBreakdown,
  statusBreakdown,
} from '../data/dashboard.js'
import usePageTitle from '../hooks/usePageTitle.js'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import DetailDialog from '../components/DetailDialog.jsx'
import DetailButton from '../components/DetailButton.jsx'
import IconAction from '../components/IconAction.jsx'
import TableActions from '../components/TableActions.jsx'
import { DASHBOARD_PATHS as D, dashboardPath, orderInvoicePath } from '../routes/paths.js'
import { inDateRange } from '../utils/filters.js'

const QUICK_LINKS = [
  { to: dashboardPath(D.orders), title: 'Pesanan', note: 'Verifikasi bukti transfer dan invoice.' },
  { to: dashboardPath(D.clients), title: 'Klien', note: 'Kontak yang tersinkron dengan pesanan.' },
  { to: dashboardPath(D.finance), title: 'Keuangan', note: 'Pemasukan dan pengeluaran usaha.' },
  { to: dashboardPath(D.services), title: 'Layanan', note: 'Ubah keterangan dan gambar booth.' },
  { to: dashboardPath(D.packages), title: 'Kelola paket', note: 'Atur harga, isi, dan gambar paket.' },
  { to: dashboardPath(D.projects), title: 'Kelola Acara', note: 'Perbarui dokumentasi acara.' },
  { to: dashboardPath(D.templates), title: 'Template', note: 'Catatan invoice dan pesan WhatsApp.' },
]

export default function DashboardHome() {
  const { orders, expenses, products, projects, profile } = useStore()
  const [detail, setDetail] = useState(null)
  const [range, setRange] = useState({ from: '', to: '' })
  const navigate = useNavigate()

  usePageTitle('Ringkasan')

  const filteredOrders = orders.filter((order) => inDateRange(order.date, range))
  const filteredExpenses = expenses.filter((item) => inDateRange(item.date, range))
  const expenseTotal = filteredExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  const stats = statusBreakdown(filteredOrders)
  const finance = financeSummary(filteredOrders)
  const netCashflow = finance.dp + finance.remaining - expenseTotal
  const activity = activityFeed(filteredOrders, 5)
  const popular = packageBreakdown(filteredOrders, products).slice(0, 4)
  const recent = [...filteredOrders].slice(0, 5)

  const columns = [
    {
      key: 'id',
      label: 'Pesanan',
      rowHeader: true,
      render: (order) => order.id,
    },
    { key: 'date', label: 'Tanggal', render: (order) => order.date || '—' },
    { key: 'customer', label: 'Pemesan', render: (order) => order.customer?.name || '—' },
    { key: 'total', label: 'Total', render: (order) => formatPrice(order.total) },
    {
      key: 'dp',
      label: 'DP 30%',
      render: (order) => formatPrice(orderFinance(order).dp),
    },
    { key: 'status', label: 'Status', render: (order) => <StatusBadge status={order.status} /> },
    {
      key: 'action',
      label: 'Aksi',
      render: (order) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(order)} />
          <IconAction
            icon="download"
            label="Buka invoice"
            to={orderInvoicePath(order.id)}
          />
          <IconAction icon="arrow-right" label="Kelola pesanan" to={dashboardPath(D.orders)} />
        </TableActions>
      ),
    },
  ]

  return (
    <div className="page">
      <PageHead
        eyebrow="Dashboard"
        title="Ringkasan"
        subtitle={
          <>
            Halo {profile.name.split(' ')[0]}, ini kondisi pesanan, keuangan, dan katalog Waktu Foto
            hari ini.
          </>
        }
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={dashboardPath(D.templates)}>
              Kelola template
            </Link>
            <Link className="btn" to={dashboardPath(D.orders)}>
              Lihat pesanan
            </Link>
          </div>
        }
      />

      <FilterToolbar label="Filter ringkasan">
        <DateRangeFilter idPrefix="home" from={range.from} to={range.to} onChange={setRange} />
      </FilterToolbar>

      <section className="overview__stats" aria-label="Statistik utama">
        <div className="stat">
          <p className="stat__value">{filteredOrders.length}</p>
          <p className="stat__label">Total pesanan</p>
        </div>
        <div className="stat">
          <p className="stat__value">{stats.find((row) => row.status === 'Menunggu')?.count ?? 0}</p>
          <p className="stat__label">Menunggu verifikasi</p>
        </div>
        <div className="stat">
          <p className="stat__value">
            {(stats.find((row) => row.status === 'Disetujui')?.count ?? 0) +
              (stats.find((row) => row.status === 'Selesai')?.count ?? 0)}
          </p>
          <p className="stat__label">Disetujui / selesai</p>
        </div>
        <div className="stat stat--accent">
          <p className="stat__value">{formatPrice(finance.total)}</p>
          <p className="stat__label">Total nilai pesanan</p>
        </div>
        <div className="stat">
          <p className="stat__value">{formatPrice(finance.dp)}</p>
          <p className="stat__label">DP diterima (30%)</p>
        </div>
        <div className="stat">
          <p className="stat__value">{formatPrice(finance.remaining)}</p>
          <p className="stat__label">Pelunasan H-3 (70%)</p>
        </div>
        <div className="stat">
          <p className="stat__value">{products.length}</p>
          <p className="stat__label">Paket aktif</p>
        </div>
        <div className="stat">
          <p className="stat__value">{projects.length}</p>
          <p className="stat__label">Acara dokumentasi</p>
        </div>
      </section>

      <div className="dash-grid">
        <section className="panel finance-panel" aria-labelledby="finance-title">
          <div className="panel__head">
            <div>
              <h2 className="panel__title" id="finance-title">
                Data keuangan
              </h2>
              <p className="panel__note">
                Mengikuti pembayaran 30% di awal dan pelunasan H-3 dari setiap pesanan.
              </p>
            </div>
            <Link className="btn btn--sm btn--ghost" to={dashboardPath(D.orders)}>
              Detail pesanan
            </Link>
          </div>

          <MiniStats
            items={[
              { label: 'Sudah lunas', value: formatPrice(finance.settled) },
              { label: 'Belum ditagih', value: formatPrice(finance.outstanding) },
              { label: 'Pengeluaran', value: formatPrice(expenseTotal) },
              { label: 'Estimasi kas bersih', value: formatPrice(netCashflow) },
            ]}
          />

          <h3 className="subhead">Nilai pesanan per status</h3>
          {stats.length === 0 ? (
            <p className="panel__note">Belum ada pesanan untuk diringkas.</p>
          ) : (
            <ul className="bar-list">
              {stats.map((row) => (
                <li key={row.status} className="bar-row">
                  <div className="bar-row__label">
                    <StatusBadge status={row.status} />
                    <span>{formatPrice(row.total)}</span>
                  </div>
                  <div
                    className="bar-track"
                    role="img"
                    aria-label={`${row.status}: ${row.share}% dari total nilai pesanan`}
                  >
                    <span style={{ inlineSize: `${row.share}%` }} />
                  </div>
                  <span className="bar-row__value">{row.count} pesanan</span>
                </li>
              ))}
            </ul>
          )}

          <h3 className="subhead">Rincian pembayaran</h3>
          <DataTable
            label="rincian keuangan"
            columns={[
              { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              { key: 'count', label: 'Pesanan', render: (row) => row.count },
              { key: 'total', label: 'Nilai', render: (row) => formatPrice(row.total) },
              { key: 'dp', label: 'DP', render: (row) => formatPrice(row.dp) },
              { key: 'remaining', label: 'Pelunasan', render: (row) => formatPrice(row.remaining) },
            ]}
            rows={stats}
          />
        </section>

        <section className="panel activity-panel" aria-labelledby="activity-title">
          <h2 className="panel__title" id="activity-title">
            Aktivitas terbaru
          </h2>
          {activity.length === 0 ? (
            <p className="panel__note">
              Perubahan status pesanan akan tampil di sini, lengkap dengan waktu dan pengelolanya.
            </p>
          ) : (
            <ol className="timeline">
              {activity.map((item) => (
                <li key={item.id} className="timeline__item">
                  <StatusBadge status={item.status} />
                  <p className="timeline__text">
                    {item.orderId} · {item.customer}
                  </p>
                  <p className="timeline__meta">
                    {formatActivityDate(item.at)} · {item.by}
                  </p>
                  {item.reason && <p className="timeline__meta">Alasan: {item.reason}</p>}
                </li>
              ))}
            </ol>
          )}

          {popular.length > 0 && (
            <>
              <h3 className="subhead">Paket paling sering dipesan</h3>
              <ol className="rank-list">
                {popular.map((item) => (
                  <li key={item.name}>
                    <span>{item.name}</span>
                    <span>{item.count} pesanan</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <section className="panel quick-panel" aria-labelledby="quick-title">
        <h2 className="panel__title" id="quick-title">
          Akses cepat
        </h2>
        <div className="quick-grid">
          {QUICK_LINKS.map((link) => (
            <Link key={link.to} className="quick-card" to={link.to}>
              <strong>{link.title}</strong>
              <span>{link.note}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="overview-recent-title">
        <div className="panel__head">
          <h2 className="panel__title" id="overview-recent-title">
            Pesanan terbaru
          </h2>
          <Link className="btn btn--sm btn--ghost" to={dashboardPath(D.orders)}>
            Semua pesanan
          </Link>
        </div>
        <DataTable
          label="pesanan terbaru"
          columns={columns}
          rows={recent}
          emptyTitle="Belum ada pesanan."
          emptyDescription="Pesanan dari halaman Paket akan muncul di sini."
        />
      </section>

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.id ?? ''}
        eyebrow="Detail pesanan terbaru"
        onClose={() => setDetail(null)}
        sections={[
          {
            title: 'Pesanan',
            items: detail && [
              { label: 'Status', value: <StatusBadge status={detail.status} /> },
              { label: 'Tanggal', value: detail.date || '—' },
              { label: 'Pemesan', value: detail.customer?.name || '—' },
              { label: 'WhatsApp', value: detail.customer?.phone || '—' },
              { label: 'Item', value: (detail.items ?? []).join(', ') || '—' },
              { label: 'Total', value: formatPrice(detail.total) },
              { label: 'DP 30%', value: formatPrice(orderFinance(detail).dp) },
              { label: 'Pelunasan H-3', value: formatPrice(orderFinance(detail).remaining) },
            ],
          },
        ]}
        actions={[
          {
            label: 'Kelola pesanan',
            onClick: () => {
              setDetail(null)
              navigate(dashboardPath(D.orders))
            },
          },
        ]}
      />
    </div>
  )
}
