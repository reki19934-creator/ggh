import { formatProductPrice } from '../../data/products.js'

export const FALLBACK_PRODUCT_IMAGE =
  '/assets/home/apple-homeview/a/promo_apple_homeview_animated__2tawhzlcoaau_large.jpg'

export const CATEGORY_BY_SLUG = {
  photobooth: 'Photobooth',
  hellobooth: 'Hellobooth',
  'videobooth-360': 'Videobooth',
}

export const EMPTY_PRODUCT_DRAFT = {
  name: '',
  eyebrow: '',
  category: 'Photobooth',
  duration: 'Max 3 hours',
  description: '',
  featuresText: '',
  price: 0,
  stock: 0,
  image: '',
}

export function preservedProductFields() {
  return {
    tagline: '',
    colors: [],
    capacities: [],
    highlights: [],
    gallery: [],
    accessories: [],
  }
}

export function slugifyProduct(value) {
  const slug = String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || `product-${Date.now()}`
}

export function toProductDraft(product) {
  if (!product) return { ...EMPTY_PRODUCT_DRAFT }
  return {
    name: product.name ?? '',
    eyebrow: product.eyebrow ?? '',
    category: product.category ?? 'Photobooth',
    duration: product.duration ?? 'Max 3 hours',
    description: product.description ?? '',
    featuresText: (product.features ?? []).join('\n'),
    price: product.price ?? 0,
    stock: product.stock ?? 0,
    image: product.image ?? '',
    createdAt: product.createdAt ?? '',
  }
}

export function buildProductDetailSections(detail) {
  return [
    {
      title: 'Paket',
      items: detail && [
        { label: 'Kategori', value: detail.category || '—' },
        { label: 'Durasi', value: detail.duration || 'Max 3 hours' },
        { label: 'Label kartu', value: detail.eyebrow || '—' },
        { label: 'Harga', value: formatProductPrice(detail) },
        { label: 'Stok', value: detail.stock },
        { label: 'Deskripsi', value: detail.description || '—' },
        { label: 'Gambar', value: <img className="detail-image" src={detail.image} alt="" /> },
      ],
    },
    {
      title: `Isi paket (${detail?.features?.length ?? 0})`,
      items: (detail?.features ?? []).map((feature, index) => ({
        label: String(index + 1).padStart(2, '0'),
        value: feature,
      })),
      empty: 'Belum ada isi paket.',
    },
  ]
}
