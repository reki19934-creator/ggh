import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { createAddOnState, formatPrice } from '../data/products.js'
import { calculateTotals } from '../data/orderTotals.js'
import { BUSINESS_NAME, waLink } from '../data/brand.js'
import {
  buildTemplateContext,
  defaultTemplate,
  renderTemplate,
  templatesOfType,
} from '../data/templates.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import DetailDialog from '../components/DetailDialog.jsx'
import DetailButton from '../components/DetailButton.jsx'
import IconAction from '../components/IconAction.jsx'
import TableActions from '../components/TableActions.jsx'
import InvoiceFormModal from '../components/InvoiceFormModal.jsx'
import OrderCheckoutModal from '../components/orders/OrderCheckoutModal.jsx'
import OrderEditModal from '../components/orders/OrderEditModal.jsx'
import OrderProofModal from '../components/orders/OrderProofModal.jsx'
import {
  FALLBACK_ORDER_DATE,
  ORDER_APPROVED,
  ORDER_PENDING,
  ORDER_STATUSES,
  buildOrderDetailSections,
  createUniqueOrderId,
  describeOrderAddOn,
  describeOrderLine,
  toOrderDraft,
} from '../components/orders/orderUtils.jsx'
import { financeSummary, orderFinance } from '../data/dashboard.js'
import { orderInvoicePath } from '../routes/paths.js'
import { downloadCsv } from '../utils/csvExport.js'
import { inDateRange } from '../utils/filters.js'
import { copyText } from '../utils/clipboard.js'

export default function Orders() {
  const {
    orders,
    products,
    templates,
    settings,
    profile,
    clients,
    saveOrder,
    deleteOrder,
    setOrderStatus,
  } = useStore()
  const editRef = useRef(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [selected, setSelected] = useState({})
  const [newStatus, setNewStatus] = useState(ORDER_APPROVED)
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [showIdError, setShowIdError] = useState(false)
  const [preview, setPreview] = useState(null)
  const [addOns, setAddOns] = useState(createAddOnState)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [range, setRange] = useState({ from: '', to: '' })
  const [copied, setCopied] = useState(false)
  const [detail, setDetail] = useState(null)
  const [invoiceFor, setInvoiceFor] = useState(null)

  usePageTitle('Pesanan')

  const isEditing = Boolean(editingId)
  const pendingCount = orders.filter((order) => order.status === ORDER_PENDING).length
  const finance = financeSummary(orders)

  const columns = [
    {
      key: 'id',
      label: 'Pesanan',
      rowHeader: true,
      render: (order) => (
        <div className="cell-order">
          <span>{order.id}</span>
          {order.proof && (
            <button
              type="button"
              className="proof-btn"
              onClick={() => setPreview(order)}
              aria-label={`Lihat bukti transfer ${order.id}`}
            >
              <img className="proof-thumb" src={order.proof} alt="" />
            </button>
          )}
        </div>
      ),
    },
    { key: 'customer', label: 'Pemesan', render: (order) => order.customer?.name || 'â€”' },
    { key: 'date', label: 'Tanggal', render: (order) => order.date || 'â€”' },
    {
      key: 'items',
      label: 'Item',
      render: (order) => <span className="cell-items">{order.items?.join(', ') || 'â€”'}</span>,
    },
    { key: 'total', label: 'Total', render: (order) => formatPrice(order.total) },
    { key: 'dp', label: 'DP 30%', render: (order) => formatPrice(orderFinance(order).dp) },
    { key: 'status', label: 'Status', render: (order) => <StatusBadge status={order.status} /> },
    {
      key: 'action',
      label: 'Aksi',
      render: (order) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(order)} />
          {order.status === ORDER_PENDING && (
            <>
              <IconAction
                icon="check"
                label="Setujui pembayaran"
                variant="primary"
                onClick={() => handleApprove(order)}
              />
              <IconAction
                icon="close"
                label="Tolak pesanan"
                variant="danger"
                onClick={() => handleReject(order)}
              />
            </>
          )}
          <IconAction icon="download" label="Buka invoice" to={orderInvoicePath(order.id)} />
          <IconAction icon="wallet" label="Form invoice" onClick={() => setInvoiceFor(order)} />
          <IconAction icon="edit" label="Ubah pesanan" onClick={() => openEdit(order)} />
          <IconAction
            icon="trash"
            label="Hapus pesanan"
            variant="danger"
            onClick={() => handleDelete(order)}
          />
        </TableActions>
      ),
    },
  ]

  const visibleOrders = orders.filter((order) => {
    const text = `${order.id} ${order.customer?.name ?? ''} ${(order.items ?? []).join(' ')}`.toLowerCase()
    return (
      (statusFilter === 'Semua' || order.status === statusFilter) &&
      inDateRange(order.date, range) &&
      text.includes(query.toLowerCase())
    )
  })

  const noteOptions = templatesOfType(templates, 'invoice')
  const waOptions = templatesOfType(templates, 'whatsapp')
  const conflictOrders = draft?.date
    ? orders.filter(
        (order) =>
          order.id !== editingId &&
          order.date === draft.date &&
          order.status !== 'Ditolak' &&
          order.status !== 'Dibatalkan',
      )
    : []
  const waTemplate = draft
    ? templates.find((item) => item.id === draft.waTemplateId) ?? defaultTemplate(templates, 'whatsapp')
    : null
  const waText = draft ? renderTemplate(waTemplate?.body, buildTemplateContext(draft, settings)) : ''
  const detailWaTemplate = detail
    ? templates.find((item) => item.id === detail.waTemplateId) ?? defaultTemplate(templates, 'whatsapp')
    : null
  const detailWaText = detail
    ? renderTemplate(detailWaTemplate?.body, buildTemplateContext(detail, settings))
    : ''

  // Keranjang admin dibentuk dari katalog yang sama dengan halaman Paket.
  const lines = products
    .filter((product) => selected[product.id])
    .map((product) => {
      const qty = Math.max(1, Number(selected[product.id].qty) || 1)
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        currency: product.currency,
        image: product.image,
        color: product.colors?.[0]?.name ?? '',
        capacity: product.capacities?.[0] ?? '',
        qty,
        lineTotal: product.price * qty,
      }
    })
  const totals = calculateTotals(lines, addOns)

  function toggleProduct(product) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[product.id]) delete next[product.id]
      else next[product.id] = { qty: 1 }
      return next
    })
  }

  function setQty(product, qty) {
    setSelected((prev) => ({
      ...prev,
      [product.id]: { qty: Math.max(1, Math.min(99, Number(qty) || 1)) },
    }))
  }

  function openNew() {
    setSelected({})
    setAddOns(createAddOnState())
    setNewStatus(ORDER_APPROVED)
    setCheckoutOpen(true)
  }

  function openManual() {
    setEditingId(null)
    const next = toOrderDraft(null)
    next.id = createUniqueOrderId(orders)
    setDraft(next)
    setShowIdError(false)
    setCopied(false)
  }

  function openEdit(order) {
    setEditingId(order.id)
    setDraft(toOrderDraft(order))
    setShowIdError(false)
    setCopied(false)
  }

  function closeEdit() {
    setEditingId(null)
    setDraft(null)
  }

  function update(patch) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function updateCustomer(patch) {
    const next = { ...(draft.customer ?? {}), ...patch }
    if (patch.name !== undefined || patch.phone !== undefined) delete next.clientId
    update({ customer: next })
  }

  function applyClient(clientId) {
    const client = clients.find((item) => item.id === clientId)
    update({
      customer: client
        ? {
            ...(draft.customer ?? {}),
            clientId: client.id,
            name: client.name,
            phone: client.phone,
            email: client.email ?? '',
            address: client.address ?? '',
          }
        : {
            name: draft.customer?.name ?? '',
            phone: draft.customer?.phone ?? '',
            email: draft.customer?.email ?? '',
            address: draft.customer?.address ?? '',
            city: draft.customer?.city ?? '',
          },
    })
  }

  function applyNoteTemplate(templateId) {
    const template = templates.find((item) => item.id === templateId)
    update({
      noteTemplateId: templateId,
      note: template ? renderTemplate(template.body, buildTemplateContext(draft, settings)) : '',
    })
  }

  async function copyMessage(text) {
    try {
      setCopied(await copyText(text))
    } catch {
      setCopied(false)
    }
  }

  function handleCreateSubmit({ customer, proof, addOns: chosenAddOns = [] }) {
    if (lines.length === 0) return
    const orderTotals = calculateTotals(lines, chosenAddOns)
    saveOrder({
      id: createUniqueOrderId(orders),
      date: FALLBACK_ORDER_DATE,
      status: newStatus,
      total: orderTotals.total,
      items: [...lines.map(describeOrderLine), ...chosenAddOns.map(describeOrderAddOn)],
      addOns: chosenAddOns,
      totals: orderTotals,
      note: '',
      proof,
      customer,
    })
    setSelected({})
    setAddOns(createAddOnState())
    setCheckoutOpen(false)
  }

  function handleSave(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus()
      return
    }

    const id = draft.id.trim()
    if (!isEditing && orders.some((order) => order.id === id)) {
      setShowIdError(true)
      editRef.current?.querySelector('#o-id')?.focus()
      return
    }

    // Saat mengubah, ID tidak boleh diganti agar pesanan lama tidak dobel.
    const nextOrder = {
      ...draft,
      id: editingId ?? id,
      date: draft.date || FALLBACK_ORDER_DATE,
      status: draft.status,
      total: Number(draft.total) || 0,
      items: draft.itemsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      note: draft.note ?? '',
      noteTemplateId: draft.noteTemplateId ?? '',
      waTemplateId: draft.waTemplateId ?? '',
      addOns: draft.addOns ?? [],
      proof: draft.proof ?? null,
      customer: draft.customer ?? null,
    }
    delete nextOrder.itemsText
    if (!nextOrder.totals) delete nextOrder.totals
    saveOrder(nextOrder)
    closeEdit()
  }

  function handleDelete(order) {
    if (window.confirm(`Hapus pesanan â€œ${order.id}â€? Tindakan ini tidak bisa dibatalkan.`)) {
      deleteOrder(order.id)
    }
  }

  function handleApprove(order) {
    setOrderStatus(order.id, ORDER_APPROVED, profile.name)
  }

  function handleReject(order) {
    const reason = window.prompt(`Alasan menolak pembayaran ${order.id} (opsional):`)
    if (reason === null) return
    setOrderStatus(order.id, 'Ditolak', profile.name, reason.trim())
  }

  async function handleInvoiceSubmit(patch) {
    if (!invoiceFor) return
    await saveOrder({ ...invoiceFor, ...patch })
    setInvoiceFor(null)
  }

  function handleExportCsv() {
    downloadCsv(
      'pesanan-waktufoto.csv',
      ['ID Pesanan', 'Tanggal', 'Pemesan', 'WhatsApp', 'Item', 'Total', 'DP 30%', 'Pelunasan', 'Status'],
      visibleOrders.map((order) => {
        const money = orderFinance(order)
        return [
          order.id,
          order.date ?? '',
          order.customer?.name ?? '',
          order.customer?.phone ?? '',
          (order.items ?? []).join('; '),
          money.total,
          money.dp,
          money.remaining,
          order.status,
        ]
      }),
    )
  }

  return (
    <div className="page">
      <PageHead
        title="Pesanan"
        subtitle="Buat pesanan dari katalog paket, periksa bukti transfer, lalu setujui pesanan pelanggan. Checkout pelanggan tetap berada di halaman Paket."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleExportCsv}>
              Ekspor CSV
            </button>
            <button type="button" className="btn btn--ghost" onClick={openManual}>
              Tambah pesanan manual
            </button>
            <button type="button" className="btn" onClick={openNew}>
              Buat pesanan dari paket
            </button>
          </div>
        }
      />

      {settings.notifications && pendingCount > 0 && (
        <p className="notice notice--pending" role="status">
          {pendingCount} pesanan menunggu konfirmasi pembayaran.
        </p>
      )}

      <MiniStats
        label="Ringkasan pesanan"
        items={[
          { label: 'Semua pesanan', value: orders.length },
          { label: 'Menunggu', value: pendingCount },
          { label: 'Disetujui', value: orders.filter((order) => order.status === ORDER_APPROVED).length },
          { label: 'Selesai', value: orders.filter((order) => order.status === 'Selesai').length },
          { label: 'DP diterima', value: formatPrice(finance.dp) },
          { label: 'Pelunasan H-3', value: formatPrice(finance.remaining) },
        ]}
      />

      <FilterToolbar label="Filter pesanan">
        <FilterBar variant="single" label="Cari pesanan">
          <SearchField
            id="o-search"
            label="Cari pesanan"
            value={query}
            onChange={setQuery}
            placeholder="ID, nama pemesan, atau paket"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="o" from={range.from} to={range.to} onChange={setRange} />

        <div className="quick-filters" role="group" aria-label="Filter status pesanan">
          {['Semua', ...ORDER_STATUSES].map((status) => {
            const count =
              status === 'Semua'
                ? orders.length
                : orders.filter((order) => order.status === status).length
            return (
              <button
                key={status}
                type="button"
                className={`chip${statusFilter === status ? ' chip--active' : ''}`}
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              >
                {status} <span className="chip__count">{count}</span>
              </button>
            )
          })}
        </div>
      </FilterToolbar>

      {orders.length === 0 ? (
        <EmptyState
          title="Belum ada pesanan."
          description="Pesanan dari halaman Paket akan muncul di sini."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Buat pesanan dari paket
            </button>
          }
        />
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          title="Tidak ada pesanan yang cocok."
          description="Ubah kata kunci atau filter status untuk melihat pesanan lain."
        />
      ) : (
        <DataTable
          label="daftar pesanan"
          columns={columns}
          rows={visibleOrders}
          total={orders.length}
          emptyTitle="Belum ada pesanan."
          emptyDescription="Pesanan dari halaman Paket akan muncul di sini."
        />
      )}

      <OrderCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        products={products}
        selected={selected}
        onToggleProduct={toggleProduct}
        onSetQty={setQty}
        lines={lines}
        totals={totals}
        newStatus={newStatus}
        onChangeStatus={setNewStatus}
        onAddOnsChange={setAddOns}
        onSubmit={handleCreateSubmit}
      />

      <OrderEditModal
        modalRef={editRef}
        draft={draft}
        isEditing={isEditing}
        showIdError={showIdError}
        onClearIdError={() => setShowIdError(false)}
        clients={clients}
        noteOptions={noteOptions}
        waOptions={waOptions}
        waText={waText}
        copied={copied}
        conflictOrders={conflictOrders}
        onClose={closeEdit}
        onSave={handleSave}
        onUpdate={update}
        onUpdateCustomer={updateCustomer}
        onApplyClient={applyClient}
        onApplyNoteTemplate={applyNoteTemplate}
        onCopyWa={() => copyMessage(waText)}
      />

      <OrderProofModal
        preview={preview}
        onClose={() => setPreview(null)}
        onApprove={handleApprove}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.id ?? ''}
        eyebrow="Detail pesanan"
        onClose={() => setDetail(null)}
        sections={buildOrderDetailSections(detail, detailWaText)}
        actions={
          detail
            ? [
                { label: 'Salin pesan WhatsApp', onClick: () => copyMessage(detailWaText) },
                {
                  label: 'Kirim via WhatsApp',
                  onClick: () => window.open(waLink(detailWaText), '_blank', 'noreferrer'),
                },
              ]
            : []
        }
      />

      <InvoiceFormModal
        open={Boolean(invoiceFor)}
        order={invoiceFor}
        products={products}
        clients={clients}
        profile={profile}
        bank={settings.bank ?? {}}
        noteBody={invoiceFor?.note ?? ''}
        brandName={BUSINESS_NAME}
        onClose={() => setInvoiceFor(null)}
        onSubmit={handleInvoiceSubmit}
      />
    </div>
  )
}
