import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailDialog from '../components/DetailDialog.jsx'
import DetailButton from '../components/DetailButton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Field from '../components/Field.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import ClientFormModal from '../components/clients/ClientFormModal.jsx'
import SettlementModal from '../components/clients/SettlementModal.jsx'
import {
  EMPTY_CLIENT,
  buildClientDetailSections,
  newClientId,
  phoneKey,
} from '../components/clients/clientUtils.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { formatPrice } from '../data/products.js'
import { orderFinance } from '../data/dashboard.js'
import { waLink } from '../data/brand.js'
import { DASHBOARD_PATHS as D, dashboardPath, orderInvoicePath } from '../routes/paths.js'
import { downloadCsv } from '../utils/csvExport.js'
import { dateOf, inDateRange, todayISO } from '../utils/filters.js'
import { fileToProofDataUrl } from '../utils/imageUpload.js'

export default function Clients() {
  const { clients, orders, saveClient, deleteClient, settleOrder, profile } = useStore()
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [settlementOpen, setSettlementOpen] = useState(false)
  const [settlementDraft, setSettlementDraft] = useState(null)
  const [settlementError, setSettlementError] = useState('')
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [orderFilter, setOrderFilter] = useState('Semua')
  const navigate = useNavigate()

  usePageTitle('Kelola klien')

  function relatedOrders(client) {
    return orders.filter(
      (order) => phoneKey(order.customer?.phone) === phoneKey(client.phone) && phoneKey(client.phone),
    )
  }

  function clientDate(client) {
    const latest = relatedOrders(client)
      .map((order) => order.date)
      .filter(Boolean)
      .sort()
      .at(-1)
    return latest || dateOf(client, todayISO())
  }

  const visible = clients.filter((client) => {
    const text = `${client.name} ${client.phone} ${client.email ?? ''}`.toLowerCase()
    const hasOrders = relatedOrders(client).length > 0
    const matchesStatus =
      orderFilter === 'Semua' ||
      (orderFilter === 'Pernah memesan' && hasOrders) ||
      (orderFilter === 'Belum memesan' && !hasOrders)
    return matchesStatus && inDateRange(clientDate(client), range) && text.includes(query.toLowerCase())
  })
  const withOrders = clients.filter((client) => relatedOrders(client).length > 0).length
  const totalValue = clients.reduce(
    (sum, client) =>
      sum + relatedOrders(client).reduce((acc, order) => acc + orderFinance(order).total, 0),
    0,
  )

  const columns = [
    {
      key: 'name',
      label: 'Klien',
      rowHeader: true,
      render: (client) => (
        <div className="cell-client">
          <span className="avatar avatar--sm" aria-hidden="true">
            {String(client.name ?? '?').trim().slice(0, 1).toUpperCase()}
          </span>
          <span>{client.name}</span>
        </div>
      ),
    },
    { key: 'phone', label: 'WhatsApp', render: (client) => client.phone || 'â€”' },
    { key: 'email', label: 'Email', render: (client) => client.email || 'â€”' },
    { key: 'orders', label: 'Pesanan', render: (client) => relatedOrders(client).length },
    {
      key: 'action',
      label: 'Aksi',
      render: (client) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(client)} />
          <IconAction icon="edit" label="Ubah klien" onClick={() => openEdit(client)} />
          <IconAction
            icon="trash"
            label="Hapus klien"
            variant="danger"
            onClick={() => handleDelete(client)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    setEditingId(null)
    setDraft({ ...EMPTY_CLIENT })
  }

  function openEdit(client) {
    setEditingId(client.id)
    setDraft({ ...EMPTY_CLIENT, ...client })
  }

  function closeDialog() {
    setEditingId(null)
    setDraft(null)
  }

  function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()
    const phone = draft.phone.trim()
    if (!name || !phone) return
    saveClient({
      ...draft,
      id: editingId ?? newClientId(),
      name,
      phone,
      createdAt: draft.createdAt || todayISO(),
      updatedAt: todayISO(),
      email: draft.email.trim(),
      address: draft.address.trim(),
      notes: draft.notes.trim(),
    })
    closeDialog()
  }

  function handleDelete(client) {
    if (window.confirm(`Hapus klien â€œ${client.name}â€? Pesanan yang sudah ada tidak berubah.`)) {
      deleteClient(client.id)
      setDetail(null)
    }
  }

  const detailOrders = detail
    ? relatedOrders(detail)
        .slice()
        .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
    : []

  const activeDetailOrders = detailOrders.filter(
    (order) => order.status !== 'Ditolak' && order.status !== 'Dibatalkan',
  )
  const detailFinance = activeDetailOrders.reduce(
    (acc, order) => {
      const money = orderFinance(order)
      acc.total += money.total
      acc.dp += money.dp
      acc.remaining += money.remaining
      return acc
    },
    { total: 0, dp: 0, remaining: 0 },
  )
  const latestInvoiceOrder = activeDetailOrders[0]

  function openSettlement(order) {
    if (!order) return
    setSettlementDraft({
      orderId: order.id,
      amount: orderFinance(order).remaining,
      date: todayISO(),
      proof: null,
      proofName: '',
    })
    setSettlementError('')
    setSettlementOpen(true)
  }

  async function handleSettlementProof(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const { dataUrl } = await fileToProofDataUrl(file)
      setSettlementDraft((prev) => ({ ...prev, proof: dataUrl, proofName: file.name }))
      setSettlementError('')
    } catch (cause) {
      setSettlementError(cause?.message || 'Bukti transfer gagal diproses.')
    }
  }

  async function handleSettlementSubmit(event) {
    event.preventDefault()
    if (!settlementDraft?.proof) {
      setSettlementError('Unggah bukti transfer pelunasan.')
      return
    }
    const amount = Number(settlementDraft.amount) || 0
    if (amount <= 0) {
      setSettlementError('Nominal pelunasan harus lebih dari Rp0.')
      return
    }
    const saved = await settleOrder(
      settlementDraft.orderId,
      { amount, date: settlementDraft.date, proof: settlementDraft.proof },
      profile.name,
    )
    if (!saved) {
      setSettlementError('Pelunasan gagal disimpan. Coba lagi.')
      return
    }
    setSettlementOpen(false)
    setSettlementDraft(null)
  }

  function handleExportCsv() {
    downloadCsv(
      'klien-waktufoto.csv',
      ['Nama', 'WhatsApp', 'Email', 'Alamat', 'Jumlah Pesanan', 'Catatan'],
      visible.map((client) => [
        client.name,
        client.phone,
        client.email ?? '',
        client.address ?? '',
        relatedOrders(client).length,
        client.notes ?? '',
      ]),
    )
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Kontak & pesanan"
        title="Kelola klien"
        subtitle="Arsip kontak sekaligus sumber data pesanan. Saat membuat pesanan, klien bisa dipilih agar nama, telepon, dan alamat terisi otomatis. Klien baru dari pesanan juga tersimpan di sini."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleExportCsv}>
              Ekspor CSV
            </button>
            <button type="button" className="btn" onClick={openNew}>
              Tambah klien
            </button>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan klien"
        items={[
          { label: 'Total klien', value: clients.length },
          { label: 'Pernah memesan', value: withOrders },
          { label: 'Total nilai pesanan', value: formatPrice(totalValue) },
          { label: 'Pesanan tercatat', value: orders.length },
        ]}
      />

      <FilterToolbar label="Filter klien">
        <FilterBar variant="single" label="Cari klien">
          <SearchField
            id="c-search"
            label="Cari klien"
            value={query}
            onChange={setQuery}
            placeholder="Nama, WhatsApp, atau email"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="c" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Filter pesanan klien">
          <Field id="c-order-filter" label="Status pesanan">
            <select
              id="c-order-filter"
              value={orderFilter}
              onChange={(event) => setOrderFilter(event.target.value)}
            >
              {['Semua', 'Pernah memesan', 'Belum memesan'].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {clients.length === 0 ? (
        <EmptyState
          title="Belum ada klien."
          description="Tambahkan klien atau buat pesanan agar kontak tersimpan otomatis."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah klien
            </button>
          }
        />
      ) : (
        <DataTable
          label="daftar klien"
          columns={columns}
          rows={visible}
          total={clients.length}
          emptyTitle="Tidak ada klien yang cocok."
          emptyDescription="Ubah kata kunci untuk melihat klien lain."
        />
      )}

      <ClientFormModal
        draft={draft}
        editingId={editingId}
        onClose={closeDialog}
        onSave={handleSave}
        onChange={setDraft}
      />

      <SettlementModal
        open={settlementOpen}
        draft={settlementDraft}
        error={settlementError}
        orders={activeDetailOrders}
        onClose={() => setSettlementOpen(false)}
        onChange={setSettlementDraft}
        onProofChange={handleSettlementProof}
        onSubmit={handleSettlementSubmit}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.name ?? ''}
        eyebrow="Detail klien"
        onClose={() => setDetail(null)}
        sections={buildClientDetailSections(detail, detailOrders, activeDetailOrders, detailFinance)}
        actions={[
          ...(latestInvoiceOrder
            ? [
                {
                  label: 'Invoice terbaru',
                  onClick: () => navigate(orderInvoicePath(latestInvoiceOrder.id)),
                },
                { label: 'Catat pelunasan', onClick: () => openSettlement(latestInvoiceOrder) },
              ]
            : []),
          { label: 'Buka keuangan', onClick: () => navigate(dashboardPath(D.finance)) },
          ...(detail?.phone
            ? [
                {
                  label: 'Chat WhatsApp',
                  onClick: () =>
                    window.open(
                      waLink(`Halo ${detail.name}, saya ingin bertanya tentang layanan.`),
                      '_blank',
                    ),
                },
              ]
            : []),
        ]}
      />
    </div>
  )
}
