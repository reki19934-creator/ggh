// Helper murni untuk form invoice (port dari modul invoice ven3456,
// disesuaikan dengan model data pesanan proyek ini).

export const PROJECT_TYPES = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Akad Saja',
  'Resepsi Saja',
  'Ulang Tahun',
  'Wisuda',
  'Event & Party',
  'Corporate',
  'Lainnya',
]

export const DP_RATE = 0.3

let seq = 0
function nextId() {
  seq += 1
  return `li-${Date.now().toString(36)}-${seq}`
}

export function createLineItem(partial = {}) {
  const quantity = Math.max(1, Number(partial.quantity) || 1)
  const unitPrice = Number(partial.unitPrice) || 0
  return {
    id: partial.id || nextId(),
    description: partial.description ?? '',
    quantity,
    unitPrice,
    totalPrice: Number(partial.totalPrice) || quantity * unitPrice,
    packageDetails: Array.isArray(partial.packageDetails) ? partial.packageDetails : [],
    sourceType: partial.sourceType || 'custom',
  }
}

export function recalcLineItem(item) {
  return { ...item, totalPrice: (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0) }
}

export function computeInvoiceTotals(items = [], { discountAmount = 0, transportCost = 0 } = {}) {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0)
  const transport = Math.max(0, Number(transportCost) || 0)
  const discount = Math.min(Math.max(0, Number(discountAmount) || 0), subtotal + transport)
  const grandTotal = Math.max(0, subtotal + transport - discount)
  const dp = Math.round(grandTotal * DP_RATE)
  return { subtotal, transport, discount, grandTotal, dp, remaining: grandTotal - dp }
}

// Membentuk line item dari pesanan: pakai `lineItems` bila sudah ada,
// kalau tidak diturunkan dari `items` + `addOns` hasil checkout.
export function lineItemsFromOrder(order, products = []) {
  if (Array.isArray(order?.lineItems) && order.lineItems.length) {
    return order.lineItems.map((item) => createLineItem(item))
  }

  const items = []
  for (const text of order?.items ?? []) {
    const product = products.find((p) => text === p.name || text.startsWith(`${p.name} ·`))
    items.push(
      createLineItem({
        description: text,
        quantity: 1,
        unitPrice: product?.price ?? 0,
        packageDetails: product?.features ?? [],
        sourceType: 'package',
      }),
    )
  }
  // Checkout menyimpan add-on di `items` sekaligus di `addOns`; lewati yang dobel.
  const itemTexts = (order?.items ?? []).map((text) => String(text))
  for (const addOn of order?.addOns ?? []) {
    const qty = Number(addOn.qty) || 0
    if (qty <= 0) continue
    if (itemTexts.some((text) => text.startsWith(`${addOn.label} ×`))) continue
    items.push(
      createLineItem({
        description: addOn.label,
        quantity: qty,
        unitPrice: Number(addOn.price) || 0,
        sourceType: 'addon',
      }),
    )
  }

  // Selaraskan baris pertama dengan total pesanan bila angkanya berbeda.
  const total = Number(order?.total) || 0
  const sum = items.reduce((acc, item) => acc + item.totalPrice, 0)
  if (items.length && total > 0 && Math.abs(sum - total) > 0.5) {
    const others = sum - items[0].totalPrice
    items[0] = recalcLineItem({ ...items[0], unitPrice: Math.max(0, total - others) })
  }
  return items
}

const today = () => new Date().toISOString().slice(0, 10)

// State awal form invoice untuk satu pesanan.
export function createInvoiceDraft(order, products = []) {
  const inv = order?.invoice ?? {}
  return {
    clientId: order?.customer?.clientId ?? '',
    isNewClient: !order?.customer?.clientId,
    customer: {
      clientId: order?.customer?.clientId ?? '',
      name: order?.customer?.name ?? '',
      phone: order?.customer?.phone ?? '',
      email: order?.customer?.email ?? '',
      address: order?.customer?.address ?? '',
      city: order?.customer?.city ?? '',
    },
    title: inv.title ?? '',
    projectType: inv.projectType ?? PROJECT_TYPES[0],
    invoiceDate: inv.invoiceDate ?? order?.date ?? today(),
    eventDate: inv.eventDate ?? order?.date ?? '',
    location: inv.location ?? '',
    address: inv.address ?? '',
    note: order?.note ?? '',
    transportCost: Number(order?.transportCost) || 0,
    discountAmount: Number(order?.discountAmount) || 0,
    items: lineItemsFromOrder(order, products),
  }
}

// Mengubah draft form menjadi patch pesanan siap simpan (menjaga field lama).
export function orderPatchFromDraft(draft) {
  const items = draft.items.map((item) => recalcLineItem(item))
  const money = computeInvoiceTotals(items, {
    discountAmount: draft.discountAmount,
    transportCost: draft.transportCost,
  })

  return {
    customer: { ...draft.customer },
    date: draft.eventDate || draft.invoiceDate || today(),
    note: draft.note ?? '',
    lineItems: items,
    items: items.map((item) => item.description).filter(Boolean),
    discountAmount: money.discount,
    transportCost: money.transport,
    invoice: {
      title: draft.title ?? '',
      projectType: draft.projectType ?? '',
      invoiceDate: draft.invoiceDate ?? '',
      eventDate: draft.eventDate ?? '',
      location: draft.location ?? '',
      address: draft.address ?? '',
    },
    total: money.grandTotal,
    totals: {
      subtotal: money.subtotal,
      packageSubtotal: money.subtotal,
      addOnSubtotal: 0,
      shipping: money.transport,
      discount: money.discount,
      dp: money.dp,
      remaining: money.remaining,
      total: money.grandTotal,
    },
  }
}
