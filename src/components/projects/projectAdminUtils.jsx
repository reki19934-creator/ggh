import { DEFAULT_PRODUCTS } from '../../data/products.js'

export const FALLBACK_PROJECT_IMAGE = DEFAULT_PRODUCTS[0]?.image ?? ''

export const EMPTY_PROJECT_DRAFT = {
  name: '',
  category: '',
  year: '',
  location: '',
  summary: '',
  story: '',
  detailsText: '',
  gallery: [],
  image: '',
}

export function slugifyProject(value) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `acara-${Date.now()}`
  )
}

export function toProjectDraft(project) {
  if (!project) return { ...EMPTY_PROJECT_DRAFT, gallery: [] }
  return {
    ...EMPTY_PROJECT_DRAFT,
    ...project,
    detailsText: (project.details ?? []).join('\n'),
    gallery: [...(project.gallery ?? [])],
  }
}

export function parseProjectLines(value) {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function buildProjectDetailSections(detail) {
  return [
    {
      title: 'Dokumentasi',
      items: detail && [
        { label: 'Kategori', value: detail.category || '—' },
        { label: 'Tahun', value: detail.year || '—' },
        { label: 'Lokasi', value: detail.location || '—' },
        { label: 'Ringkasan', value: detail.summary || '—' },
        { label: 'Cerita', value: detail.story || '—' },
        { label: 'Sampul', value: <img className="detail-image" src={detail.image} alt="" /> },
      ],
    },
    {
      title: `Detail acara (${detail?.details?.length ?? 0})`,
      items: (detail?.details ?? []).map((item, index) => ({
        label: `Detail ${index + 1}`,
        value: item,
      })),
      empty: 'Belum ada detail acara.',
    },
    {
      title: `Galeri (${detail?.gallery?.length ?? 0})`,
      items: (detail?.gallery ?? []).map((url, index) => ({
        label: `Gambar ${index + 1}`,
        value: <img className="detail-image" src={url} alt="" loading="lazy" />,
      })),
      empty: 'Belum ada gambar galeri.',
    },
  ]
}
