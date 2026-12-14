import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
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
import ProjectFormModal from '../components/projects/ProjectFormModal.jsx'
import {
  FALLBACK_PROJECT_IMAGE,
  buildProjectDetailSections,
  parseProjectLines,
  slugifyProject,
  toProjectDraft,
} from '../components/projects/projectAdminUtils.jsx'
import { PUBLIC_PATHS, projectPath } from '../routes/paths.js'
import { dateOf, inDateRange, todayISO } from '../utils/filters.js'

export default function ProjectAdmin() {
  const { projects, categories: serviceCategories, saveProject, deleteProject } = useStore()
  const dialogRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [showNameError, setShowNameError] = useState(false)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [locationFilter, setLocationFilter] = useState('Semua')
  const [yearFilter, setYearFilter] = useState('Semua')
  const [detail, setDetail] = useState(null)

  usePageTitle('Kelola Acara')

  const visible = projects.filter(
    (project) =>
      `${project.name} ${project.category ?? ''} ${project.location ?? ''}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      inDateRange(dateOf(project), range) &&
      (categoryFilter === 'Semua' || project.category === categoryFilter) &&
      (locationFilter === 'Semua' || project.location === locationFilter) &&
      (yearFilter === 'Semua' || project.year === yearFilter),
  )
  const categoryOptions = Array.from(
    new Set([...serviceCategories.map((item) => item.label), ...projects.map((item) => item.category)]),
  ).filter(Boolean)
  const locationOptions = Array.from(new Set(projects.map((project) => project.location).filter(Boolean)))
  const yearOptions = Array.from(new Set(projects.map((project) => project.year).filter(Boolean))).sort()

  const columns = [
    {
      key: 'name',
      label: 'Acara',
      rowHeader: true,
      render: (project) => (
        <div className="cell-product">
          <img src={project.image} alt="" loading="lazy" />
          <span>{project.name}</span>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori', render: (project) => project.category || 'â€”' },
    { key: 'location', label: 'Lokasi', render: (project) => project.location || 'â€”' },
    { key: 'year', label: 'Tahun', render: (project) => project.year || 'â€”' },
    {
      key: 'action',
      label: 'Aksi',
      render: (project) => (
        <TableActions>
          <DetailButton onClick={() => setDetail(project)} />
          <IconAction
            icon="arrow-right"
            label="Lihat Acara"
            to={projectPath(project.id)}
            target="_blank"
          />
          <IconAction icon="edit" label="Ubah Acara" onClick={() => openEdit(project)} />
          <IconAction
            icon="trash"
            label="Hapus Acara"
            variant="danger"
            onClick={() => handleDelete(project)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    setEditingId(null)
    setDraft(toProjectDraft(null))
    setShowNameError(false)
  }

  function openEdit(project) {
    setEditingId(project.id)
    setDraft(toProjectDraft(project))
    setShowNameError(false)
  }

  function closeDialog() {
    setEditingId(null)
    setDraft(null)
  }

  function update(patch) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) {
      setShowNameError(true)
      dialogRef.current?.querySelector('#pr-name')?.focus()
      return
    }

    saveProject({
      id: editingId ?? slugifyProject(name),
      name,
      category: draft.category.trim() || 'Photobooth',
      year: draft.year.trim(),
      location: draft.location.trim(),
      summary: draft.summary.trim(),
      story: draft.story.trim(),
      details: parseProjectLines(draft.detailsText),
      gallery: draft.gallery,
      image: draft.image.trim() || FALLBACK_PROJECT_IMAGE,
      createdAt: draft.createdAt || todayISO(),
      updatedAt: todayISO(),
    })
    closeDialog()
  }

  function handleDelete(project) {
    if (window.confirm(`Hapus Acara â€œ${project.name}â€? Tindakan ini tidak bisa dibatalkan.`)) {
      deleteProject(project.id)
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Kelola Acara"
        subtitle="Atur dokumentasi yang tampil di halaman Acara dan beranda. Pengelolaan ini terpisah dari katalog paket."
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.projects} target="_blank">
              Lihat halaman Acara
            </Link>
            <button type="button" className="btn" onClick={openNew}>
              Tambah Acara
            </button>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan Acara"
        items={[
          { label: 'Total Acara', value: projects.length },
          { label: 'Kategori', value: categoryOptions.length },
          { label: 'Lokasi', value: locationOptions.length },
          { label: 'Tahun terbaru', value: yearOptions.at(-1) ?? 'â€”' },
        ]}
      />

      <FilterToolbar label="Filter Acara">
        <FilterBar variant="single" label="Cari Acara">
          <SearchField
            id="pr-search"
            label="Cari Acara"
            value={query}
            onChange={setQuery}
            placeholder="Nama, kategori, atau lokasi"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="pr" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Kategori, lokasi, dan tahun">
          <Field id="pr-category-filter" label="Kategori">
            <select
              id="pr-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {['Semua', ...categoryOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field id="pr-location-filter" label="Lokasi">
            <select
              id="pr-location-filter"
              value={locationFilter}
              onChange={(event) => setLocationFilter(event.target.value)}
            >
              {['Semua', ...locationOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field id="pr-year-filter" label="Tahun">
            <select
              id="pr-year-filter"
              value={yearFilter}
              onChange={(event) => setYearFilter(event.target.value)}
            >
              {['Semua', ...yearOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {projects.length === 0 ? (
        <EmptyState
          title="Belum ada Acara."
          description="Tambahkan dokumentasi Acara agar tampil di halaman Acara."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah Acara
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada Acara yang cocok."
          description="Ubah kata kunci atau filter untuk melihat Acara lain."
        />
      ) : (
        <DataTable
          label="daftar Acara"
          columns={columns}
          rows={visible}
          total={projects.length}
          emptyTitle="Belum ada Acara."
          emptyDescription="Tambahkan dokumentasi Acara agar tampil di halaman Acara."
        />
      )}

      <ProjectFormModal
        modalRef={dialogRef}
        draft={draft}
        editingId={editingId}
        showNameError={showNameError}
        onClearNameError={() => setShowNameError(false)}
        serviceCategories={serviceCategories}
        onClose={closeDialog}
        onSave={handleSave}
        onUpdate={update}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.name ?? ''}
        eyebrow="Detail Acara"
        onClose={() => setDetail(null)}
        sections={buildProjectDetailSections(detail)}
        actions={
          detail
            ? [
                {
                  label: 'Lihat halaman publik',
                  onClick: () => window.open(projectPath(detail.id), '_blank', 'noreferrer'),
                },
              ]
            : []
        }
      />
    </div>
  )
}
