import { Link } from 'react-router-dom'
import { formatPrice } from '../../data/products.js'
import { orderFinance } from '../../data/dashboard.js'
import { orderInvoicePath } from '../../routes/paths.js'

export const EMPTY_CLIENT = { name: '', phone: '', email: '', address: '', notes: '' }

export function newClientId() {
  return `klien-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
}

export function phoneKey(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (!digits) return ''
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

export function buildClientDetailSections(detail, detailOrders, activeDetailOrders, detailFinance) {
  return [
    {
      title: 'Kontak',
      items: detail && [
        { label: 'WhatsApp', value: detail.phone || '—' },
        { label: 'Email', value: detail.email || '—' },
        { label: 'Alamat', value: detail.address || '—' },
        { label: 'Catatan', value: detail.notes || '—' },
      ],
    },
    {
      title: `Pesanan terkait (${detailOrders.length})`,
      items: detailOrders.map((order) => ({
        label: order.id,
        value: `${order.customer?.name ?? '—'} · ${formatPrice(orderFinance(order).total)}`,
      })),
      empty: 'Belum ada pesanan untuk klien ini.',
    },
    {
      title: 'Ringkasan pembayaran',
      items: [
        { label: 'Total tagihan', value: formatPrice(detailFinance.total) },
        { label: 'DP diterima (30%)', value: formatPrice(detailFinance.dp) },
        { label: 'Sisa pembayaran', value: formatPrice(detailFinance.remaining) },
      ],
      empty: 'Tidak ada pembayaran yang dihitung untuk klien ini.',
    },
    {
      title: 'Tagihan & invoice per pesanan',
      items: activeDetailOrders.map((order) => {
        const money = orderFinance(order)
        return {
          label: `${order.id} · ${formatPrice(money.total)}`,
          value: (
            <>
              DP {formatPrice(money.dp)} · Sisa {formatPrice(money.remaining)} ·{' '}
              <Link to={orderInvoicePath(order.id)}>Invoice</Link>
              {' · '}
              {order.status ?? '—'}
            </>
          ),
        }
      }),
      empty: 'Belum ada invoice untuk klien ini.',
    },
  ]
}
