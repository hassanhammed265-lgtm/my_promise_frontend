import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import {
  FaArrowRotateLeft,
  FaCalendarDays,
  FaChevronDown,
  FaCircleCheck,
  FaCircleXmark,
  FaClockRotateLeft,
  FaEnvelope,
  FaHandshake,
  FaHourglassHalf,
  FaLocationDot,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaPhone,
  FaPlus,
  FaTag,
  FaTrashCan,
  FaTriangleExclamation,
  FaUser,
  FaUserShield,
  FaXmark,
} from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'
import PromiseForm from '../components/PromiseForm'
import { getEmail } from '../utils/user'

// yyyy-mm-dd in local time, comparable with stored due dates (UTC midnight)
function todayKey(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function dueKey(promise) {
  return promise.dueDate ? new Date(promise.dueDate).toISOString().slice(0, 10) : null
}

function daysUntil(promise, today = todayKey()) {
  const due = dueKey(promise)
  if (!due) return null
  return Math.round((new Date(due) - new Date(today)) / 86400000)
}

function isOverdue(promise, today) {
  const days = daysUntil(promise, today)
  return promise.status === 'pending' && days !== null && days < 0
}

function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function formatDueText(promise, today) {
  const days = daysUntil(promise, today)
  if (days === null) return null
  if (promise.status !== 'pending') return `Due ${formatDate(promise.dueDate)}`
  if (days < 0) return `Overdue by ${-days} ${-days === 1 ? 'day' : 'days'}`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `Due in ${days} days`
}

function activityLabel(promise) {
  const changed = new Date(promise.updatedAt) - new Date(promise.createdAt) > 1000
  if (!changed) return 'Made'
  if (promise.status === 'kept') return 'Marked kept'
  if (promise.status === 'broken') return 'Marked broken'
  return 'Updated'
}



const statusStyles = {
  pending: { label: 'Pending', badge: 'bg-pending-100 text-pending-800', icon: FaHourglassHalf },
  kept: { label: 'Kept', badge: 'bg-kept-100 text-kept-800', icon: FaCircleCheck },
  broken: { label: 'Broken', badge: 'bg-broken-100 text-broken-700', icon: FaCircleXmark },
}

const tabs = [
  { key: 'all', label: 'History' },
  { key: 'pending', label: 'Pending' },
  { key: 'kept', label: 'Kept' },
  { key: 'broken', label: 'Broken' },
  { key: 'overdue', label: 'Overdue' },
]

function StatCard({ label, value, icon: Icon, tone, hint }) {
  return (
    <div className="group rounded-2xl bg-linear-to-br from-white to-paper p-4 shadow-sm ring-1 ring-gray-200/80 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/5 sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-110 ${tone}`}>
          <Icon aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

function StatusBadge({ status }) {
  const style = statusStyles[status] || statusStyles.pending
  const Icon = style.icon
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.badge}`}
    >
      <Icon aria-hidden="true" />
      {style.label}
    </span>
  )
}

function PromiseCard({ promise, busy, today, onStatus, onEdit, onDelete }) {
  const overdue = isOverdue(promise, today)
  const dueText = formatDueText(promise, today)
  const accent = overdue
    ? 'from-broken-500 via-broken-400 to-accent-400'
    : promise.status === 'kept'
      ? 'from-kept-500 via-brand-400 to-brand-300'
      : promise.status === 'broken'
        ? 'from-broken-500 via-broken-400 to-accent-400'
        : 'from-brand-500 via-brand-400 to-brand-200'

  return (
    <li
      className={`group relative isolate flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-white via-white to-paper/70 p-5 shadow-sm ring-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
        overdue ? 'ring-broken-300 hover:shadow-broken-900/5' : 'ring-gray-200/80 hover:shadow-brand-900/5'
      }`}
    >
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
      <div className="flex items-start justify-between gap-3">
        <StatusBadge status={promise.status} />
        {promise.category?.name && (
          <span className="inline-flex max-w-[55%] items-center gap-1.5 truncate rounded-full border border-brand-100 bg-brand-50/80 px-2.5 py-1 text-[11px] font-semibold text-brand-800">
            <FaTag className="shrink-0 text-brand-600" aria-hidden="true" />
            {promise.category.name}
          </span>
        )}
      </div>

      <h3 className="mt-4 text-lg font-bold tracking-tight text-gray-900 transition-colors group-hover:text-brand-800">{promise.title}</h3>
      {promise.description && (
        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-gray-600">{promise.description}</p>
      )}

      {dueText && (
        <p
          className={`mt-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
            overdue
              ? 'bg-broken-50 text-broken-700 ring-1 ring-broken-200'
              : 'bg-white text-gray-700 ring-1 ring-gray-200'
          }`}
        >
          {overdue ? (
            <FaTriangleExclamation aria-hidden="true" />
          ) : (
            <FaCalendarDays className="text-brand-500" aria-hidden="true" />
          )}
          {dueText}
        </p>
      )}

      <div className="mt-4 space-y-2 rounded-xl border border-gray-100 bg-paper/70 p-3 text-sm text-gray-500">
        <p className="flex items-center gap-2">
          <FaUser className="shrink-0 text-brand-500" aria-hidden="true" />
          <span className="truncate">
            To {promise.fullName}
            {promise.gender && <span className="capitalize"> ({promise.gender})</span>}
          </span>
        </p>
        {promise.phone && (
          <p className="flex items-center gap-2">
            <FaPhone className="shrink-0 text-brand-500" aria-hidden="true" />
            <a href={`tel:${promise.phone}`} className="truncate hover:text-brand-600 hover:underline">
              {promise.phone}
            </a>
          </p>
        )}
        {promise.email && (
          <p className="flex items-center gap-2">
            <FaEnvelope className="shrink-0 text-brand-500" aria-hidden="true" />
            <a href={`mailto:${promise.email}`} className="truncate hover:text-brand-600 hover:underline">
              {promise.email}
            </a>
          </p>
        )}
        {promise.nextOfKin && (
          <p className="flex items-center gap-2">
            <FaUserShield className="shrink-0 text-brand-500" aria-hidden="true" />
            <span className="truncate">Next of kin: {promise.nextOfKin}</span>
          </p>
        )}
        {promise.address && (
          <p className="flex items-center gap-2">
            <FaLocationDot className="shrink-0 text-brand-500" aria-hidden="true" />
            <span className="truncate">{promise.address}</span>
          </p>
        )}
      </div>

      <p className="mt-3 text-[11px] font-medium uppercase tracking-wide text-gray-400">Added {formatDate(promise.createdAt)}</p>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
        {promise.status === 'pending' ? (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatus(promise, 'kept')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-kept-600 to-kept-500 px-3 py-2.5 text-sm font-bold text-white shadow-sm shadow-kept-900/15 transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaCircleCheck aria-hidden="true" />
              Kept
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatus(promise, 'broken')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-broken-200 bg-white px-3 py-2.5 text-sm font-bold text-broken-600 transition-all hover:-translate-y-0.5 hover:bg-broken-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaCircleXmark aria-hidden="true" />
              Broken
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => onStatus(promise, 'pending')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-bold text-gray-700 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaArrowRotateLeft aria-hidden="true" />
            Reopen
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => onEdit(promise)}
          className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          aria-label={`Edit ${promise.title}`}
          title="Edit"
        >
          <FaPenToSquare aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onDelete(promise)}
          className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 transition-all hover:-translate-y-0.5 hover:border-broken-200 hover:bg-broken-50 hover:text-broken-600 disabled:cursor-not-allowed disabled:opacity-60"
          aria-label={`Delete ${promise.title}`}
          title="Delete"
        >
          <FaTrashCan aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

function Dashboard() {
  const { promises, setPromises, token, apiUrl, getAllPromises } = useContext(storeContext)
  const [formPromise, setFormPromise] = useState(null) // null = closed, {} = new, promise = edit
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false)
  const categoryMenuRef = useRef(null)
  const [today, setToday] = useState(todayKey)

  useEffect(() => {
    const now = new Date()
    const nextMidnight = new Date(now)
    nextMidnight.setHours(24, 0, 0, 0)
    const timer = setTimeout(() => setToday(todayKey()), nextMidnight.getTime() - now.getTime())
    return () => clearTimeout(timer)
  }, [today])

  useEffect(() => {
    if (!isCategoryMenuOpen) return
    const handlePointerDown = (event) => {
      if (!categoryMenuRef.current?.contains(event.target)) {
        setIsCategoryMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsCategoryMenuOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isCategoryMenuOpen])

  // Load promise categories for the form dropdown and the filter
  useEffect(() => {
    async function getCategories() {
      try {
        const response = await fetch(`${apiUrl}/categories/all`)
        const data = await response.json()
        if (response.ok){
          setCategories(data.data)
        }
    } catch (error) {
        console.log(error)
      }
    }
    getCategories()
  }, [apiUrl])

  const userEmail = getEmail(token)

  const stats = useMemo(() => {
    const kept = promises.filter((p) => p.status === 'kept').length
    const broken = promises.filter((p) => p.status === 'broken').length
    const pending = promises.filter((p) => p.status === 'pending').length
    const overdue = promises.filter((promise) => isOverdue(promise, today)).length
    const decided = kept + broken
    return {
      total: promises.length,
      kept,
      broken,
      pending,
      overdue,
      keepRate: decided ? Math.round((kept / decided) * 100) : null,
    }
  }, [promises, today])

  const upcoming = useMemo(
    () =>
      promises
        .filter((p) => {
          const days = daysUntil(p, today)
          return p.status === 'pending' && days !== null && days >= 0 && days <= 7
        })
        .sort((a, b) => daysUntil(a, today) - daysUntil(b, today))
        .slice(0, 5),
    [promises, today],
  )

  const recentActivity = useMemo(
    () =>
      [...promises]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5),
    [promises],
  )

  const visiblePromises = useMemo(() => {
    const queryTerms = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return promises
      .filter((p) => {
        if (activeTab === 'overdue') return isOverdue(p, today)
        if (activeTab !== 'all') return p.status === activeTab
        return true
      })
      .filter((p) => !categoryFilter || String(p.categoryId) === categoryFilter)
      .filter((p) => {
        if (queryTerms.length === 0) return true
        const searchableText = [
          p.title,
          p.description,
          p.category?.name,
          p.fullName,
          p.phone,
          p.email,
          p.address,
          p.nextOfKin,
          p.status,
          formatDueText(p, today),
        ]
          .filter((value) => value !== null && value !== undefined)
          .map(String)
          .join(' ')
          .toLowerCase()
        return queryTerms.every((term) => searchableText.includes(term))
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [promises, activeTab, search, categoryFilter, today])

  const tabCounts = {
    all: stats.total,
    pending: stats.pending,
    kept: stats.kept,
    broken: stats.broken,
    overdue: stats.overdue,
  }
  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryFilter,
  )

  function replacePromise(updated) {
    setPromises((prev) => {
      const exists = prev.some((p) => p.id === updated.id)
      return exists ? prev.map((p) => (p.id === updated.id ? updated : p)) : [updated, ...prev]
    })
  }

  async function updateStatus(promise, status) {
    setBusyId(promise.id)
    try {
      const response = await fetch(`${apiUrl}/promise/status/${promise.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.error(data?.message || data?.error || `Could not update this promise (${response.status})`)
        return
      }
      if (!data?.promise) {
        toast.error('The server did not return the updated promise. Please refresh and try again.')
        return
      }
      replacePromise(data.promise)
      toast.success(data.message || 'Promise status updated')
                  } catch (error) {
      console.log(error)
      toast.error('Unable to reach the server. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function deletePromise(promise) {
    if (!window.confirm(`Delete "${promise.title}"? This cannot be undone.`)) return

    setBusyId(promise.id)
    try {
      const response = await fetch(`${apiUrl}/promise/delete/${promise.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.error(data?.message || data?.error || `Could not delete this promise (${response.status})`)
        return
      }
      setPromises((prev) => prev.filter((p) => p.id !== promise.id))
      toast.success(data?.message || 'Promise deleted')
    } catch (error) {
      console.log(error)
      toast.error('Unable to reach the server. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  function handleSaved(saved) {
    if (saved) replacePromise(saved)
    else getAllPromises()
    setFormPromise(null)
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-paper">
      {formPromise && (
        <PromiseForm
          promise={formPromise.id ? formPromise : null}
          categories={categories}
          onClose={() => setFormPromise(null)}
          onSaved={handleSaved}
        />
      )}

      {/* Header */}
      <section className="relative overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-0 h-72 w-72 rounded-full bg-accent-600/15 blur-3xl" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-12 lg:px-8">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-brand-200 ring-1 ring-white/15">Welcome back{userEmail && ','}</p>
            <h1 className="mt-3 break-all text-2xl font-bold tracking-tight sm:text-3xl">
              {userEmail || 'My Dashboard'}
            </h1>
            <p className="mt-3 text-sm text-gray-300 sm:text-base">
              {stats.pending > 0 ? (
                <>
                  You have <span className="font-semibold text-white">{stats.pending}</span>{' '}
                  pending {stats.pending === 1 ? 'promise' : 'promises'} to keep.
                </>
              ) : (
                'No pending promises. Make a new one to get started.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormPromise({})}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-500 to-brand-600 px-5 py-3 font-semibold text-white shadow-lg shadow-brand-950/30 ring-1 ring-white/15 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-950/40"
          >
            <FaPlus aria-hidden="true" />
            Make a promise
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total promises"
            value={stats.total}
            icon={FaHandshake}
            tone="bg-brand-100 text-brand-600"
          />
          <StatCard
            label="Kept"
            value={stats.kept}
            icon={FaCircleCheck}
            tone="bg-kept-100 text-kept-600"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={FaHourglassHalf}
            tone="bg-pending-100 text-pending-600"
            hint={stats.overdue > 0 ? `${stats.overdue} overdue` : null}
          />
          <StatCard
            label="Broken"
            value={stats.broken}
            icon={FaCircleXmark}
            tone="bg-broken-100 text-broken-600"
          />
        </section>

        {/* Keep rate */}
        <section className="mt-4 rounded-2xl bg-linear-to-r from-white via-white to-kept-100/40 p-5 shadow-sm ring-1 ring-gray-200/80">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-semibold text-gray-900">Promise keeping rate</h2>
            <span className="text-2xl font-extrabold text-kept-600">
              {stats.keepRate === null ? '—' : `${stats.keepRate}%`}
            </span>
          </div>
          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-valuenow={stats.keepRate ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Promise keeping rate"
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-kept-500 to-brand-500 shadow-[0_0_12px_rgba(20,184,166,0.3)] transition-all duration-500"
              style={{ width: `${stats.keepRate ?? 0}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {stats.keepRate === null
              ? 'Mark a promise as kept or broken to see your rate.'
              : `${stats.kept} kept out of ${stats.kept + stats.broken} completed promises.`}
          </p>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Promise list */}
          <section className="lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">My promises</h2>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative sm:w-52" ref={categoryMenuRef}>
                  <button
                    type="button"
                    aria-label="Filter by category"
                    aria-expanded={isCategoryMenuOpen}
                    aria-controls="category-filter-menu"
                    onClick={() => setIsCategoryMenuOpen((open) => !open)}
                    className={`group flex w-full items-center gap-2 rounded-xl border bg-white px-2.5 py-2.5 text-left shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
                      categoryFilter
                        ? 'border-brand-300 shadow-brand-900/5'
                        : 'border-gray-200 hover:border-brand-200'
                    }`}
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      categoryFilter
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/20'
                        : 'bg-brand-50 text-brand-700 group-hover:bg-brand-100'
                    }`}>
                      <FaTag className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${
                      categoryFilter ? 'text-brand-800' : 'text-gray-700'
                    }`}>
                      {selectedCategory?.name || 'All categories'}
                    </span>
                    <FaChevronDown
                      className={`mr-1 h-3 w-3 shrink-0 text-brand-600 transition-transform duration-200 ${
                        isCategoryMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isCategoryMenuOpen && (
                    <div
                      id="category-filter-menu"
                      role="group"
                      aria-label="Filter promises by category"
                      className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-white/70 bg-white p-1.5 shadow-2xl shadow-ink-900/20 ring-1 ring-gray-200/80"
                    >
                      <p className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                        Filter by category
                      </p>
                      <div className="max-h-72 space-y-0.5 overflow-y-auto">
                        {[
                          { id: '', name: 'All categories' },
                          ...categories,
                        ].map((category) => {
                          const isSelected = String(category.id) === categoryFilter
                          const count = category.id === ''
                            ? promises.length
                            : promises.filter(
                                (promise) => String(promise.categoryId) === String(category.id),
                              ).length
                          return (
                            <button
                              key={category.id || 'all'}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setCategoryFilter(String(category.id))
                                setIsCategoryMenuOpen(false)
                              }}
                              className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                                isSelected
                                  ? 'bg-brand-50 text-brand-800'
                                  : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                isSelected
                                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/20'
                                  : 'bg-gray-100 text-gray-500 group-hover:bg-brand-100 group-hover:text-brand-700'
                              }`}>
                                <FaTag className="h-3 w-3" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                                {category.name}
                              </span>
                              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                isSelected
                                  ? 'bg-brand-100 text-brand-800'
                                  : 'bg-gray-100 text-gray-500'
                              }`}>
                                {count}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div className="relative sm:w-64">
                  <FaMagnifyingGlass
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title, person, status..."
                    aria-label="Search promises"
                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-10 text-sm text-gray-900 shadow-sm placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear promise search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition-colors hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                    >
                      <FaXmark aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            {search.trim() && (
              <p aria-live="polite" className="mt-2 text-xs text-gray-500">
                {visiblePromises.length} matching {visiblePromises.length === 1 ? 'promise' : 'promises'}
              </p>
            )}

            {/* Tabs */}
            <div className="-mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <div className="flex gap-2" role="tablist">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      activeTab === tab.key
                        ? 'bg-linear-to-r from-ink-900 to-ink-700 text-white shadow-md shadow-ink-900/15'
                          : 'bg-white text-gray-600 ring-1 ring-gray-200 transition-all hover:bg-brand-50 hover:text-brand-700'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 text-xs ${
                        activeTab === tab.key ? 'bg-white/20' : 'bg-gray-100'
                      }`}
                    >
                      {tabCounts[tab.key]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {visiblePromises.length === 0 ? (
              <div className="mt-6 rounded-2xl border-2 border-dashed border-brand-200 bg-linear-to-br from-white to-brand-50/50 px-6 py-14 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                  <FaHandshake className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="mt-4 font-semibold text-gray-900">
                  {promises.length === 0 ? 'No promises yet' : 'Nothing to show here'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {promises.length === 0
                    ? 'Promises you make will show up here.'
                    : search.trim()
                      ? `No promises match "${search.trim()}". Try another search or clear the search field.`
                      : 'Try another tab, category or search term.'}
                </p>
                {promises.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setFormPromise({})}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
                  >
                    <FaPlus aria-hidden="true" />
                    Make your first promise
                  </button>
                )}
              </div>
            ) : (
              <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                {visiblePromises.map((promise) => (
                  <PromiseCard
                    key={promise.id}
                    promise={promise}
                    today={today}
                    busy={busyId === promise.id}
                    onStatus={updateStatus}
                    onEdit={setFormPromise}
                    onDelete={deletePromise}
                  />
                ))}
              </ul>
            )}
          </section>

          {/* Sidebar */}
          <aside className="space-y-6">
            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200/80 transition-shadow hover:shadow-lg">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <FaCalendarDays className="text-brand-500" aria-hidden="true" />
                Due soon
              </h2>
              {upcoming.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  No pending promises due today or in the next 7 days.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-gray-100">
                  {upcoming.map((promise) => (
                    <li key={promise.id} className="py-2.5">
                      <p className="truncate text-sm font-medium text-gray-900">{promise.title}</p>
                      <p
                        className={`text-xs ${isOverdue(promise, today) ? 'font-semibold text-broken-600' : 'text-gray-500'}`}
                      >
                        {formatDueText(promise, today)} · to {promise.fullName}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200/80 transition-shadow hover:shadow-lg">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <FaClockRotateLeft className="text-brand-500" aria-hidden="true" />
                Recent activity
              </h2>
              {recentActivity.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">No activity yet.</p>
              ) : (
                <ol className="mt-4 space-y-4 border-l-2 border-gray-100 pl-4">
                  {recentActivity.map((promise) => (
                    <li key={promise.id} className="relative">
                      <span
                        className={`absolute left-[-1.4rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                          promise.status === 'kept'
                            ? 'bg-kept-500'
                            : promise.status === 'broken'
                              ? 'bg-broken-500'
                              : 'bg-pending-400'
                        }`}
                      />
                      <p className="truncate text-sm font-medium text-gray-900">{promise.title}</p>
                      <p className="text-xs text-gray-500">
                        {activityLabel(promise)}{' '}
                        · {new Date(promise.updatedAt).toLocaleDateString()}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default Dashboard
