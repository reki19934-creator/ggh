import StatusBadge from '../StatusBadge.jsx'
import { formatPrice } from '../../data/products.js'
import { orderFinance } from '../../data/dashboard.js'

export const ORDER_STATUSES = ['Menunggu', 'Disetujui', 'Selesai', 'Ditolak', 'Dibatalkan']
export const ORDER_PENDING = 'Menunggu'
export const ORDER_APPROVED = 'Disetujui'
export const FALLBACK_ORDER_DATE = new Date().toISOString().slice(0, 10)

export function newOrderId() {
  return 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
}

export function createUniqueOrderId(orders) {
  let id = newOrderId()
  while (orders.some((order) => order.id === id)) id = newOrderId()
  return id
}

export function toOrderDraft(order) {
  return order
    ? { ...order, itemsText: (order.items ?? []).join('\n') }
    : {
        id: newOrderId(),
        date: FALLBACK_ORDER_DATE,
        status: ORDER_PENDING,
        total: 0,
        itemsText: '',
        note: '',
        proof: null,
        customer: { name: '', phone: '', email: '', address: '', city: '' },
      }
}

export function describeOrderLine(line) {
  return `${line.name}${line.color ? ` · ${line.color}` : ''}${line.capacity ? ` · ${line.capacity}` : ''}`
}

export function describeOrderAddOn(addOn) {
  return `${addOn.label} × ${addOn.qty} (${formatPrice(addOn.lineTotal ?? addOn.price * addOn.qty)})`
}

export function buildOrderDetailSections(detail, detailWaText) {
  return [
    {
      title: 'Data pesanan',
      items: detail && [
        { label: 'Status', value: <StatusBadge status={detail.status} /> },
        { label: 'Tanggal', value: detail.date || '—' },
        { label: 'Pelanggan', value: detail.customer?.name || '—' },
        { label: 'WhatsApp', value: detail.customer?.phone || '—' },
        { label: 'Email', value: detail.customer?.email || '—' },
        { label: 'Alamat acara', value: detail.customer?.address || '—' },
        { label: 'Catatan', value: detail.note || '—' },
      ],
    },
    {
      title: 'Item & pembayaran',
      items: detail && [
        { label: 'Item', value: (detail.items ?? []).join(', ') || '—' },
        { label: 'Total', value: formatPrice(detail.total) },
        { label: 'DP 30%', value: formatPrice(orderFinance(detail).dp) },
        { label: 'Pelunasan H-3', value: formatPrice(orderFinance(detail).remaining) },
        { label: 'Bukti transfer', value: detail.proof ? 'Tersedia' : 'Belum ada' },
      ],
    },
    {
      title: 'Riwayat status',
      items: (detail?.statusLog ?? []).map((entry) => ({
        label: new Date(entry.at).toLocaleString('id-ID'),
        value: `${entry.status}${entry.by ? ` · ${entry.by}` : ''}${entry.reason ? ` · ${entry.reason}` : ''}`,
      })),
      empty: 'Belum ada perubahan status.',
    },
    {
      title: 'Detail chat WhatsApp',
      items: detailWaText
        ? [{ label: 'Pratinjau pesan', value: <pre className="detail-chat">{detailWaText}</pre> }]
        : [],
      empty: 'Template WhatsApp belum tersedia.',
    },
  ]
}
