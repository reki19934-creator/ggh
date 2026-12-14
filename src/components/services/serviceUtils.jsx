export const FALLBACK_SERVICE_IMAGE =
  '/assets/home/apple-homeview/a/promo_apple_homeview_animated__2tawhzlcoaau_large.jpg'

export const EMPTY_SERVICE_DRAFT = {
  label: '',
  slug: '',
  eyebrow: '',
  description: '',
  image: '',
  gallery: [],
  pointsText: '',
  packageIds: [],
}

export function slugifyService(value) {
  return (
    String(value)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `layanan-${Date.now()}`
  )
}

export function toServiceDraft(category) {
  if (!category) return { ...EMPTY_SERVICE_DRAFT, gallery: [], packageIds: [] }
  return {
    ...EMPTY_SERVICE_DRAFT,
    ...category,
    gallery: [...(category.gallery ?? [])],
    pointsText: (category.points ?? [])
      .map((point) => `${point.title}${point.text ? ` | ${point.text}` : ''}`)
      .join('\n'),
    packageIds: [...(category.packageIds ?? [])],
  }
}

export function buildServiceDetailSections(detail, products) {
  return [
    {
      title: 'Konten booth',
      items: detail && [
        { label: 'Slug', value: `/kategori/${detail.slug}` },
        { label: 'Keterangan atas', value: detail.eyebrow || '—' },
        { label: 'Deskripsi', value: detail.description || '—' },
        { label: 'Gambar utama', value: <img className="detail-image" src={detail.image} alt="" /> },
      ],
    },
    {
      title: `Poin keterangan (${detail?.points?.length ?? 0})`,
      items: (detail?.points ?? []).map((point) => ({
        label: point.title,
        value: point.text || '—',
      })),
      empty: 'Belum ada poin keterangan.',
    },
    {
      title: `Galeri (${detail?.gallery?.length ?? 0})`,
      items: (detail?.gallery ?? []).map((url, index) => ({
        label: `Gambar ${index + 1}`,
        value: <img className="detail-image" src={url} alt="" loading="lazy" />,
      })),
      empty: 'Belum ada gambar galeri.',
    },
    {
      title: 'Paket terkait',
      items: (detail?.packageIds ?? []).map((id) => ({
        label: products.find((product) => product.id === id)?.name ?? id,
        value: 'Tersedia di /paket',
      })),
      empty: 'Belum ada paket yang ditautkan.',
    },
  ]
}
