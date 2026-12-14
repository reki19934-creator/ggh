import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { CATEGORY_IDS } from '../data/categories.js'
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
import ServiceFormModal from '../components/services/ServiceFormModal.jsx'
import {
  FALLBACK_SERVICE_IMAGE,
  buildServiceDetailSections,
  slugifyService,
  toServiceDraft,
} from '../components/services/serviceUtils.jsx'
import { categoryPath } from '../routes/paths.js'
import { dateOf, inDateRange, todayISO } from '../utils/filters.js'

export default function ServiceAdmin() {
  const { categories, products, saveCategory, deleteCategory } = useStore()
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [showLabelError, setShowLabelError] = useState(false)
  const [showSlugError, setShowSlugError] = useState(false)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [orderBy, setOrderBy] = useState('Terbaru')
  const [detail, setDetail] = useState(null)

  usePageTitle('Kelola layanan')

  const isEditing = Boolean(editingId)
  const visible = categories
    .filter(
      (category) =>
        `${category.label} ${category.slug} ${category.description ?? ''}`
          .toLowerCase()
          .includes(query.toLowerCase()) && inDateRange(dateOf(category), range),
    )
    .slice()
    .sort((a, b) =>
      orderBy === 'Nama Aâ€“Z'
        ? String(a.label).localeCompare(String(b.label))
        : String(dateOf(b)).localeCompare(String(dateOf(a))),
    )
  const totalPoints = categories.reduce((sum, item) => sum + (item.points?.length ?? 0), 0)

  const columns = [
    {
      key: 'label',
      label: 'Layanan',
      rowHeader: true,
      render: (category) => (
        <div className="cell-product">
          <img src={category.image} alt="" loading="lazy" />
          <span>{category.label}</span>
        </div>
      ),
    },
    { key: 'slug', label: 'Slug', render: (category) => categoryPath(category.slug) },
    { key: 'eyebrow', label: 'Keterangan atas', render: (category) => category.eyebrow || 'â€”' },
    { key: 'points', label: 'Poin', render: (category) => category.points?.length ?? 0 },
    { key: 'packages', label: 'Paket', render: (category) => category.packageIds?.length ?? 0 },
    {
      key: 'action',
      label: 'Aksi',
      render: (category) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(category)} />
          <IconAction
            icon="arrow-right"
            label="Lihat layanan"
            to={categoryPath(category.slug)}
            target="_blank"
          />
          <IconAction icon="edit" label="Ubah layanan" onClick={() => openEdit(category)} />
          <IconAction
            icon="trash"
            label="Hapus layanan"
            variant="danger"
            onClick={() => handleDelete(category)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    setEditingId(null)
    setDraft(toServiceDraft(null))
    setShowLabelError(false)
    setShowSlugError(false)
  }

  function openEdit(category) {
    setEditingId(category.id)
    setDraft(toServiceDraft(category))
    setShowLabelError(false)
    setShowSlugError(false)
  }

  function closeDialog() {
    setEditingId(null)
    setDraft(null)
  }

  function updateField(patch) {
    setDraft((d) => ({ ...d, ...patch }))
  }

  function togglePackage(id) {
    setDraft((d) => ({
      ...d,
      packageIds: d.packageIds.includes(id)
        ? d.packageIds.filter((item) => item !== id)
        : [...d.packageIds, id],
    }))
  }

  function handleSave(event) {
    event.preventDefault()
    const label = draft.label.trim()
    const slug = isEditing ? draft.slug.trim() : slugifyService(draft.label)

    if (!label) {
      setShowLabelError(true)
      dialogRef.current?.querySelector('#s-label')?.focus()
      return
    }
    if (categories.some((item) => item.slug === slug && item.id !== editingId)) {
      setShowSlugError(true)
      return
    }

    saveCategory({
      id: editingId ?? slug,
      slug,
      createdAt: draft.createdAt || todayISO(),
      updatedAt: todayISO(),
      label,
      eyebrow: draft.eyebrow.trim(),
      description: draft.description.trim(),
      image: draft.image.trim() || FALLBACK_SERVICE_IMAGE,
      gallery: draft.gallery,
      points: draft.pointsText
        .split('\n')
        .map((line) => {
          const [title, ...rest] = line.split('|')
          return { title: title.trim(), text: rest.join('|').trim() }
        })
        .filter((point) => point.title || point.text),
      packageIds: draft.packageIds,
    })
    closeDialog()
  }

  function handleDelete(category) {
    if (window.confirm(`Hapus layanan â€œ${category.label}â€? Tindakan ini tidak bisa dibatalkan.`)) {
      deleteCategory(category.id)
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Konten publik"
        title="Kelola layanan"
        subtitle="Atur keterangan tiga booth yang tampil di Beranda, Layanan, dan footer. Paket dan harga tetap dikelola terpisah di menu Kelola paket."
        actions={
          <button type="button" className="btn" onClick={openNew}>
            Tambah layanan
          </button>
        }
      />

      <MiniStats
        label="Ringkasan layanan"
        items={[
          { label: 'Total layanan', value: categories.length },
          {
            label: 'Booth utama',
            value: categories.filter((item) => CATEGORY_IDS.includes(item.id)).length,
          },
          { label: 'Total poin keterangan', value: totalPoints },
          {
            label: 'Layanan tambahan',
            value: categories.filter((item) => !CATEGORY_IDS.includes(item.id)).length,
          },
        ]}
      />

      <FilterToolbar label="Filter layanan">
        <FilterBar variant="single" label="Cari layanan">
          <SearchField
            id="s-search"
            label="Cari layanan"
            value={query}
            onChange={setQuery}
            placeholder="Nama, slug, atau keterangan"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="s" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Urutan layanan">
          <Field id="s-order" label="Urutkan">
            <select id="s-order" value={orderBy} onChange={(event) => setOrderBy(event.target.value)}>
              <option>Terbaru</option>
              <option>Nama Aâ€“Z</option>
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {categories.length === 0 ? (
        <EmptyState
          title="Belum ada layanan."
          description="Tambahkan keterangan booth agar tampil di halaman Layanan."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah layanan
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada layanan yang cocok."
          description="Ubah kata kunci untuk melihat layanan lain."
        />
      ) : (
        <DataTable
          label="daftar layanan"
          columns={columns}
          rows={visible}
          total={categories.length}
          emptyTitle="Belum ada layanan."
          emptyDescription="Tambahkan keterangan booth agar tampil di halaman Layanan."
        />
      )}

      <ServiceFormModal
        modalRef={dialogRef}
        draft={draft}
        isEditing={isEditing}
        showLabelError={showLabelError}
        showSlugError={showSlugError}
        onClearLabelError={() => setShowLabelError(false)}
        onClearSlugError={() => setShowSlugError(false)}
        products={products}
        onClose={closeDialog}
        onSave={handleSave}
        onUpdate={updateField}
        onTogglePackage={togglePackage}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.label ?? ''}
        eyebrow="Detail layanan"
        onClose={() => setDetail(null)}
        sections={buildServiceDetailSections(detail, products)}
        actions={
          detail
            ? [
                {
                  label: 'Lihat halaman publik',
                  onClick: () => window.open(categoryPath(detail.slug), '_blank', 'noreferrer'),
                },
              ]
            : []
        }
      />
    </div>
  )
}
