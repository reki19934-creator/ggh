// Identitas brand & kontak admin Photobot.
export const BRAND = 'Waktu Foto'
export const BUSINESS_NAME = 'Waktu Foto'
export const BRAND_TAGLINE = 'Photobooth & Studio Foto'
export const ADMIN_WA = '62895406181407'
export const ADMIN_WA_DISPLAY = '0895-4061-81407'

// Tautan WhatsApp admin; teks pesan opsional (mis. konfirmasi pesanan).
export function waLink(text) {
  return `https://wa.me/${ADMIN_WA}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
