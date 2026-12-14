import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice, formatProductPrice } from '../data/products.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailDialog from '../components/DetailDialog.jsx'
import DetailButton from '../components/DetailButton.jsx'
import Field from '../components/Field.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import ProductFormModal from '../components/products/ProductFormModal.jsx'
import {
  CATEGORY_BY_SLUG,
  FALLBACK_PRODUCT_IMAGE,
  buildProductDetailSections,
  preservedProductFields,
  slugifyProduct,
  toProductDraft,
} from '../components/products/productAdminUtils.jsx'
import { DASHBOARD_PATHS as D, PUBLIC_PATHS as P, dashboardPath } from '../routes/paths.js'
import { dateOf, inDateRange, todayISO } from '../utils/filters.js'

export default function ProductAdmin() {
  const { products, categories, saveProduct, deleteProduct } = useStore()
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [showNameError, setShowNameError] = useState(false)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [detail, setDetail] = useState(null)

  usePageTitle('Kelola paket')

  const isEditing = Boolean(editingId)
  const filterCategoryOptions = Array.from(
    new Set([...categories.map((item) => item.label), ...products.map((item) => item.category)]),
  ).filter(Boolean)
  const visible = products.filter(
    (product) =>
      `${product.name} ${product.category ?? ''}`.toLowerCase().includes(query.toLowerCase()) &&
      (categoryFilter === 'Semua' || product.category === categoryFilter) &&
      inDateRange(dateOf(product), range),
  )
  const catalogValue = products.reduce(
    (sum, product) => sum + (Number(product.price) || 0) * (Number(product.stock) || 0),
    0,
  )
  const prices = products.map((product) => Number(product.price) || 0)

  const categoryOptions = Array.from(
    new Map(
      [
        ...categories.map((category) => ({
          value: CATEGORY_BY_SLUG[category.slug] ?? category.label,
          label: category.label,
        })),
        { value: 'Bundling', label: 'Bundling' },
      ].map((option) => [option.value, option]),
    ).values(),
  )
  if (draft && !categoryOptions.some((option) => option.value === draft.category)) {
    categoryOptions.unshift({ value: draft.category, label: draft.category })
  }

  const columns = [
    {
      key: 'name',
      label: 'Paket',
      rowHeader: true,
      render: (product) => (
        <div className="cell-product">
          <img src={product.image} alt="" loading="lazy" />
          <span>{product.name}</span>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori', render: (product) => product.category || 'â€”' },
    { key: 'duration', label: 'Durasi', render: (product) => product.duration || 'Max 3 hours' },
    { key: 'price', label: 'Harga', render: (product) => formatProductPrice(product) },
    { key: 'stock', label: 'Stok', render: (product) => product.stock },
    {
      key: 'action',
      label: 'Aksi',
      render: (product) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(product)} />
          <IconAction icon="plus" label="Duplikat paket" onClick={() => openDuplicate(product)} />
          <IconAction icon="edit" label="Ubah paket" onClick={() => openEdit(product)} />
          <IconAction
            icon="trash"
            label="Hapus paket"
            variant="danger"
            onClick={() => handleDelete(product)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    setEditingId(null)
    setDraft(toProductDraft(null))
    setShowNameError(false)
  }

  function openEdit(product) {
    setEditingId(product.id)
    setDraft(toProductDraft(product))
    setShowNameError(false)
  }

  function openDuplicate(product) {
    setEditingId(null)
    setDraft({
      ...toProductDraft(product),
      name: `${product.name} (Salinan)`,
      createdAt: '',
    })
    setShowNameError(false)
  }

  function closeDialog() {
    setEditingId(null)
    setDraft(null)
  }

  function updateField(patch) {
    setDraft((d) => ({ ...d, ...patch }))
  }

  function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()

    if (!name) {
      setShowNameError(true)
      dialogRef.current?.querySelector('#p-name')?.focus()
      return
    }

    const original = products.find((product) => product.id === editingId)
    const price = Number(draft.price) || 0

    saveProduct({
      ...(original ?? preservedProductFields()),
      id: editingId ?? slugifyProduct(name),
      name,
      eyebrow: draft.eyebrow.trim(),
      category: draft.category,
      duration: draft.duration.trim(),
      description: draft.description.trim(),
      features: draft.featuresText
        .split('\n')
        .map((feature) => String(feature).trim())
        .filter(Boolean),
      price,
      priceLabel: formatPrice(price),
      stock: Number(draft.stock) || 0,
      image: draft.image.trim() || FALLBACK_PRODUCT_IMAGE,
      createdAt: draft.createdAt || todayISO(),
      updatedAt: todayISO(),
    })
    closeDialog()
  }

  function handleDelete(product) {
    if (window.confirm(`Hapus â€œ${product.name}â€? Tindakan ini tidak bisa dibatalkan.`)) {
      deleteProduct(product.id)
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Konten publik"
        title="Kelola paket"
        subtitle={
          <>
            Form hanya mengisi isi paket: nama, kategori, durasi, deskripsi, daftar isi, harga, dan
            gambar. Galeri serta poin keterangan booth ada di menu{' '}
            <Link to={dashboardPath(D.services)}>Layanan</Link>. Checkout tetap di halaman Paket.
          </>
        }
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={P.packages} target="_blank">
              Lihat halaman Paket
            </Link>
            <button type="button" className="btn" onClick={openNew}>
              Tambah paket
            </button>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan katalog"
        items={[
          { label: 'Total paket', value: products.length },
          { label: 'Harga terendah', value: prices.length ? formatPrice(Math.min(...prices)) : 'â€”' },
          { label: 'Harga tertinggi', value: prices.length ? formatPrice(Math.max(...prices)) : 'â€”' },
          { label: 'Nilai stok katalog', value: formatPrice(catalogValue) },
        ]}
      />

      <FilterToolbar label="Filter paket">
        <FilterBar variant="single" label="Cari paket">
          <SearchField
            id="p-search"
            label="Cari paket"
            value={query}
            onChange={setQuery}
            placeholder="Nama paket atau kategori"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="p" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Kategori paket">
          <Field id="p-category-filter" label="Kategori">
            <select
              id="p-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {['Semua', ...filterCategoryOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {products.length === 0 ? (
        <EmptyState
          title="Belum ada paket."
          description="Tambahkan paket agar tampil di halaman Paket."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah paket
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada paket yang cocok."
          description="Ubah kata kunci untuk melihat paket lain."
        />
      ) : (
        <DataTable
          label="katalog paket"
          columns={columns}
          rows={visible}
          total={products.length}
          emptyTitle="Belum ada paket."
          emptyDescription="Tambahkan paket agar tampil di halaman Paket."
        />
      )}

      <ProductFormModal
        modalRef={dialogRef}
        draft={draft}
        isEditing={isEditing}
        showNameError={showNameError}
        onClearNameError={() => setShowNameError(false)}
        categoryOptions={categoryOptions}
        onClose={closeDialog}
        onSave={handleSave}
        onUpdate={updateField}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.name ?? ''}
        eyebrow="Detail paket"
        onClose={() => setDetail(null)}
        sections={buildProductDetailSections(detail)}
        actions={[
          {
            label: 'Lihat halaman paket',
            onClick: () => window.open(P.packages, '_blank', 'noreferrer'),
          },
        ]}
      />
    </div>
  )
}
