// Keterangan tiga booth Waktu Foto.
// Halaman ini hanya menjelaskan layanan; pemesanan/checkout tetap di /paket.

import { DEFAULT_PRODUCTS } from './products.js'

const byId = (id) => DEFAULT_PRODUCTS.find((product) => product.id === id)

function detail(id, slug, label, eyebrow, description, points, packageIds) {
  const product = byId(id)

  return {
    id: slug,
    slug,
    label,
    eyebrow,
    description,
    image: product?.hero || product?.image,
    gallery: (product?.gallery ?? []).slice(0, 3).map((shot) => shot.image),
    points: [
      ...(product?.highlights ?? []).slice(0, 2).map((item) => ({ title: item.title, text: item.text })),
      ...points,
    ],
    packageIds,
  }
}

export const DEFAULT_CATEGORIES = [
  detail(
    'paket-photobooth',
    'photobooth',
    'Photobooth',
    'Keterangan photobooth',
    'Cetak foto langsung di lokasi. Operator dan asisten menemani tamu, dengan unlimited print, template, dan frame.',
    [
      { title: 'Unlimited Print.', text: 'Cetak foto sepuasnya selama sesi berlangsung.' },
      { title: 'Template.', text: 'Desain template disiapkan sesuai kebutuhan acara.' },
      { title: 'Frame Photobooth.', text: 'Frame tersedia untuk setiap hasil foto.' },
      { title: 'Max 3 hours.', text: 'Sesi photobooth selama maksimal tiga jam.' },
    ],
    ['paket-photobooth', 'paket-bundling'],
  ),
  detail(
    'paket-hellobooth',
    'hellobooth',
    'Hellobooth',
    'Keterangan hellobooth',
    'Konsep telephone yang bikin tamu leluasa berpose. Operator dan template siap dipakai sesuai tema acara.',
    [
      { title: 'Template.', text: 'Template foto disiapkan sesuai tema acara.' },
      { title: 'Max 3 hours.', text: 'Sesi hellobooth selama maksimal tiga jam.' },
    ],
    ['paket-hellobooth', 'paket-bundling'],
  ),
  detail(
    'paket-videobooth-360',
    'videobooth-360',
    'Videobooth 360',
    'Keterangan videobooth',
    'Spinner stage 100 cm, 4 standing light RGB, dan rekaman iPhone 13. Video dibagikan lewat barcode atau Airdrop.',
    [
      { title: 'Shoot by iPhone 13.', text: 'Rekaman memakai iPhone 13 agar kualitas tetap tajam.' },
      { title: 'Accessories.', text: 'Bubble gun, moneygun, sunglasses, hat, dan lain-lain.' },
      { title: 'Standing barrier & 2 crew.', text: 'Dua kru menjaga area tetap aman dan rapi.' },
      { title: 'Free design template & sound.', text: 'Template dan musik bisa dipilih tanpa biaya tambahan.' },
      { title: 'Barcode and Airdrop for sharing.', text: 'Tamu memindai barcode atau memakai Airdrop.' },
      { title: 'Cloud storage.', text: 'Seluruh video tersimpan di cloud dan mudah diunduh.' },
      { title: 'Max 3 hours.', text: 'Sesi videobooth selama maksimal tiga jam.' },
    ],
    ['paket-videobooth-360', 'paket-bundling'],
  ),
]

// Kompatibilitas dengan komponen lama yang belum memakai data dari Context.
export const CATEGORIES = DEFAULT_CATEGORIES

export const CATEGORY_IDS = DEFAULT_CATEGORIES.map((category) => category.id)

// `list` berasal dari Context agar hasil kelola layanan langsung tampil di publik.
export function getCategory(slug, list = DEFAULT_CATEGORIES) {
  return list.find((category) => category.slug === slug)
}
