import { createClient } from '@supabase/supabase-js'
import { DEFAULT_LINKTREE_LINKS } from '../data/linktree.js'
import { DEFAULT_TEMPLATES } from '../data/templates.js'
import {
  DEFAULT_CLIENTS,
  DEFAULT_ORDERS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
} from '../data/defaults.js'

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const MOCK_DB_KEY = 'photobot-mock-db-v1'
const MOCK_SESSION_KEY = 'photobot-mock-session-v1'

function createInitialDb() {
  return {
    products: [],
    categories: [],
    projects: [],
    linktree_links: DEFAULT_LINKTREE_LINKS.map((item) => ({ ...item })),
    orders: DEFAULT_ORDERS.map((order) => ({
      id: order.id,
      order_date: order.date ?? new Date().toISOString().slice(0, 10),
      status: order.status ?? 'Menunggu',
      total: Number(order.total) || 0,
      customer_phone: order.customer?.phone ?? null,
      data: order,
      created_at: new Date().toISOString(),
    })),
    clients: DEFAULT_CLIENTS.map((client) => ({
      id: client.id,
      name: client.name ?? 'Pelanggan',
      phone: client.phone ?? null,
      phone_key: String(client.phone ?? '').replace(/\D/g, ''),
      email: client.email ?? null,
      data: client,
      updated_at: new Date().toISOString(),
    })),
    expenses: [],
    templates: DEFAULT_TEMPLATES.map((template) => ({
      id: template.id,
      type: template.type,
      title: template.title ?? null,
      is_default: Boolean(template.isDefault),
      data: template,
      updated_at: new Date().toISOString(),
    })),
    app_settings: [{ id: 1, data: DEFAULT_SETTINGS, updated_at: new Date().toISOString() }],
    profiles: [],
    wedding_event_pages: [],
  }
}

function createMockSupabase() {
  console.warn('[AI Studio] Supabase env vars not configured — using in-memory/localStorage mock')

  let db
  try {
    const raw = window.localStorage.getItem(MOCK_DB_KEY)
    db = raw ? { ...createInitialDb(), ...JSON.parse(raw) } : createInitialDb()
  } catch {
    db = createInitialDb()
  }

  let session = null
  try {
    const rawSession = window.localStorage.getItem(MOCK_SESSION_KEY)
    session = rawSession ? JSON.parse(rawSession) : null
  } catch {
    session = null
  }

  const authListeners = new Set()
  const blobUrls = new Map()

  function persistDb() {
    try {
      window.localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db))
    } catch {
      /* ignore storage quota errors */
    }
  }

  function persistSession(nextSession) {
    session = nextSession
    try {
      if (nextSession) window.localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(nextSession))
      else window.localStorage.removeItem(MOCK_SESSION_KEY)
    } catch {
      /* ignore storage errors */
    }
  }

  function notifyAuth(event, nextSession) {
    authListeners.forEach((cb) => {
      try {
        cb(event, nextSession)
      } catch (err) {
        console.error('Mock auth listener error', err)
      }
    })
  }

  function projectColumns(row, columns) {
    if (!row || !columns || columns === '*') return row
    const cols = columns
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
    const out = {}
    cols.forEach((col) => {
      if (col in row) out[col] = row[col]
    })
    return out
  }

  function createQuery(table) {
    if (!db[table]) db[table] = []

    const state = {
      op: 'select',
      columns: '*',
      payload: null,
      options: {},
      filters: [],
      orders: [],
      expectSingle: false,
      expectMaybeSingle: false,
      returnSelect: false,
    }

    function applyFilters(rows) {
      return rows.filter((row) =>
        state.filters.every(({ type, col, val }) => {
          if (type === 'eq') return row?.[col] === val
          if (type === 'neq') return row?.[col] !== val
          return true
        }),
      )
    }

    function applyOrders(rows) {
      if (!state.orders.length) return rows
      return [...rows].sort((a, b) => {
        for (const { col, ascending } of state.orders) {
          const av = a?.[col]
          const bv = b?.[col]
          if (av === bv) continue
          if (av == null) return ascending ? 1 : -1
          if (bv == null) return ascending ? -1 : 1
          const cmp = av < bv ? -1 : 1
          return ascending ? cmp : -cmp
        }
        return 0
      })
    }

    function execute() {
      const rows = db[table] || []

      if (state.op === 'select') {
        const filtered = applyOrders(applyFilters(rows)).map((r) =>
          projectColumns(r, state.columns),
        )
        if (state.expectSingle) {
          if (!filtered.length) return { data: null, error: { message: 'Row not found' } }
          return { data: filtered[0], error: null }
        }
        if (state.expectMaybeSingle) {
          return { data: filtered[0] ?? null, error: null }
        }
        return { data: filtered, error: null }
      }

      if (state.op === 'insert' || state.op === 'upsert') {
        const items = Array.isArray(state.payload) ? state.payload : [state.payload]
        const saved = []
        items.forEach((rawItem) => {
          const item = {
            id: rawItem.id ?? crypto.randomUUID(),
            created_at: rawItem.created_at ?? new Date().toISOString(),
            ...rawItem,
          }
          const conflictKey = state.options?.onConflict || 'id'
          const idx = rows.findIndex((r) => r?.[conflictKey] === item[conflictKey])
          if (idx >= 0) {
            if (state.op === 'insert' && state.options?.ignoreDuplicates) {
              saved.push(rows[idx])
            } else {
              rows[idx] = { ...rows[idx], ...item }
              saved.push(rows[idx])
            }
          } else {
            rows.push(item)
            saved.push(item)
          }
        })
        persistDb()
        if (state.returnSelect) {
          const projected = saved.map((r) => projectColumns(r, state.columns))
          if (state.expectSingle) return { data: projected[0] ?? null, error: null }
          if (state.expectMaybeSingle) return { data: projected[0] ?? null, error: null }
          return { data: projected, error: null }
        }
        return { data: saved, error: null }
      }

      if (state.op === 'update') {
        const matching = applyFilters(rows)
        const updated = []
        matching.forEach((row) => {
          Object.assign(row, state.payload)
          updated.push(row)
        })
        persistDb()
        if (state.returnSelect) {
          const projected = updated.map((r) => projectColumns(r, state.columns))
          if (state.expectSingle) return { data: projected[0] ?? null, error: null }
          if (state.expectMaybeSingle) return { data: projected[0] ?? null, error: null }
          return { data: projected, error: null }
        }
        return { data: updated, error: null }
      }

      if (state.op === 'delete') {
        const toDelete = new Set(applyFilters(rows))
        const deleted = rows.filter((r) => toDelete.has(r))
        db[table] = rows.filter((r) => !toDelete.has(r))
        persistDb()
        if (state.returnSelect) {
          const projected = deleted.map((r) => projectColumns(r, state.columns))
          if (state.expectSingle) return { data: projected[0] ?? null, error: null }
          if (state.expectMaybeSingle) return { data: projected[0] ?? null, error: null }
          return { data: projected, error: null }
        }
        return { data: deleted, error: null }
      }

      return { data: null, error: null }
    }

    const builder = {
      select(columns = '*') {
        if (state.op === 'select') {
          state.columns = columns
        } else {
          state.returnSelect = true
          state.columns = columns
        }
        return builder
      },
      insert(payload, options = {}) {
        state.op = 'insert'
        state.payload = payload
        state.options = options
        return builder
      },
      upsert(payload, options = {}) {
        state.op = 'upsert'
        state.payload = payload
        state.options = options
        return builder
      },
      update(payload) {
        state.op = 'update'
        state.payload = payload
        return builder
      },
      delete() {
        state.op = 'delete'
        return builder
      },
      eq(col, val) {
        state.filters.push({ type: 'eq', col, val })
        return builder
      },
      neq(col, val) {
        state.filters.push({ type: 'neq', col, val })
        return builder
      },
      order(col, { ascending = true } = {}) {
        state.orders.push({ col, ascending })
        return builder
      },
      single() {
        state.expectSingle = true
        return builder
      },
      maybeSingle() {
        state.expectMaybeSingle = true
        return builder
      },
      then(resolve, reject) {
        return Promise.resolve().then(execute).then(resolve, reject)
      },
      catch(reject) {
        return Promise.resolve().then(execute).catch(reject)
      },
    }

    return builder
  }

  return {
    from(table) {
      return createQuery(table)
    },
    auth: {
      async getSession() {
        return { data: { session }, error: null }
      },
      async getUser() {
        return { data: { user: session?.user ?? null }, error: null }
      },
      onAuthStateChange(callback) {
        authListeners.add(callback)
        return {
          data: {
            subscription: {
              unsubscribe() {
                authListeners.delete(callback)
              },
            },
          },
        }
      },
      async signInWithPassword({ email }) {
        const normalizedEmail = String(email || DEFAULT_PROFILE.email).trim().toLowerCase()
        const user = {
          id: 'mock-admin-id',
          email: normalizedEmail,
          user_metadata: {
            name:
              normalizedEmail === DEFAULT_PROFILE.email.toLowerCase()
                ? DEFAULT_PROFILE.name
                : normalizedEmail.split('@')[0],
          },
        }
        const nextSession = { user, access_token: 'mock-token' }
        persistSession(nextSession)
        notifyAuth('SIGNED_IN', nextSession)
        return { data: { user, session: nextSession }, error: null }
      },
      async signUp({ email, options }) {
        const normalizedEmail = String(email || '').trim().toLowerCase()
        const user = {
          id: crypto.randomUUID(),
          email: normalizedEmail,
          user_metadata: { name: options?.data?.name || 'Admin' },
        }
        return { data: { user, session: null }, error: null }
      },
      async updateUser({ data }) {
        if (session?.user) {
          session = {
            ...session,
            user: {
              ...session.user,
              user_metadata: { ...session.user.user_metadata, ...data },
            },
          }
          persistSession(session)
        }
        return { data: { user: session?.user ?? null }, error: null }
      },
      async signOut() {
        persistSession(null)
        notifyAuth('SIGNED_OUT', null)
        return { error: null }
      },
    },
    storage: {
      from() {
        return {
          async upload(path, blobOrFile) {
            try {
              const url = URL.createObjectURL(blobOrFile)
              blobUrls.set(path, url)
            } catch {
              /* ignore if object URL cannot be created */
            }
            return { data: { path }, error: null }
          },
          getPublicUrl(path) {
            return {
              data: {
                publicUrl: blobUrls.get(path) || `/${path}`,
              },
            }
          },
        }
      },
    },
  }
}

export const supabaseUrl = envUrl || ''
export const supabase =
  envUrl && envKey ? createClient(envUrl, envKey) : createMockSupabase()
