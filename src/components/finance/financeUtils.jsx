import StatusBadge from '../StatusBadge.jsx'
import { formatPrice } from '../../data/products.js'
import { orderFinance } from '../../data/dashboard.js'

export const EXPENSE_CATEGORIES = [
  'Operasional',
  'Gaji',
  'Perlengkapan',
  'Transportasi',
  'Marketing',
  'Lainnya',
]

export const EMPTY_EXPENSE = {
  label: '',
  category: 'Operasional',
  amount: 0,
  date: new Date().toISOString().slice(0, 10),
  note: '',
}

export function money(value) {
  return formatPrice(Number(value) || 0)
}

export function buildFinanceDetailSections(detail) {
  if (detail?.type === 'income') {
    return [
      {
        title: 'Pesanan',
        items: detail.data && [
          { label: 'Pelanggan', value: detail.data.customer?.name || '—' },
          { label: 'WhatsApp', value: detail.data.customer?.phone || '—' },
          { label: 'Tanggal acara', value: detail.data.date || '—' },
          { label: 'Lokasi', value: detail.data.location || '—' },
          { label: 'Status', value: <StatusBadge status={detail.data.status} /> },
        ],
      },
      {
        title: 'Keuangan',
        items: detail.data && [
          { label: 'Nilai pesanan', value: money(orderFinance(detail.data).total) },
          { label: 'DP 30%', value: money(orderFinance(detail.data).dp) },
          { label: 'Pelunasan H-3', value: money(orderFinance(detail.data).remaining) },
          { label: 'Catatan', value: detail.data.note || '—' },
        ],
      },
    ]
  }
  return [
    {
      title: 'Transaksi',
      items: detail?.data && [
        { label: 'Kategori', value: detail.data.category || 'Lainnya' },
        { label: 'Tanggal', value: detail.data.date || '—' },
        { label: 'Jumlah', value: money(detail.data.amount) },
        { label: 'Catatan', value: detail.data.note || '—' },
      ],
    },
  ]
}
