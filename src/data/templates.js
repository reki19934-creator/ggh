import { ADMIN_WA_DISPLAY, BUSINESS_NAME } from './brand.js'
import { formatPrice } from './products.js'

// Dua jenis template: catatan yang tampil di invoice dan pesan WhatsApp.
// Placeholder memakai penulisan {{nama}}, {{id}}, dan seterusnya.
// Naikkan angka ini bila teks bawaan berubah agar data lama diperbarui.
export const TEMPLATE_VERSION = 2
export const TEMPLATE_TYPES = [
  { value: 'invoice', label: 'Catatan invoice' },
  { value: 'whatsapp', label: 'Pesan WhatsApp' },
]

export const DEFAULT_TEMPLATES = [
  {
    id: 'catatan-invoice-standar',
    type: 'invoice',
    title: 'Catatan invoice standar',
    body: 'Terima kasih telah memesan {{paket}} bersama {{atas_nama}}. DP 30% ({{dp}}) sudah kami terima. Pelunasan {{pelunasan}} dilakukan H-3 sebelum acara. Mohon konfirmasi jika ada perubahan lokasi atau jadwal.',
    isDefault: true,
  },
  {
    id: 'wa-konfirmasi-pesanan',
    type: 'whatsapp',
    title: 'Konfirmasi pesanan',
    body: 'Halo {{nama}}, pesanan {{id}} untuk {{paket}} sudah kami terima. Total {{total}}, dengan DP {{dp}} dan pelunasan {{pelunasan}} (H-3). Lokasi acara: {{lokasi}}. Terima kasih, {{atas_nama}} — {{wa}}.',
    isDefault: true,
  },
  {
    id: 'wa-pengingat-pelunasan',
    type: 'whatsapp',
    title: 'Pengingat pelunasan H-3',
    body: 'Halo {{nama}}, mengingatkan pelunasan {{pelunasan}} untuk pesanan {{id}} ({{paket}}) maksimal H-3. Rekening {{bank}} {{rekening}} a.n. {{atas_nama}}. Terima kasih.',
    isDefault: false,
  },
]

export function currentTemplates(saved) {
  const stored = saved?.templates
  if (!Array.isArray(stored)) return DEFAULT_TEMPLATES
  if (saved?.templateVersion === TEMPLATE_VERSION) return stored

  // Teks bawaan diperbarui; template buatan admin tetap dipertahankan.
  const defaultIds = new Set(DEFAULT_TEMPLATES.map((template) => template.id))
  const custom = stored.filter((template) => !defaultIds.has(template.id))
  return [...DEFAULT_TEMPLATES, ...custom]
}

export function templatesOfType(templates, type) {
  return (templates ?? []).filter((template) => template.type === type)
}

// Template default dipakai bila pesanan tidak memilih template tertentu.
export function defaultTemplate(templates, type) {
  const list = templatesOfType(templates, type)
  return list.find((template) => template.isDefault) ?? list[0] ?? null
}

export function renderTemplate(body, context) {
  return String(body ?? '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => context[key] ?? '')
}

export function buildTemplateContext(order, settings = {}) {
  const total = Number(order?.total) || 0
  const dp = Math.round(total * 0.3 * 100) / 100
  const remaining = Math.round((total - dp) * 100) / 100
  const bank = settings.bank ?? {}
  // Saat form masih terbuka, item ada di itemsText; setelah disimpan ada di items.
  const items =
    order?.itemsText != null
      ? String(order.itemsText)
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean)
      : Array.isArray(order?.items)
        ? order.items
        : []

  return {
    id: order?.id ?? '',
    nama: order?.customer?.name || 'Pelanggan',
    paket: items.join(', ') || BUSINESS_NAME,
    tanggal: order?.date ?? '',
    lokasi: [order?.customer?.address, order?.customer?.city].filter(Boolean).join(', '),
    total: formatPrice(total),
    dp: formatPrice(dp),
    pelunasan: formatPrice(remaining),
    catatan: order?.note ?? '',
    bank: bank.bankName ?? '',
    rekening: bank.accountNumber ?? '',
    atas_nama: bank.accountHolder ?? BUSINESS_NAME,
    wa: ADMIN_WA_DISPLAY,
  }
}
