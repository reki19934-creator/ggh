import { useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailDialog from '../components/DetailDialog.jsx'
import DetailButton from '../components/DetailButton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Field from '../components/Field.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import TableActions from '../components/TableActions.jsx'
import ExpenseFormModal from '../components/finance/ExpenseFormModal.jsx'
import {
  EMPTY_EXPENSE,
  EXPENSE_CATEGORIES,
  buildFinanceDetailSections,
  money,
} from '../components/finance/financeUtils.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { financeSummary, orderFinance } from '../data/dashboard.js'
import { downloadCsv } from '../utils/csvExport.js'
import { inDateRange } from '../utils/filters.js'

export default function Finance() {
  const { orders, expenses, saveExpense, deleteExpense } = useStore()
  const [draft, setDraft] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [tab, setTab] = useState('pemasukan')
  const [range, setRange] = useState({ from: '', to: '' })
  const [categoryFilter, setCategoryFilter] = useState('Semua')

  usePageTitle('Keuangan')

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== 'Dibatalkan' && order.status !== 'Ditolak'),
    [orders],
  )
  const income = useMemo(
    () =>
      activeOrders
        .filter((order) => inDateRange(order.date, range))
        .map((order) => ({ ...order, ...orderFinance(order) }))
        .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? ''))),
    [activeOrders, range],
  )
  const visibleExpenses = useMemo(
    () =>
      expenses
        .filter(
          (item) =>
            inDateRange(item.date, range) &&
            (categoryFilter === 'Semua' || item.category === categoryFilter),
        )
        .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? ''))),
    [expenses, range, categoryFilter],
  )
  const summary = useMemo(() => financeSummary(income), [income])
  const expenseTotal = visibleExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  const byCategory = EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount: visibleExpenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
  })).filter((item) => item.amount > 0)

  const incomeColumns = [
    {
      key: 'id',
      label: 'Pesanan',
      rowHeader: true,
      render: (order) => (
        <div>
          <strong>{order.id}</strong>
          <span className="cell-sub">{order.customer?.name ?? 'â€”'}</span>
        </div>
      ),
    },
    { key: 'date', label: 'Tanggal', render: (order) => order.date || 'â€”' },
    { key: 'total', label: 'Nilai pesanan', render: (order) => money(order.total) },
    { key: 'dp', label: 'DP diterima', render: (order) => money(order.dp) },
    { key: 'remaining', label: 'Pelunasan', render: (order) => money(order.remaining) },
    {
      key: 'status',
      label: 'Status',
      render: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (order) => (
        <TableActions>
          <DetailButton onClick={() => setDetail({ type: 'income', data: order })} />
        </TableActions>
      ),
    },
  ]

  const expenseColumns = [
    {
      key: 'label',
      label: 'Pengeluaran',
      rowHeader: true,
      render: (item) => (
        <div>
          <strong>{item.label}</strong>
          <span className="cell-sub">{item.note || item.category}</span>
        </div>
      ),
    },
    { key: 'date', label: 'Tanggal', render: (item) => item.date || 'â€”' },
    { key: 'category', label: 'Kategori', render: (item) => item.category || 'Lainnya' },
    { key: 'amount', label: 'Jumlah', render: (item) => money(item.amount) },
    {
      key: 'action',
      label: 'Aksi',
      render: (item) => (
        <TableActions>
          <DetailButton onClick={() => setDetail({ type: 'expense', data: item })} />
          <IconAction icon="edit" label="Ubah pengeluaran" onClick={() => openEdit(item)} />
          <IconAction
            icon="trash"
            label="Hapus pengeluaran"
            variant="danger"
            onClick={() => handleDelete(item)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    setEditingId(null)
    setDraft({ ...EMPTY_EXPENSE })
  }

  function openEdit(item) {
    setEditingId(item.id)
    setDraft({ ...EMPTY_EXPENSE, ...item })
  }

  function closeDialog() {
    setEditingId(null)
    setDraft(null)
  }

  function handleSave(event) {
    event.preventDefault()
    const label = draft.label.trim()
    if (!label) return
    saveExpense({
      ...draft,
      id: editingId ?? `exp-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      label,
      amount: Number(draft.amount) || 0,
      note: draft.note.trim(),
    })
    closeDialog()
  }

  function handleDelete(item) {
    if (window.confirm(`Hapus pengeluaran â€œ${item.label}â€?`)) {
      deleteExpense(item.id)
      setDetail(null)
    }
  }

  function handleExportCsv() {
    if (tab === 'pemasukan') {
      downloadCsv(
        'pemasukan-waktufoto.csv',
        ['ID Pesanan', 'Pelanggan', 'Tanggal', 'Nilai Pesanan', 'DP', 'Pelunasan', 'Status'],
        income.map((order) => [
          order.id,
          order.customer?.name ?? '',
          order.date ?? '',
          order.total,
          order.dp,
          order.remaining,
          order.status,
        ]),
      )
      return
    }
    downloadCsv(
      'pengeluaran-waktufoto.csv',
      ['Nama Pengeluaran', 'Tanggal', 'Kategori', 'Jumlah', 'Catatan'],
      visibleExpenses.map((item) => [
        item.label,
        item.date ?? '',
        item.category ?? 'Lainnya',
        item.amount,
        item.note ?? '',
      ]),
    )
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Pemasukan & pengeluaran"
        title="Keuangan"
        subtitle="Pemasukan dihitung otomatis dari DP 30% dan pelunasan H-3 pesanan. Pengeluaran dicatat manual di sini, lengkap dengan kategori dan catatan."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleExportCsv}>
              Ekspor CSV
            </button>
            <button type="button" className="btn" onClick={openNew}>
              Tambah pengeluaran
            </button>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan keuangan"
        items={[
          { label: 'Total nilai pesanan', value: money(summary.total) },
          { label: 'DP diterima', value: money(summary.dp) },
          { label: 'Pelunasan H-3', value: money(summary.remaining) },
          { label: 'Pengeluaran', value: money(expenseTotal) },
        ]}
      />

      <section className="panel finance-net" aria-label="Ringkasan laba">
        <div>
          <p className="pd-eyebrow">Estimasi kas masuk</p>
          <h2>{money(summary.dp + summary.remaining - expenseTotal)}</h2>
          <p className="page-sub">
            Total DP dan pelunasan dikurangi seluruh pengeluaran yang tercatat.
          </p>
        </div>
        <div className="finance-net__meta">
          <span>DP + pelunasan: {money(summary.dp + summary.remaining)}</span>
          <span>Dikurangi pengeluaran: {money(expenseTotal)}</span>
        </div>
      </section>

      <FilterToolbar label="Filter keuangan" className="filter-toolbar--finance">
        <FilterBar variant="tabs" role="tablist" label="Jenis transaksi">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pemasukan'}
            className={`chip ${tab === 'pemasukan' ? 'chip--active' : ''}`}
            onClick={() => setTab('pemasukan')}
          >
            Pemasukan ({income.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pengeluaran'}
            className={`chip ${tab === 'pengeluaran' ? 'chip--active' : ''}`}
            onClick={() => setTab('pengeluaran')}
          >
            Pengeluaran ({visibleExpenses.length})
          </button>
        </FilterBar>

        <DateRangeFilter idPrefix="f" from={range.from} to={range.to} onChange={setRange} />

        {tab === 'pengeluaran' && (
          <FilterBar label="Filter pengeluaran">
            <Field id="f-category-filter" label="Kategori pengeluaran">
              <select
                id="f-category-filter"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                {['Semua', ...EXPENSE_CATEGORIES].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </FilterBar>
        )}
      </FilterToolbar>

      {tab === 'pemasukan' ? (
        income.length === 0 ? (
          <EmptyState
            title="Belum ada pemasukan."
            description="Pemasukan muncul otomatis setelah pesanan dibuat."
          />
        ) : (
          <DataTable
            label="pemasukan dari pesanan"
            columns={incomeColumns}
            rows={income}
            total={income.length}
          />
        )
      ) : expenses.length === 0 ? (
        <EmptyState
          title="Belum ada pengeluaran."
          description="Catat biaya operasional, gaji, atau perlengkapan agar laba terlihat."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah pengeluaran
            </button>
          }
        />
      ) : visibleExpenses.length === 0 ? (
        <EmptyState
          title="Tidak ada pengeluaran yang cocok."
          description="Ubah tanggal atau kategori filter untuk melihat catatan lain."
        />
      ) : (
        <DataTable
          label="pengeluaran"
          columns={expenseColumns}
          rows={visibleExpenses}
          total={visibleExpenses.length}
        />
      )}

      {tab === 'pengeluaran' && byCategory.length > 0 && (
        <section className="panel" aria-label="Pengeluaran per kategori">
          <h2 className="section-title">Pengeluaran per kategori</h2>
          <div className="category-bars">
            {byCategory.map((item) => (
              <div className="category-bar" key={item.category}>
                <div className="category-bar__head">
                  <span>{item.category}</span>
                  <strong>{money(item.amount)}</strong>
                </div>
                <div className="category-bar__track">
                  <div
                    className="category-bar__fill"
                    style={{ width: `${Math.min(100, (item.amount / (expenseTotal || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ExpenseFormModal
        draft={draft}
        editingId={editingId}
        onClose={closeDialog}
        onSave={handleSave}
        onChange={setDraft}
      />

      <DetailDialog
        open={Boolean(detail)}
        title={detail?.type === 'income' ? detail.data?.id : detail?.data?.label ?? ''}
        eyebrow={detail?.type === 'income' ? 'Detail pemasukan' : 'Detail pengeluaran'}
        onClose={() => setDetail(null)}
        sections={buildFinanceDetailSections(detail)}
      />
    </div>
  )
}
