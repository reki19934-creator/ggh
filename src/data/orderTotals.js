// Ringkasan pembayaran memakai ketentuan Waktu Foto:
// down payment 30% dibayar saat pesan, sisanya dilunasi H-3.
// Add Ons ikut masuk subtotal sehingga DP dan pelunasan ikut menyesuaikan.
export function calculateTotals(lines, addOns = []) {
  const packageSubtotal = lines.reduce(
    (sum, line) => sum + (line.lineTotal ?? line.price * line.qty),
    0,
  )
  const addOnSubtotal = addOns.reduce(
    (sum, addOn) => sum + (addOn.lineTotal ?? addOn.price * (addOn.qty ?? 1)),
    0,
  )
  const subtotal = packageSubtotal + addOnSubtotal
  const dp = Math.round(subtotal * 0.3 * 100) / 100
  const remaining = Math.round((subtotal - dp) * 100) / 100
  return {
    subtotal,
    packageSubtotal,
    addOnSubtotal,
    shipping: 0,
    dp,
    remaining,
    total: subtotal,
  }
}

export function orderLineKey(line) {
  return `${line.productId}-${line.color ?? ''}-${line.capacity ?? ''}`
}
