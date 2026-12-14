// Renderer PDF invoice berbasis teks/garis (jsPDF), bukan screenshot raster.
// Teks tetap tajam saat di-zoom dan ukuran berkas jauh lebih kecil.
// Tidak menyentuh tampilan aplikasi; hanya membangun dokumen A4.

import { jsPDF } from 'jspdf'
import { formatPrice } from '../data/products.js'

const PAGE_W = 210
const PAGE_H = 297
const MARGIN_X = 12
const MARGIN_TOP = 14
const MARGIN_BOTTOM = 14
const CONTENT_LEFT = MARGIN_X
const CONTENT_RIGHT = PAGE_W - MARGIN_X
const CONTENT_W = CONTENT_RIGHT - CONTENT_LEFT
const CONTENT_BOTTOM = PAGE_H - MARGIN_BOTTOM

// 1 pt = 0.352778 mm. lineHeight mengembalikan tinggi baris dalam mm.
const PT = 0.352778
const lh = (size, factor = 1.3) => size * PT * factor

const COLORS = {
  text: [22, 22, 26],
  soft: [92, 92, 99],
  muted: [134, 134, 139],
  label: [110, 110, 115],
  border: [210, 210, 215],
  borderSoft: [226, 226, 230],
  panel: [245, 245, 247],
  head: [241, 241, 244],
  accent: [0, 113, 227],
  white: [255, 255, 255],
  green: [0, 128, 64],
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    if (!src.startsWith('data:')) img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// Memuat gambar lalu sesuaikan ke kotak maksimum sambil menjaga rasio.
function fitBox(asset, maxW, maxH) {
  const ratio = asset.width / asset.height
  let w = maxW
  let h = w / ratio
  if (h > maxH) {
    h = maxH
    w = h * ratio
  }
  return { w, h }
}

export async function buildInvoicePdf(model) {
  const {
    order,
    profile = {},
    brand = {},
    bank = {},
    noteBody = '',
    packageItems = [],
    addOns = [],
    subtotal = 0,
    dp = 0,
    remaining = 0,
  } = model

  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })

  const [logo, signature, proof] = await Promise.all([
    loadImage(profile.logo),
    loadImage(profile.signature),
    loadImage(order?.settlement?.proof),
  ])

  const fill = (c) => doc.setFillColor(c[0], c[1], c[2])
  const stroke = (c) => doc.setDrawColor(c[0], c[1], c[2])
  const ink = (c) => doc.setTextColor(c[0], c[1], c[2])
  const font = (size, style = 'normal') => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
  }
  const wrap = (text, maxW) =>
    String(text ?? '')
      .split('\n')
      .flatMap((line) => doc.splitTextToSize(line || ' ', maxW))

  const money = (value) => formatPrice(Number(value) || 0)

  let y = MARGIN_TOP

  // Ruang yang tersisa; bila kurang, pindah halaman lalu gambar ulang header tipis.
  const ensureSpace = (needed) => {
    if (y + needed <= CONTENT_BOTTOM) return
    doc.addPage()
    y = MARGIN_TOP
    font(7, 'bold')
    ink(COLORS.muted)
    doc.text(`${brand.name || 'INVOICE'} · ${order?.id || ''}`, CONTENT_LEFT, y)
    doc.text('LANJUTAN', CONTENT_RIGHT, y, { align: 'right' })
    y += lh(7, 1.3) + 1.5
    stroke(COLORS.borderSoft)
    doc.setLineWidth(0.2)
    doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y)
    y += 5
  }

  const writeLines = (lines, x, yTop, size, style = 'normal', color = COLORS.text, align = 'left', factor = 1.3) => {
    font(size, style)
    ink(color)
    let cursor = yTop
    lines.forEach((line) => {
      doc.text(String(line ?? ''), x, cursor + size * PT, { align })
      cursor += lh(size, factor)
    })
    return cursor
  }

  // ── HEADER ──────────────────────────────────────────────────────────────
  const headerTop = y
  let leftY = headerTop
  if (logo) {
    const { w, h } = fitBox(logo, 40, 14)
    doc.addImage(logo.dataUrl, 'PNG', CONTENT_LEFT, leftY, w, h, undefined, 'FAST')
    leftY += h + 2.5
  } else {
    const box = 8
    fill(COLORS.accent)
    doc.roundedRect(CONTENT_LEFT, leftY, box, box, 1.2, 1.2, 'F')
    font(12, 'bold')
    ink(COLORS.white)
    doc.text(String(brand.name || 'W').charAt(0).toUpperCase(), CONTENT_LEFT + box / 2, leftY + box / 2 + (12 * PT) / 2, {
      align: 'center',
    })
    leftY += box + 2.5
  }

  font(11, 'bold')
  ink(COLORS.text)
  doc.text(String(brand.name || ''), CONTENT_LEFT, leftY + 11 * PT)
  leftY += lh(11, 1.3)
  const companyMeta = [brand.tagline, brand.contact].filter(Boolean)
  leftY = writeLines(companyMeta, CONTENT_LEFT, leftY, 7.5, 'normal', COLORS.muted, 'left', 1.35)

  let rightY = headerTop
  font(22, 'bold')
  ink(COLORS.accent)
  doc.text('INVOICE', CONTENT_RIGHT, rightY + 22 * PT, { align: 'right' })
  rightY += lh(22, 1.05) + 1.5

  const badgeText = String(order?.id || '')
  if (badgeText) {
    font(7.5, 'bold')
    const padX = 3
    const badgeW = doc.getTextWidth(badgeText) + padX * 2
    const badgeH = 5.4
    fill(COLORS.head)
    doc.roundedRect(CONTENT_RIGHT - badgeW, rightY, badgeW, badgeH, 0.8, 0.8, 'F')
    ink(COLORS.soft)
    doc.text(badgeText, CONTENT_RIGHT - padX, rightY + badgeH / 2, { align: 'right', baseline: 'middle' })
    rightY += badgeH + 1.6
  }

  y = Math.max(leftY, rightY) + 2
  stroke(COLORS.accent)
  doc.setLineWidth(0.8)
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y)
  y += 6

  // ── GRID BILLING: pelanggan (kiri) & meta (kanan) ───────────────────────
  const colGap = 8
  const colW = (CONTENT_W - colGap) / 2
  const customerX = CONTENT_LEFT
  const metaX = CONTENT_LEFT + colW + colGap

  let billingY = y
  font(7, 'bold')
  ink(COLORS.muted)
  doc.text('DITAGIHKAN KEPADA', customerX, billingY + 7 * PT)
  doc.text('DETAIL PESANAN', metaX, billingY + 7 * PT)
  billingY += lh(7, 1.2) + 1.6

  let leftMetaY = billingY
  font(10, 'bold')
  ink(COLORS.text)
  doc.text(String(order?.customer?.name || 'Pelanggan'), customerX, leftMetaY + 10 * PT)
  leftMetaY += lh(10, 1.25) + 0.8

  const customer = order?.customer ?? {}
  const customerLines = [
    customer.address,
    customer.city,
    customer.phone ? `WA ${customer.phone}` : '',
    customer.email,
  ].filter(Boolean)
  leftMetaY = writeLines(customerLines, customerX, leftMetaY, 7.5, 'normal', COLORS.soft, 'left', 1.35)

  let rightMetaY = billingY
  const kvRow = (label, value) => {
    font(7.5, 'normal')
    const labelStr = String(label)
    ink(COLORS.label)
    doc.text(labelStr, metaX, rightMetaY + 7.5 * PT)
    const labelW = doc.getTextWidth(labelStr)
    ink(COLORS.text)
    font(7.5, 'bold')
    const lines = wrap(value || '—', Math.max(10, colW - labelW))
    let cursor = rightMetaY
    lines.forEach((line) => {
      doc.text(line, metaX + labelW, cursor + 7.5 * PT)
      cursor += lh(7.5, 1.3)
    })
    rightMetaY = cursor
  }

  kvRow('Tanggal pesanan: ', order?.date || '—')
  kvRow('Status: ', order?.status || '—')
  kvRow('Dibuat oleh: ', brand.name || '—')
  kvRow('Kontak: ', brand.contact || '—')

  y = Math.max(leftMetaY, rightMetaY) + 2.5
  stroke(COLORS.borderSoft)
  doc.setLineWidth(0.2)
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y)
  y += 5.5

  // ── TABEL ITEM ──────────────────────────────────────────────────────────
  const noW = 12
  const qtyW = 18
  const priceW = 34
  const descW = CONTENT_W - noW - qtyW - priceW
  const cNoX = CONTENT_LEFT
  const cDescX = cNoX + noW
  const cQtyX = cDescX + descW
  const cPriceX = cQtyX + qtyW
  const padX = 2
  const padY = 2

  const rows = []
  packageItems.forEach((item, index) => {
    rows.push({
      no: String(index + 1).padStart(2, '0'),
      desc: item,
      qty: '1',
      price: index === 0 ? money(subtotal - addOns.reduce((s, a) => s + (a.lineTotal ?? a.price * a.qty), 0)) : '—',
    })
  })
  addOns.forEach((addOn, index) => {
    rows.push({
      no: String(packageItems.length + index + 1).padStart(2, '0'),
      desc: addOn.label,
      qty: String(addOn.qty),
      price: money(addOn.lineTotal ?? addOn.price * addOn.qty),
    })
  })

  const headerH = 7
  const drawTableHeader = () => {
    fill(COLORS.head)
    doc.rect(CONTENT_LEFT, y, CONTENT_W, headerH, 'F')
    stroke(COLORS.border)
    doc.setLineWidth(0.2)
    doc.rect(CONTENT_LEFT, y, CONTENT_W, headerH, 'S')
    font(7, 'bold')
    ink(COLORS.label)
    const baseline = y + headerH / 2 + (7 * PT) / 2
    doc.text('NO', cNoX + noW / 2, baseline, { align: 'center' })
    doc.text('KETERANGAN', cDescX + padX, baseline)
    doc.text('JUMLAH', cQtyX + qtyW / 2, baseline, { align: 'center' })
    doc.text('HARGA', cPriceX + priceW - padX, baseline, { align: 'right' })
    y += headerH
  }

  ensureSpace(headerH + 12)
  drawTableHeader()

  rows.forEach((row) => {
    font(8, 'normal')
    ink(COLORS.text)
    const descLines = wrap(row.desc, descW - padX * 2)
    const rowH = padY * 2 + descLines.length * lh(8, 1.25)

    if (y + rowH > CONTENT_BOTTOM) {
      doc.addPage()
      y = MARGIN_TOP
      drawTableHeader()
    }

    stroke(COLORS.borderSoft)
    doc.setLineWidth(0.2)
    doc.rect(CONTENT_LEFT, y, CONTENT_W, rowH, 'S')
    doc.line(cDescX, y, cDescX, y + rowH)
    doc.line(cQtyX, y, cQtyX, y + rowH)
    doc.line(cPriceX, y, cPriceX, y + rowH)

    const baseline = y + padY + 8 * PT
    font(8, 'normal')
    ink(COLORS.soft)
    doc.text(row.no, cNoX + noW / 2, baseline, { align: 'center' })
    doc.text(row.qty, cQtyX + qtyW / 2, baseline, { align: 'center' })
    ink(COLORS.text)
    doc.text(row.price, cPriceX + priceW - padX, baseline, { align: 'right' })
    writeLines(descLines, cDescX + padX, y + padY, 8, 'normal', COLORS.text, 'left', 1.25)
    y += rowH
  })

  // ── RINGKASAN PEMBAYARAN ────────────────────────────────────────────────
  const totalsW = 78
  const totalsX = CONTENT_RIGHT - totalsW
  const rowH = 6
  const grandH = 10

  ensureSpace(grandH + 4 + rowH * 2 + 6)
  y += 6

  const totalRow = (label, value, color, style = 'normal') => {
    font(9, style)
    ink(color)
    doc.text(label, totalsX + 2, y + 9 * PT)
    doc.text(value, totalsX + totalsW - 2, y + 9 * PT, { align: 'right' })
    y += rowH
  }

  totalRow('Subtotal', money(subtotal), COLORS.soft)

  fill(COLORS.panel)
  doc.roundedRect(totalsX, y, totalsW, grandH, 1, 1, 'F')
  font(8, 'bold')
  ink(COLORS.label)
  doc.text('PELUNASAN H-3', totalsX + 2.5, y + grandH / 2 + (8 * PT) / 2)
  font(12, 'bold')
  ink(remaining === 0 ? COLORS.green : COLORS.accent)
  doc.text(remaining === 0 ? 'LUNAS' : money(remaining), totalsX + totalsW - 2.5, y + grandH / 2 + (12 * PT) / 2, {
    align: 'right',
  })
  y += grandH + 1.5

  totalRow('Down payment 30%', money(dp), COLORS.text, 'bold')

  // ── PELUNASAN (bila ada) ────────────────────────────────────────────────
  if (proof) {
    ensureSpace(20)
    y += 4
    font(9, 'bold')
    ink(COLORS.text)
    doc.text('Pelunasan', CONTENT_LEFT, y + 9 * PT)
    y += lh(9, 1.3) + 1
    font(8, 'normal')
    ink(COLORS.soft)
    doc.text(
      `${money(order?.settlement?.amount)} · ${order?.settlement?.date || 'Tanggal belum dicatat'}`,
      CONTENT_LEFT,
      y + 8 * PT,
    )
    y += lh(8, 1.3) + 2
    const { w, h } = fitBox(proof, 70, 60)
    ensureSpace(h + 2)
    doc.addImage(proof.dataUrl, 'PNG', CONTENT_LEFT, y, w, h, undefined, 'FAST')
    y += h + 3
  }

  // ── TUJUAN TRANSFER ─────────────────────────────────────────────────────
  if (bank.bankName || bank.accountNumber) {
    ensureSpace(16)
    y += 3
    font(9, 'bold')
    ink(COLORS.text)
    doc.text('Tujuan transfer', CONTENT_LEFT, y + 9 * PT)
    y += lh(9, 1.3) + 1
    font(8, 'normal')
    ink(COLORS.soft)
    const bankLine = `${bank.bankName || 'Bank'} · ${bank.accountNumber || '—'} a.n. ${
      bank.accountHolder || brand.name || ''
    }`
    y = writeLines(wrap(bankLine, CONTENT_W), CONTENT_LEFT, y, 8, 'normal', COLORS.soft)
    y += 2
  }

  // ── CATATAN ─────────────────────────────────────────────────────────────
  if (noteBody) {
    ensureSpace(16)
    y += 3
    font(9, 'bold')
    ink(COLORS.text)
    doc.text('Catatan', CONTENT_LEFT, y + 9 * PT)
    y += lh(9, 1.3) + 1
    y = writeLines(wrap(noteBody, CONTENT_W), CONTENT_LEFT, y, 8, 'normal', COLORS.soft)
    y += 2
  }

  // ── TANDA TANGAN ────────────────────────────────────────────────────────
  const sigBlockH = 32
  ensureSpace(sigBlockH + 4)
  y += 6
  stroke(COLORS.borderSoft)
  doc.setLineWidth(0.2)
  doc.line(CONTENT_LEFT, y, CONTENT_RIGHT, y)
  y += 6

  font(8, 'normal')
  ink(COLORS.soft)
  doc.text('Hormat kami,', CONTENT_LEFT, y + 8 * PT)
  y += lh(8, 1.3) + 1

  if (signature) {
    const { w, h } = fitBox(signature, 50, 18)
    doc.addImage(signature.dataUrl, 'PNG', CONTENT_LEFT, y, w, h, undefined, 'FAST')
    y += h + 1
  } else {
    y += 16
  }
  font(9, 'bold')
  ink(COLORS.text)
  doc.text(String(brand.name || ''), CONTENT_LEFT, y + 9 * PT)

  return doc
}

export function buildInvoiceFileName(order) {
  const id = String(order?.id || 'invoice').replace(/[\\/:*?"<>|\s]+/g, '_')
  return `invoice-${id}.pdf`
}

export async function downloadInvoicePdf(model) {
  const doc = await buildInvoicePdf(model)
  doc.save(buildInvoiceFileName(model.order))
}
