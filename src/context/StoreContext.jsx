import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { prepareAssets, withAssetUrls } from '../lib/assets.js'
import { DEFAULT_PRODUCTS, PACKAGE_IDS, formatPrice } from '../data/products.js'
import { DEFAULT_PROJECTS } from '../data/projects.js'
import { DEFAULT_CATEGORIES } from '../data/categories.js'
import { DEFAULT_LINKTREE_LINKS } from '../data/linktree.js'
import { DEFAULT_TEMPLATES } from '../data/templates.js'
import {
  DEFAULT_CLIENTS,
  DEFAULT_ORDERS,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
} from '../data/defaults.js'
import { calculateTotals } from '../data/orderTotals.js'

const CART_KEY = 'photobot-cart-v1'

const StoreContext = createContext(null)

function phoneKey(value) {
  return String(value ?? '').replace(/\D/g, '')
}

function clientFromOrder(order) {
  const customer = order?.customer
  if (!customer?.phone || !phoneKey(customer.phone)) return null
  return {
    id: customer.clientId ?? `klien-${phoneKey(customer.phone)}`,
    name: customer.name || 'Pelanggan',
    phone: customer.phone,
    email: customer.email ?? '',
    address: customer.address ?? '',
    notes: customer.notes ?? '',
  }
}

function mapUser(user) {
  if (!user) return null
  const email = String(user.email ?? '').toLowerCase()
  const derived =
    email
      .split('@')[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ') || 'Member'
  return {
    name: user.user_metadata?.name || (email === DEFAULT_PROFILE.email.toLowerCase() ? DEFAULT_PROFILE.name : derived),
    email,
  }
}

function readCart() {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function asList(rows, fallback) {
  return Array.isArray(rows) && rows.length ? rows.map((row) => withAssetUrls(row.data)) : fallback
}

function productPayload(product, index = 0) {
  return {
    id: product.id,
    name: product.name ?? '',
    category: product.category ?? null,
    price: Number(product.price) || 0,
    image: product.image ?? null,
    data: product,
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function categoryPayload(category, index = 0) {
  return {
    id: category.id,
    slug: category.slug ?? category.id,
    label: category.label ?? category.name ?? category.id,
    image: category.image ?? null,
    data: category,
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function projectPayload(project, index = 0) {
  return {
    id: project.id,
    name: project.name ?? '',
    category: project.category ?? null,
    year: project.year ?? null,
    image: project.image ?? null,
    data: project,
    sort_order: index,
    updated_at: new Date().toISOString(),
  }
}

function orderPayload(order) {
  return {
    id: order.id,
    order_date: order.date ?? new Date().toISOString().slice(0, 10),
    status: order.status ?? 'Menunggu',
    total: Number(order.total) || 0,
    customer_phone: order.customer?.phone ?? null,
    data: order,
  }
}

function clientPayload(client) {
  return {
    id: client.id,
    name: client.name ?? 'Pelanggan',
    phone: client.phone ?? null,
    phone_key: phoneKey(client.phone),
    email: client.email ?? null,
    data: client,
    updated_at: new Date().toISOString(),
  }
}

function expensePayload(expense) {
  return {
    id: expense.id,
    expense_date: expense.date ?? null,
    title: expense.title ?? '',
    amount: Number(expense.amount) || 0,
    category: expense.category ?? null,
    data: expense,
    updated_at: new Date().toISOString(),
  }
}

function templatePayload(template) {
  return {
    id: template.id,
    type: template.type,
    title: template.title ?? null,
    is_default: Boolean(template.isDefault),
    data: template,
    updated_at: new Date().toISOString(),
  }
}

function logError(table, error) {
  if (error) console.error(`Supabase: gagal menyimpan ${table}`, error)
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [linktreeLinks, setLinktreeLinks] = useState(DEFAULT_LINKTREE_LINKS)
  const [cart, setCart] = useState(readCart)
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [settings, setSettingsState] = useState(withAssetUrls(DEFAULT_SETTINGS))
  const [orders, setOrders] = useState([])
  const [templates, setTemplates] = useState([])
  const [auth, setAuth] = useState({ user: null })
  const [clients, setClients] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)

  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // Public catalog is readable without a session; admin data is loaded on auth.
  const applySession = useCallback(async (session) => {
    setAuth({ user: mapUser(session?.user) })

    if (!session) {
      setOrders([])
      setClients([])
      setExpenses([])
      setTemplates([])
      setSettingsState(withAssetUrls(DEFAULT_SETTINGS))
      setProfile(DEFAULT_PROFILE)
      return
    }

    const userId = session.user.id
    const [orderRes, clientRes, expenseRes, templateRes, settingsRes, profileRes, linktreeRes] =
      await Promise.all([
        supabase.from('orders').select('data').order('created_at', { ascending: false }),
        supabase.from('clients').select('data').order('name'),
        supabase.from('expenses').select('data').order('expense_date', { ascending: false }),
        supabase.from('templates').select('data').order('type'),
        supabase.from('app_settings').select('data').eq('id', 1).maybeSingle(),
        supabase.from('profiles').select('data').eq('id', userId).maybeSingle(),
        supabase.from('linktree_links').select('*').order('sort_order').order('id'),
      ])

    const privateTables = [
      ['orders', orderRes, setOrders, []],
      ['clients', clientRes, setClients, []],
      ['expenses', expenseRes, setExpenses, []],
      ['templates', templateRes, setTemplates, DEFAULT_TEMPLATES],
    ]
    privateTables.forEach(([table, result, setter, fallback]) => {
      if (result.error) logError(table, result.error)
      else setter(asList(result.data, fallback))
    })

    if (settingsRes.error) logError('app_settings', settingsRes.error)
    else if (settingsRes.data) {
      setSettingsState(withAssetUrls(settingsRes.data.data ?? DEFAULT_SETTINGS))
    }

    if (linktreeRes.error) logError('linktree_links', linktreeRes.error)
    else setLinktreeLinks(linktreeRes.data ?? [])

    if (profileRes.error) logError('profiles', profileRes.error)
    else if (profileRes.data?.data) setProfile(profileRes.data.data)
    else {
      const user = mapUser(session.user)
      setProfile({
        name: user?.name ?? DEFAULT_PROFILE.name,
        email: user?.email ?? DEFAULT_PROFILE.email,
        joinedAt: new Date().toISOString().slice(0, 10),
      })
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadAll() {
      const [productRes, categoryRes, projectRes, linktreeRes] = await Promise.all([
        supabase.from('products').select('data').order('sort_order'),
        supabase.from('categories').select('data').order('sort_order'),
        supabase.from('projects').select('data').order('sort_order'),
        supabase.from('linktree_links').select('*').order('sort_order').order('id'),
      ])

      if (active) {
        if (productRes.error) logError('products', productRes.error)
        if (categoryRes.error) logError('categories', categoryRes.error)
        if (projectRes.error) logError('projects', projectRes.error)
        if (linktreeRes.error) {
          logError('linktree_links', linktreeRes.error)
          setLinktreeLinks(DEFAULT_LINKTREE_LINKS)
        } else {
          setLinktreeLinks(linktreeRes.data ?? [])
        }
        setProducts(asList(productRes.data, DEFAULT_PRODUCTS))
        setCategories(asList(categoryRes.data, DEFAULT_CATEGORIES))
        setProjects(asList(projectRes.data, DEFAULT_PROJECTS))
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (active) {
        await applySession(session)
        setLoading(false)
      }
    }

    loadAll().catch((error) => {
      console.error('Supabase: gagal memuat data awal', error)
      if (active) setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session).catch((error) => console.error('Supabase: auth change', error))
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [applySession])

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* penyimpanan penuh/di-nonaktifkan — abaikan */
    }
  }, [cart])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.darkMode ? 'dark' : 'light'
  }, [settings.darkMode])

  // Cart stays in the browser: it is an ephemeral draft, not business data.
  const addToCart = useCallback((productId, options = {}) => {
    const { color, capacity, qty = 1 } = options
    setCart((prev) => {
      const key = (item) => `${item.productId}|${item.color ?? ''}|${item.capacity ?? ''}`
      const next = [...prev]
      const index = next.findIndex((item) => key(item) === `${productId}|${color ?? ''}|${capacity ?? ''}`)
      if (index >= 0) next[index] = { ...next[index], qty: next[index].qty + qty }
      else next.push({ productId, color, capacity, qty })
      return next
    })
  }, [])

  const updateQty = useCallback((productId, options, qty) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId &&
          (item.color ?? '') === (options.color ?? '') &&
          (item.capacity ?? '') === (options.capacity ?? '')
            ? { ...item, qty: Math.max(0, qty) }
            : item,
        )
        .filter((item) => item.qty > 0),
    )
  }, [])

  const removeFromCart = useCallback((productId, options = {}) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            (item.color ?? '') === (options.color ?? '') &&
            (item.capacity ?? '') === (options.capacity ?? '')
          ),
      ),
    )
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const saveProduct = useCallback(
    async (product) => {
      const next = await prepareAssets(product, 'products')
      const index = products.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('products')
        .upsert(productPayload(next, index >= 0 ? index : products.length))
      logError('products', error)
      if (error) return
      setProducts((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [...prev, next],
      )
    },
    [products],
  )

  const deleteProduct = useCallback(
    async (id) => {
      const { error } = await supabase.from('products').delete().eq('id', id)
      logError('products', error)
      if (error) return
      setProducts((prev) => prev.filter((item) => item.id !== id))
      setCart((prev) => prev.filter((item) => item.productId !== id))
    },
    [],
  )

  const saveCategory = useCallback(
    async (category) => {
      const next = await prepareAssets(category, 'categories')
      const index = categories.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('categories')
        .upsert(categoryPayload(next, index >= 0 ? index : categories.length))
      logError('categories', error)
      if (error) return
      setCategories((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [...prev, next],
      )
    },
    [categories],
  )

  const deleteCategory = useCallback(async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    logError('categories', error)
    if (error) return
    setCategories((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveProject = useCallback(
    async (project) => {
      const next = await prepareAssets(project, 'projects')
      const index = projects.findIndex((item) => item.id === next.id)
      const { error } = await supabase
        .from('projects')
        .upsert(projectPayload(next, index >= 0 ? index : projects.length))
      logError('projects', error)
      if (error) return
      setProjects((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [projects],
  )

  const deleteProject = useCallback(async (id) => {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    logError('projects', error)
    if (error) return
    setProjects((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveOrder = useCallback(
    async (order) => {
      const next = await prepareAssets(order, 'orders')
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      logError('orders', error)
      if (error) return

      const client = clientFromOrder(next)
      if (client) {
        const preparedClient = await prepareAssets(client, 'clients')
        const { error: clientError } = await supabase
          .from('clients')
          .upsert(clientPayload(preparedClient), { onConflict: 'id' })
        logError('clients', clientError)
        if (!clientError) {
          setClients((prev) =>
            prev.some(
              (item) =>
                item.id === client.id ||
                (phoneKey(item.phone) && phoneKey(item.phone) === phoneKey(client.phone)),
            )
              ? prev
              : [preparedClient, ...prev],
          )
        }
      }

      setOrders((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [],
  )

  const deleteOrder = useCallback(async (id) => {
    const { error } = await supabase.from('orders').delete().eq('id', id)
    logError('orders', error)
    if (error) return
    setOrders((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const setOrderStatus = useCallback(
    async (id, status, by, reason) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return
      const entry = {
        status,
        at: new Date().toISOString(),
        by: by || 'Admin',
        ...(reason ? { reason } : {}),
      }
      const next = {
        ...current,
        status,
        statusLog: [...(current.statusLog ?? []), entry],
      }
      const { error } = await supabase.from('orders').upsert(orderPayload(next))
      logError('orders', error)
      if (error) return
      setOrders((prev) => prev.map((order) => (order.id === id ? next : order)))
    },
    [orders],
  )

  const settleOrder = useCallback(
    async (id, settlement, by) => {
      const current = orders.find((order) => order.id === id)
      if (!current) return false

      const originalRemaining = Number(
        current.totals?.remaining ?? current.total - (current.totals?.dp ?? current.total * 0.3),
      )
      const settlementAmount = Number(settlement.amount) || 0
      const nextRemaining = Math.max(0, originalRemaining - settlementAmount)

      const prepared = await prepareAssets(
        {
          ...current,
          settlement: {
            amount: Math.max(0, Number(settlement.amount) || 0),
            date: settlement.date || new Date().toISOString().slice(0, 10),
            proof: settlement.proof || null,
          },
          totals: {
            ...(current.totals ?? {}),
            total: current.total,
            dp: Number(current.totals?.dp ?? current.total * 0.3),
            remaining: nextRemaining,
          },
          status: nextRemaining === 0 ? 'Selesai' : 'Disetujui',
          statusLog: [
            ...(current.statusLog ?? []),
            {
              status: nextRemaining === 0 ? 'Selesai' : 'Disetujui',
              at: new Date().toISOString(),
              by: by || 'Admin',
              reason: 'Pelunasan dan bukti transfer dicatat',
            },
          ],
        },
        'orders',
      )

      const { error } = await supabase.from('orders').upsert(orderPayload(prepared))
      logError('orders', error)
      if (error) return false

      setOrders((prev) => prev.map((order) => (order.id === id ? prepared : order)))
      return true
    },
    [orders],
  )

  const saveTemplate = useCallback(
    async (template) => {
      const next = await prepareAssets(template, 'templates')
      const cleared = next.isDefault
        ? templates.map((item) => (item.type === next.type ? { ...item, isDefault: false } : item))
        : templates
      const list = cleared.some((item) => item.id === next.id)
        ? cleared.map((item) => (item.id === next.id ? { ...item, ...next } : item))
        : [next, ...cleared]
      const changed = list.filter(
        (item) => item.id === next.id || (cleared.some((old) => old.id === item.id && old.isDefault) && !item.isDefault),
      )
      const { error } = await supabase.from('templates').upsert(changed.map(templatePayload))
      logError('templates', error)
      if (error) return
      setTemplates(list)
    },
    [templates],
  )

  const deleteTemplate = useCallback(async (id) => {
    const { error } = await supabase.from('templates').delete().eq('id', id)
    logError('templates', error)
    if (error) return
    setTemplates((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveClient = useCallback(
    async (client) => {
      const next = await prepareAssets(client, 'clients')
      const { error } = await supabase.from('clients').upsert(clientPayload(next))
      logError('clients', error)
      if (error) return
      setClients((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [],
  )

  const deleteClient = useCallback(async (id) => {
    const { error } = await supabase.from('clients').delete().eq('id', id)
    logError('clients', error)
    if (error) return
    setClients((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveExpense = useCallback(
    async (expense) => {
      const next = await prepareAssets(expense, 'expenses')
      const { error } = await supabase.from('expenses').upsert(expensePayload(next))
      logError('expenses', error)
      if (error) return
      setExpenses((prev) =>
        prev.some((item) => item.id === next.id)
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [next, ...prev],
      )
    },
    [],
  )

  const deleteExpense = useCallback(async (id) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    logError('expenses', error)
    if (error) return
    setExpenses((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveProfile = useCallback(
    async (draft) => {
      const next = await prepareAssets(draft, 'profiles')
      setProfile(next)
      const user = supabase.auth.getUser ? (await supabase.auth.getUser()).data.user : null
      setAuth((prev) =>
        prev.user ? { ...prev, user: { ...prev.user, name: next.name, email: next.email } } : prev,
      )

      if (!user) return
      const { error } = await supabase
        .from('profiles')
        .update({
          name: next.name ?? null,
          email: next.email ?? user.email,
          data: next,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
      logError('profiles', error)
      if (next.name) {
        const { error: authError } = await supabase.auth.updateUser({
          data: { name: next.name },
        })
        if (authError) console.error('Supabase: gagal memperbarui nama pengguna', authError)
      }
    },
    [],
  )

  const setSettings = useCallback((updater) => {
    const next =
      typeof updater === 'function' ? updater(settingsRef.current) : { ...settingsRef.current, ...updater }
    settingsRef.current = next
    setSettingsState(next)
    supabase
      .from('app_settings')
      .upsert({ id: 1, data: next, updated_at: new Date().toISOString() })
      .then(({ error }) => logError('app_settings', error))
  }, [])

  // Hero beranda disimpan terpisah agar gambar berbasis data URL diunggah
  // dulu ke Storage sebelum baris app_settings diperbarui.
  const saveHeroSlides = useCallback(async (slides) => {
    const prepared = await prepareAssets(slides ?? [], 'hero')
    const next = { ...settingsRef.current, heroSlides: prepared }
    settingsRef.current = next
    setSettingsState(next)
    const { error } = await supabase
      .from('app_settings')
      .upsert({ id: 1, data: next, updated_at: new Date().toISOString() })
    logError('app_settings', error)
    return !error
  }, [])

  const saveLinktreeLink = useCallback(async (link) => {
    const payload = {
      title: String(link.title ?? '').trim(),
      url: String(link.url ?? '').trim(),
      description: String(link.description ?? '').trim(),
      is_active: Boolean(link.is_active),
      sort_order: Math.max(0, Number(link.sort_order) || 0),
      updated_at: new Date().toISOString(),
    }
    const request = link.id
      ? supabase.from('linktree_links').update(payload).eq('id', link.id)
      : supabase.from('linktree_links').insert(payload)
    const { data, error } = await request.select('*').single()
    if (error) {
      logError('linktree_links', error)
      throw error
    }
    setLinktreeLinks((prev) =>
      [...prev.filter((item) => item.id !== data.id), data].sort(
        (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
      ),
    )
    return data
  }, [])

  const deleteLinktreeLink = useCallback(async (id) => {
    const { error } = await supabase.from('linktree_links').delete().eq('id', id)
    if (error) {
      logError('linktree_links', error)
      throw error
    }
    setLinktreeLinks((prev) => prev.filter((link) => link.id !== id))
  }, [])

  const resetAll = useCallback(async () => {
    const clears = await Promise.all([
      supabase.from('products').delete().neq('id', ''),
      supabase.from('categories').delete().neq('id', ''),
      supabase.from('projects').delete().neq('id', ''),
      supabase.from('orders').delete().neq('id', ''),
      supabase.from('clients').delete().neq('id', ''),
      supabase.from('expenses').delete().neq('id', ''),
      supabase.from('templates').delete().neq('id', ''),
      supabase.from('app_settings').delete().eq('id', 1),
    ])
    clears.forEach(({ error }, index) => logError(['products', 'categories', 'projects', 'orders', 'clients', 'expenses', 'templates', 'app_settings'][index], error))

    const seeds = await Promise.all([
      supabase.from('products').insert(DEFAULT_PRODUCTS.map((item, index) => productPayload(item, index))),
      supabase.from('categories').insert(DEFAULT_CATEGORIES.map((item, index) => categoryPayload(item, index))),
      supabase.from('projects').insert(DEFAULT_PROJECTS.map((item, index) => projectPayload(item, index))),
      supabase.from('orders').insert(DEFAULT_ORDERS.map(orderPayload)),
      supabase.from('clients').insert(DEFAULT_CLIENTS.map(clientPayload)),
      supabase.from('templates').insert(DEFAULT_TEMPLATES.map(templatePayload)),
      supabase.from('app_settings').insert({ id: 1, data: DEFAULT_SETTINGS }),
    ])
    seeds.forEach(({ error }, index) => logError(['products', 'categories', 'projects', 'orders', 'clients', 'templates', 'app_settings'][index], error))

    setProducts(DEFAULT_PRODUCTS)
    setCategories(DEFAULT_CATEGORIES)
    setProjects(DEFAULT_PROJECTS)
    setOrders(DEFAULT_ORDERS)
    setClients(DEFAULT_CLIENTS)
    setTemplates(DEFAULT_TEMPLATES)
    setExpenses([])
    setCart([])
    setProfile(DEFAULT_PROFILE)
    settingsRef.current = withAssetUrls(DEFAULT_SETTINGS)
    setSettingsState(withAssetUrls(DEFAULT_SETTINGS))
    setAuth((prev) =>
      prev.user ? { ...prev, user: { name: DEFAULT_PROFILE.name, email: prev.user.email } } : prev,
    )
  }, [])

  const placeOrder = useCallback(
    ({ lines, addOns = [], total, proof, customer }) => {
      let id = 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
      while (orders.some((order) => order.id === id)) {
        id = 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
      }
      const order = {
        id,
        date: new Date().toISOString().slice(0, 10),
        status: 'Menunggu',
        total,
        items: [
          ...lines.map(
            (line) =>
              `${line.name}${line.color ? ` · ${line.color}` : ''}${line.capacity ? ` · ${line.capacity}` : ''}`,
          ),
          ...addOns.map(
            (addOn) =>
              `${addOn.label} × ${addOn.qty} (${formatPrice(addOn.lineTotal ?? addOn.price * addOn.qty)})`,
          ),
        ],
        addOns,
        totals: calculateTotals(lines, addOns ?? []),
        note: '',
        proof: proof ?? null,
        customer: customer ?? null,
      }
      const client = clientFromOrder(order)

      ;(async () => {
        const preparedOrder = await prepareAssets(order, 'orders')
        const { error } = await supabase
          .from('orders')
          .insert(orderPayload(preparedOrder), { onConflict: 'id', ignoreDuplicates: true })
        logError('orders', error)
        if (client) {
          const preparedClient = await prepareAssets(client, 'clients')
          const { error: clientError } = await supabase
            .from('clients')
            .insert(clientPayload(preparedClient), { onConflict: 'id', ignoreDuplicates: true })
          logError('clients', clientError)
        }
      })().catch((error) => console.error('Supabase: gagal mengirim pesanan', error))

      setOrders((prev) => [order, ...prev])
      if (client) {
        setClients((prev) =>
          prev.some(
            (item) =>
              item.id === client.id ||
              (phoneKey(item.phone) && phoneKey(item.phone) === phoneKey(client.phone)),
          )
            ? prev
            : [client, ...prev],
        )
      }
      return order
    },
    [orders],
  )

  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    const user = mapUser(data.user)
    setAuth({ user })
    return user
  }, [])

  const signUp = useCallback(async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    if (error) throw error
    if (data.session) setAuth({ user: mapUser(data.session.user) })
    return data
  }, [])

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Supabase: gagal keluar', error)
    setAuth({ user: null })
  }, [])

  const cartLines = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId)
          if (!product) return null
          return {
            ...item,
            name: product.name,
            price: product.price,
            currency: product.currency,
            image: product.image,
            lineTotal: product.price * item.qty,
          }
        })
        .filter(Boolean),
    [cart, products],
  )

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])
  const cartSubtotal = useMemo(() => cartLines.reduce((sum, line) => sum + line.lineTotal, 0), [cartLines])

  const value = {
    products,
    categories,
    projects,
    linktreeLinks,
    cart,
    cartLines,
    cartCount,
    cartSubtotal,
    profile,
    settings,
    orders,
    templates,
    auth,
    clients,
    expenses,
    loading,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveProject,
    deleteProject,
    saveOrder,
    deleteOrder,
    setOrderStatus,
    settleOrder,
    saveTemplate,
    deleteTemplate,
    saveClient,
    deleteClient,
    saveExpense,
    deleteExpense,
    resetAll,
    placeOrder,
    login,
    signUp,
    logout,
    setProfile: saveProfile,
    setSettings,
    saveHeroSlides,
    saveLinktreeLink,
    deleteLinktreeLink,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return context
}
