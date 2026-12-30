import { authUser, getDb, mockError, nextId, ok, paginate, requireAuth, round2, sanitizeUser, saveDb } from './db'

function body(config) {
  if (!config.data) return {}
  if (typeof config.data === 'string') {
    try { return JSON.parse(config.data) } catch { return {} }
  }
  return config.data
}

function param(params, ...names) {
  for (const name of names) {
    if (params && params[name] !== undefined && params[name] !== '') return params[name]
  }
  return undefined
}

function sortItems(items, sort) {
  const list = [...items]
  switch (sort) {
    case 'price-asc': return list.sort((a, b) => a.price - b.price)
    case 'price-desc': return list.sort((a, b) => b.price - a.price)
    case 'rating': return list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    case 'newest': return list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    case 'popular': return list.sort((a, b) => (b.sold || 0) - (a.sold || 0))
    default: return list
  }
}

function filterProducts(products, params = {}) {
  let items = products.filter((p) => !params.includeInactive || p.status === 'active')
  const category = param(params, 'category', 'categorySlug')
  if (category && category !== 'all') {
    items = items.filter((p) => p.categorySlug === category || p.category.toLowerCase() === String(category).toLowerCase())
  }
  const q = param(params, 'q', 'search')
  if (q) {
    const needle = String(q).toLowerCase()
    items = items.filter((p) =>
      [p.name, p.category, p.description, p.sellerName, p.brand].some((v) => String(v || '').toLowerCase().includes(needle))
    )
  }
  const min = Number(param(params, 'minPrice'))
  const max = Number(param(params, 'maxPrice'))
  if (!Number.isNaN(min) && params.minPrice !== undefined) items = items.filter((p) => p.price >= min)
  if (!Number.isNaN(max) && params.maxPrice !== undefined) items = items.filter((p) => p.price <= max)
  if (param(params, 'sellerId')) items = items.filter((p) => p.sellerId === Number(params.sellerId))
  if (param(params, 'featured') === 'true' || param(params, 'featured') === true) items = items.filter((p) => p.featured)
  if (param(params, 'bestSeller') === 'true' || param(params, 'bestSeller') === true) items = items.filter((p) => p.bestSeller)
  if (param(params, 'onSale') === 'true' || param(params, 'onSale') === true) items = items.filter((p) => p.onSale)
  if (param(params, 'isNew') === 'true' || param(params, 'isNew') === true) items = items.filter((p) => p.isNew)
  return sortItems(items, param(params, 'sort'))
}

function sellerProductScope(db, user) {
  const storeIds = db.users.filter((u) => u.role === 'seller').map((u) => u.id)
  const sellerId = user?.role === 'seller' ? user.id : 2
  return db.products.filter((p) => p.sellerId === sellerId || (sellerId === 2 && !storeIds.includes(p.sellerId)))
}

function sellerOrderScope(db, user) {
  const sellerId = user?.role === 'seller' ? user.id : 2
  return db.orders.filter((o) => o.items.some((i) => {
    const product = db.products.find((p) => p.id === i.productId)
    return i.sellerId === sellerId || product?.sellerId === sellerId
  }))
}

function enrichOrder(db, order) {
  return {
    ...order,
    statusHistory: order.statusHistory || [
      { status: order.status, note: 'Order placed', date: order.createdAt },
    ],
  }
}

function productSummary(p) {
  return { id: p.id, name: p.name, price: p.price, image: p.image, category: p.category, sellerId: p.sellerId }
}

export async function mockAdapter(config) {
  const db = getDb()
  const method = (config.method || 'get').toUpperCase()
  const rawUrl = (config.url || '').split('?')[0]
  const url = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`
  const params = config.params || {}
  const payload = body(config)
  const today = new Date().toISOString()

  // ---------------- AUTH ----------------
  if (url === '/auth/login' && method === 'POST') {
    const identifier = String(payload.email || payload.phone || '').trim().toLowerCase()
    const user = db.users.find((u) => u.email.toLowerCase() === identifier || u.phone.replace(/\s/g, '') === identifier.replace(/\s/g, ''))
    if (!user || user.password !== payload.password) throw mockError(401, 'Invalid email/phone or password')
    if (user.status === 'suspended') throw mockError(403, 'Your account has been suspended. Please contact support.')
    const token = `mock-token-${user.id}-${Date.now()}`
    return ok({ user: sanitizeUser(user), token }, config)
  }

  if (url === '/auth/google' && method === 'POST') {
    const email = String(payload.email || 'customer@duhahe.online').trim().toLowerCase()
    let user = db.users.find((u) => u.email.toLowerCase() === email)
    if (!user) {
      const name = payload.name || 'Google User'
      user = {
        id: nextId(db, 'user'),
        name,
        full_name: name,
        email,
        phone: '',
        password: `google-${Date.now()}`,
        role: 'customer',
        status: 'active',
        createdAt: today.slice(0, 10),
      }
      db.users.push(user)
      saveDb(db)
    }
    if (user.status === 'suspended') throw mockError(403, 'Your account has been suspended. Please contact support.')
    const token = `mock-token-${user.id}-${Date.now()}`
    return ok({ user: sanitizeUser(user), token }, config)
  }

  if (url === '/auth/register' && method === 'POST') {
    const email = String(payload.email || '').trim().toLowerCase()
    if (!email || !payload.password) throw mockError(422, 'Email and password are required')
    if (db.users.some((u) => u.email.toLowerCase() === email)) throw mockError(409, 'An account with this email already exists')
    const user = {
      id: nextId(db, 'user'),
      name: payload.full_name || payload.name || email.split('@')[0],
      full_name: payload.full_name || payload.name || email.split('@')[0],
      email,
      phone: payload.phone || '',
      password: payload.password,
      role: payload.role === 'seller' ? 'seller' : 'customer',
      status: 'active',
      createdAt: today.slice(0, 10),
    }
    db.users.push(user)
    saveDb(db)
    const token = `mock-token-${user.id}-${Date.now()}`
    return ok({ user: sanitizeUser(user), token }, config, 201)
  }

  if (url === '/auth/logout' && method === 'POST') return ok({ message: 'Logged out' }, config)

  if (url === '/auth/forgot-password' && method === 'POST') {
    const user = db.users.find((u) => u.email.toLowerCase() === String(payload.email || '').toLowerCase())
    if (!user) throw mockError(404, 'No account found with that email address')
    const token = `reset-${user.id}-${Date.now()}`
    db.passwordResets = (db.passwordResets || []).filter((r) => r.email !== user.email)
    db.passwordResets.push({ email: user.email, token, expiresAt: Date.now() + 3600000 })
    saveDb(db)
    return ok({ message: 'Password reset link sent', resetToken: token }, config)
  }

  if (url === '/auth/reset-password' && method === 'POST') {
    const record = (db.passwordResets || []).find((r) => r.token === payload.token)
    if (!record || record.expiresAt < Date.now()) throw mockError(400, 'Invalid or expired reset token')
    const user = db.users.find((u) => u.email === record.email)
    if (!user) throw mockError(404, 'Account not found')
    user.password = payload.password
    db.passwordResets = db.passwordResets.filter((r) => r.token !== payload.token)
    saveDb(db)
    return ok({ message: 'Password updated successfully' }, config)
  }

  if (url === '/auth/profile' && method === 'GET') {
    const user = requireAuth(config, db)
    return ok(sanitizeUser(user), config)
  }

  if (url === '/auth/profile' && method === 'PUT') {
    const user = requireAuth(config, db)
    if (payload.name || payload.full_name) user.name = payload.name || payload.full_name
    user.full_name = user.name
    if (payload.email) user.email = String(payload.email).trim().toLowerCase()
    if (payload.phone !== undefined) user.phone = payload.phone
    saveDb(db)
    return ok(sanitizeUser(user), config)
  }

  if (url === '/auth/change-password' && method === 'POST') {
    const user = requireAuth(config, db)
    if (user.password !== payload.currentPassword) throw mockError(400, 'Current password is incorrect')
    if (!payload.newPassword || String(payload.newPassword).length < 6) throw mockError(422, 'New password must be at least 6 characters')
    user.password = payload.newPassword
    saveDb(db)
    return ok({ message: 'Password changed successfully' }, config)
  }

  // ---------------- CATALOG ----------------
  if (url === '/categories' && method === 'GET') return ok({ data: db.categories }, config)

  if (url === '/products/search' && method === 'GET') return ok(paginate(filterProducts(db.products, params), params), config)

  const staticCollections = {
    '/products/featured': (p) => p.featured,
    '/products/best-sellers': (p) => p.bestSeller,
    '/products/new-arrivals': (p) => p.isNew,
    '/products/special-offers': (p) => p.onSale,
  }
  if (staticCollections[url] && method === 'GET') {
    const list = sortItems(db.products.filter((p) => p.status === 'active' && staticCollections[url](p)), params.sort)
    return ok({ data: list }, config)
  }

  if (url === '/products' && method === 'GET') {
    return ok(paginate(filterProducts(db.products, params), params), config)
  }

  let match = url.match(/^\/products\/(\d+)\/related$/)
  if (match && method === 'GET') {
    const product = db.products.find((p) => p.id === Number(match[1]))
    if (!product) throw mockError(404, 'Product not found')
    const related = db.products.filter((p) => p.status === 'active' && p.id !== product.id && p.categorySlug === product.categorySlug).slice(0, 4)
    const fallback = related.length ? related : db.products.filter((p) => p.id !== product.id && p.status === 'active').slice(0, 4)
    return ok({ data: fallback }, config)
  }

  match = url.match(/^\/products\/(\d+)$/)
  if (match && method === 'GET') {
    const product = db.products.find((p) => p.id === Number(match[1]))
    if (!product) throw mockError(404, 'Product not found')
    return ok(product, config)
  }

  // ---------------- COUPONS ----------------
  if (url === '/coupons/validate' && method === 'GET') {
    const code = String(param(params, 'code') || '').toUpperCase()
    const subtotal = Number(param(params, 'subtotal')) || 0
    const coupon = db.coupons.find((c) => c.code === code && c.active)
    if (!coupon) throw mockError(404, 'Invalid coupon code')
    if (subtotal < coupon.minOrder) throw mockError(400, `Minimum order of RWF ${coupon.minOrder.toLocaleString()} required`)
    const discount = coupon.type === 'percent' ? round2(subtotal * coupon.value / 100) : coupon.type === 'fixed' ? coupon.value : 0
    return ok({ code: coupon.code, description: coupon.description, discount, freeShipping: coupon.type === 'shipping' }, config)
  }

  // ---------------- ORDERS ----------------
  if (url === '/orders/me' && method === 'GET') {
    const user = requireAuth(config, db)
    let orders = db.orders.filter((o) => o.customerId === user.id)
    if (param(params, 'status')) orders = orders.filter((o) => o.status === params.status)
    return ok({ data: [...orders].reverse().map((o) => enrichOrder(db, o)), total: orders.length }, config)
  }

  if (url === '/orders' && method === 'GET') {
    let orders = db.orders
    if (param(params, 'status')) orders = orders.filter((o) => o.status === params.status)
    if (param(params, 'customerId')) orders = orders.filter((o) => o.customerId === Number(params.customerId))
    return ok({ data: [...orders].reverse().map((o) => enrichOrder(db, o)), total: orders.length }, config)
  }

  if (url === '/orders' && method === 'POST') {
    const user = requireAuth(config, db)
    if (!payload.items?.length) throw mockError(422, 'Your cart is empty')
    const items = payload.items.map((item) => {
      const product = db.products.find((p) => p.id === Number(item.productId || item.id))
      if (!product) throw mockError(404, `Product ${item.productId || item.id} not found`)
      if (product.stock < item.quantity) throw mockError(400, `Insufficient stock for ${product.name}`)
      return {
        productId: product.id, name: product.name, price: product.price,
        quantity: Number(item.quantity), image: product.image, sellerId: product.sellerId,
      }
    })
    const subtotal = round2(items.reduce((sum, i) => sum + i.price * i.quantity, 0))
    const discount = round2(Number(payload.discount) || 0)
    const deliveryFee = round2(Number(payload.deliveryFee) || 0)
    const orderId = nextId(db, 'order')
    const order = {
      id: orderId,
      orderNumber: `DH-2026-${orderId}`,
      customerId: user.id, customerName: user.name, customerEmail: user.email,
      items, subtotal, discount, deliveryFee, total: round2(Math.max(0, subtotal - discount + deliveryFee)),
      status: 'pending', paymentStatus: payload.paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
      paymentMethod: payload.paymentMethod || 'mobile_money',
      shippingAddress: payload.shippingAddress || {},
      couponCode: payload.couponCode || null,
      notes: payload.notes || '',
      createdAt: today, updatedAt: today,
      statusHistory: [{ status: 'pending', note: 'Order placed', date: today }],
    }
    items.forEach((i) => {
      const product = db.products.find((p) => p.id === i.productId)
      product.stock -= i.quantity
      product.sold = (product.sold || 0) + i.quantity
    })
    db.orders.push(order)
    const reference = `PAY-DH-${order.id}`
    db.payments.push({
      id: nextId(db, 'payment'), reference, orderId: order.id, orderNumber: order.orderNumber,
      customerName: user.name, method: order.paymentMethod, amount: order.total,
      status: order.paymentStatus === 'paid' ? 'completed' : 'pending', createdAt: today,
    })
    const sellerIds = [...new Set(items.map((i) => i.sellerId))]
    sellerIds.forEach((sellerId) => {
      db.notifications.push({
        id: nextId(db, 'notification'), sellerId, title: 'New order received',
        message: `Order ${order.orderNumber} includes items from your store.`,
        type: 'order', read: false, createdAt: today,
      })
    })
    saveDb(db)
    return ok(enrichOrder(db, order), config, 201)
  }

  match = url.match(/^\/orders\/(\d+)\/cancel$/)
  if (match && method === 'POST') {
    const user = requireAuth(config, db)
    const order = db.orders.find((o) => o.id === Number(match[1]))
    if (!order) throw mockError(404, 'Order not found')
    if (order.customerId !== user.id && user.role !== 'admin') throw mockError(403, 'Not allowed')
    if (!['pending', 'processing'].includes(order.status)) throw mockError(400, 'This order can no longer be cancelled')
    order.status = 'cancelled'
    order.updatedAt = today
    order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by customer', date: today })
    saveDb(db)
    return ok(enrichOrder(db, order), config)
  }

  match = url.match(/^\/orders\/(\d+)\/status$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db)
    const order = db.orders.find((o) => o.id === Number(match[1]))
    if (!order) throw mockError(404, 'Order not found')
    order.status = payload.status
    order.updatedAt = today
    order.statusHistory = order.statusHistory || []
    order.statusHistory.push({ status: payload.status, note: payload.note || 'Status updated', date: today })
    if (payload.status === 'delivered') order.paymentStatus = 'paid'
    saveDb(db)
    return ok(enrichOrder(db, order), config)
  }

  match = url.match(/^\/orders\/(\d+)$/)
  if (match && method === 'GET') {
    const user = authUser(config, db)
    const order = db.orders.find((o) => o.id === Number(match[1]))
    if (!order) throw mockError(404, 'Order not found')
    if (user && user.role === 'customer' && order.customerId !== user.id) throw mockError(403, 'Not allowed')
    return ok(enrichOrder(db, order), config)
  }

  // ---------------- PAYMENTS ----------------
  if (url === '/payments/methods' && method === 'GET') {
    return ok({ data: [
      { id: 'mobile_money', name: 'Mobile Money', description: 'MTN MoMo, Airtel Money', icon: '📱' },
      { id: 'card', name: 'Debit / Credit Card', description: 'Visa, Mastercard', icon: '💳' },
      { id: 'bank_transfer', name: 'Bank Transfer', description: 'Direct bank deposit', icon: '🏦' },
      { id: 'cash_on_delivery', name: 'Cash on Delivery', description: 'Pay when your order arrives', icon: '💵' },
    ] }, config)
  }

  if (url === '/payments/initiate' && method === 'POST') {
    const user = requireAuth(config, db)
    const order = db.orders.find((o) => o.id === Number(payload.orderId))
    if (!order) throw mockError(404, 'Order not found')
    if (order.customerId !== user.id && user.role !== 'admin') throw mockError(403, 'Not allowed')
    const reference = `PAY-DH-${order.id}`
    let payment = db.payments.find((p) => p.reference === reference)
    const status = payload.paymentMethod === 'cash_on_delivery' ? 'pending' : 'completed'
    if (!payment) {
      payment = {
        id: nextId(db, 'payment'), reference, orderId: order.id, orderNumber: order.orderNumber,
        customerName: user.name, method: payload.paymentMethod, amount: order.total, status, createdAt: today,
      }
      db.payments.push(payment)
    } else {
      payment.method = payload.paymentMethod
      payment.status = status
    }
    order.paymentMethod = payload.paymentMethod
    order.paymentStatus = status === 'completed' ? 'paid' : 'pending'
    saveDb(db)
    return ok(payment, config)
  }

  match = url.match(/^\/payments\/([^/]+)\/status$/)
  if (match && method === 'GET') {
    const payment = db.payments.find((p) => p.reference === match[1])
    if (!payment) throw mockError(404, 'Payment not found')
    return ok(payment, config)
  }

  match = url.match(/^\/payments\/([^/]+)\/verify$/)
  if (match && method === 'POST') {
    const payment = db.payments.find((p) => p.reference === match[1])
    if (!payment) throw mockError(404, 'Payment not found')
    payment.status = 'completed'
    const order = db.orders.find((o) => o.id === payment.orderId)
    if (order) order.paymentStatus = 'paid'
    saveDb(db)
    return ok(payment, config)
  }

  // ---------------- CUSTOMER ----------------
  if (url === '/customer/dashboard' && method === 'GET') {
    const user = requireAuth(config, db)
    const orders = db.orders.filter((o) => o.customerId === user.id)
    return ok({
      stats: {
        totalOrders: orders.length,
        totalSpent: round2(orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)),
        pendingOrders: orders.filter((o) => ['pending', 'processing', 'shipped'].includes(o.status)).length,
        wishlistCount: db.wishlist.filter((w) => w.userId === user.id).length,
      },
      recentOrders: [...orders].reverse().slice(0, 5),
      recommendations: db.products.filter((p) => p.status === 'active' && p.featured).slice(0, 4),
    }, config)
  }

  if (url === '/customer/addresses' && method === 'GET') {
    const user = requireAuth(config, db)
    return ok({ data: db.addresses.filter((a) => a.userId === user.id) }, config)
  }

  if (url === '/customer/addresses' && method === 'POST') {
    const user = requireAuth(config, db)
    const address = { id: nextId(db, 'address'), userId: user.id, ...payload, isDefault: !!payload.isDefault }
    if (address.isDefault) db.addresses.forEach((a) => { if (a.userId === user.id) a.isDefault = false })
    db.addresses.push(address)
    saveDb(db)
    return ok(address, config, 201)
  }

  match = url.match(/^\/customer\/addresses\/(\d+)$/)
  if (match && method === 'PUT') {
    const user = requireAuth(config, db)
    const address = db.addresses.find((a) => a.id === Number(match[1]) && a.userId === user.id)
    if (!address) throw mockError(404, 'Address not found')
    Object.assign(address, payload)
    if (address.isDefault) db.addresses.forEach((a) => { if (a.userId === user.id && a.id !== address.id) a.isDefault = false })
    saveDb(db)
    return ok(address, config)
  }
  if (match && method === 'DELETE') {
    const user = requireAuth(config, db)
    db.addresses = db.addresses.filter((a) => !(a.id === Number(match[1]) && a.userId === user.id))
    saveDb(db)
    return ok({ message: 'Address deleted' }, config)
  }

  if (url === '/customer/wishlist' && method === 'GET') {
    const user = requireAuth(config, db)
    const items = db.wishlist.filter((w) => w.userId === user.id)
      .map((w) => ({ ...w, product: db.products.find((p) => p.id === w.productId) }))
      .filter((w) => w.product)
    return ok({ data: items }, config)
  }

  if (url === '/customer/wishlist' && method === 'POST') {
    const user = requireAuth(config, db)
    const productId = Number(payload.productId)
    if (!db.wishlist.some((w) => w.userId === user.id && w.productId === productId)) {
      db.wishlist.push({ id: nextId(db, 'wishlist'), userId: user.id, productId, createdAt: today.slice(0, 10) })
      saveDb(db)
    }
    return ok({ message: 'Added to wishlist', productId }, config, 201)
  }

  match = url.match(/^\/customer\/wishlist\/(\d+)$/)
  if (match && method === 'DELETE') {
    const user = requireAuth(config, db)
    db.wishlist = db.wishlist.filter((w) => !(w.userId === user.id && w.productId === Number(match[1])))
    saveDb(db)
    return ok({ message: 'Removed from wishlist' }, config)
  }

  if (url === '/customer/reviews' && method === 'GET') {
    const user = requireAuth(config, db)
    return ok({ data: db.reviews.filter((r) => r.userId === user.id).reverse() }, config)
  }

  if (url === '/customer/reviews' && method === 'POST') {
    const user = requireAuth(config, db)
    const product = db.products.find((p) => p.id === Number(payload.productId))
    if (!product) throw mockError(404, 'Product not found')
    const review = {
      id: nextId(db, 'review'), userId: user.id, userName: user.name,
      productId: product.id, productName: product.name,
      rating: Math.max(1, Math.min(5, Number(payload.rating) || 5)),
      comment: payload.comment || '', status: 'approved', createdAt: today.slice(0, 10),
    }
    db.reviews.push(review)
    saveDb(db)
    return ok(review, config, 201)
  }

  match = url.match(/^\/customer\/reviews\/(\d+)$/)
  if (match && method === 'DELETE') {
    const user = requireAuth(config, db)
    db.reviews = db.reviews.filter((r) => !(r.id === Number(match[1]) && r.userId === user.id))
    saveDb(db)
    return ok({ message: 'Review deleted' }, config)
  }

  // ---------------- SELLER ----------------
  if (url === '/seller/dashboard' && method === 'GET') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const products = sellerProductScope(db, user)
    const orders = sellerOrderScope(db, user)
    const revenue = round2(orders.filter((o) => o.status !== 'cancelled').reduce((s, o) =>
      s + o.items.filter((i) => products.some((p) => p.id === i.productId)).reduce((x, i) => x + i.price * i.quantity, 0), 0))
    return ok({
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        totalRevenue: revenue,
        lowStock: products.filter((p) => p.stock <= 10).length,
        pendingOrders: orders.filter((o) => o.status === 'pending' || o.status === 'processing').length,
        unreadNotifications: db.notifications.filter((n) => n.sellerId === (user.id === 2 ? 2 : user.id) && !n.read).length,
      },
      recentOrders: [...orders].reverse().slice(0, 5),
      lowStockProducts: products.filter((p) => p.stock <= 10).slice(0, 5).map(productSummary),
      salesChart: [
        { label: 'Mon', amount: 185000 }, { label: 'Tue', amount: 240000 }, { label: 'Wed', amount: 195000 },
        { label: 'Thu', amount: 320000 }, { label: 'Fri', amount: 285000 }, { label: 'Sat', amount: 410000 }, { label: 'Sun', amount: 360000 },
      ],
    }, config)
  }

  if (url === '/seller/products' && method === 'GET') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    return ok(paginate(filterProducts(sellerProductScope(db, user), { ...params, includeInactive: true }), params), config)
  }

  if (url === '/seller/products' && method === 'POST') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const sellerId = user.role === 'seller' ? user.id : 2
    const category = db.categories.find((c) => c.id === Number(payload.categoryId)) || db.categories[0]
    const price = Number(payload.price) || 0
    const originalPrice = Number(payload.originalPrice) || null
    const product = {
      id: nextId(db, 'product'), name: payload.name, slug: String(payload.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: category.name, categorySlug: category.slug, price, originalPrice,
      discount: originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0,
      stock: Number(payload.stock) || 0, rating: 0, reviews: 0, sellerId, sellerName: user.storeName || db.store.name,
      image: payload.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      images: payload.image ? [payload.image] : [],
      description: payload.description || '', specs: payload.specs || {},
      featured: false, bestSeller: false, isNew: true, onSale: !!(originalPrice && originalPrice > price),
      status: payload.status || 'active', sold: 0, createdAt: today.slice(0, 10),
    }
    db.products.push(product)
    saveDb(db)
    return ok(product, config, 201)
  }

  match = url.match(/^\/seller\/products\/(\d+)$/)
  if (match && method === 'PUT') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const product = sellerProductScope(db, user).find((p) => p.id === Number(match[1]))
    if (!product) throw mockError(404, 'Product not found')
    Object.assign(product, payload)
    if (payload.categoryId) {
      const category = db.categories.find((c) => c.id === Number(payload.categoryId))
      if (category) { product.category = category.name; product.categorySlug = category.slug }
    }
    if (payload.price !== undefined || payload.originalPrice !== undefined) {
      const price = Number(payload.price ?? product.price)
      const originalPrice = Number(payload.originalPrice ?? product.originalPrice) || null
      product.price = price
      product.originalPrice = originalPrice
      product.discount = originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0
      product.onSale = product.discount > 0
    }
    saveDb(db)
    return ok(product, config)
  }
  if (match && method === 'DELETE') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const before = sellerProductScope(db, user).length
    db.products = db.products.filter((p) => !(p.id === Number(match[1]) && sellerProductScope(db, user).some((x) => x.id === p.id)))
    if (db.products.length !== before - 1) throw mockError(404, 'Product not found')
    saveDb(db)
    return ok({ message: 'Product deleted' }, config)
  }

  if (url === '/seller/upload-image' && method === 'POST') {
    requireAuth(config, db, ['seller', 'admin'])
    return ok({ url: payload?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80' }, config)
  }

  if (url === '/seller/orders' && method === 'GET') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    let orders = sellerOrderScope(db, user)
    if (param(params, 'status')) orders = orders.filter((o) => o.status === params.status)
    return ok({ data: [...orders].reverse().map((o) => enrichOrder(db, o)), total: orders.length }, config)
  }

  match = url.match(/^\/seller\/orders\/(\d+)\/status$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db, ['seller', 'admin'])
    const order = db.orders.find((o) => o.id === Number(match[1]))
    if (!order) throw mockError(404, 'Order not found')
    order.status = payload.status
    order.updatedAt = today
    order.statusHistory = order.statusHistory || []
    order.statusHistory.push({ status: payload.status, note: payload.note || 'Updated by seller', date: today })
    saveDb(db)
    return ok(enrichOrder(db, order), config)
  }

  if (url === '/seller/store' && method === 'GET') {
    requireAuth(config, db, ['seller', 'admin'])
    return ok(db.store, config)
  }

  if (url === '/seller/store' && method === 'PUT') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    Object.assign(db.store, payload)
    if (user.role === 'seller') user.storeName = db.store.name
    db.products.forEach((p) => { if (p.sellerId === 2) p.sellerName = db.store.name })
    saveDb(db)
    return ok(db.store, config)
  }

  if (url === '/seller/sales' && method === 'GET') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const products = sellerProductScope(db, user)
    const orders = sellerOrderScope(db, user)
    const byProduct = products.map((p) => {
      const qty = orders.reduce((s, o) => s + o.items.filter((i) => i.productId === p.id).reduce((x, i) => x + i.quantity, 0), 0)
      return { ...productSummary(p), unitsSold: qty, revenue: round2(qty * p.price) }
    }).sort((a, b) => b.revenue - a.revenue)
    return ok({
      totalRevenue: round2(byProduct.reduce((s, p) => s + p.revenue, 0)),
      totalUnits: byProduct.reduce((s, p) => s + p.unitsSold, 0),
      ordersCount: orders.length,
      byProduct,
      daily: [
        { date: 'Dec 24', revenue: 185000, orders: 5 }, { date: 'Dec 25', revenue: 240000, orders: 7 },
        { date: 'Dec 26', revenue: 195000, orders: 4 }, { date: 'Dec 27', revenue: 320000, orders: 9 },
        { date: 'Dec 28', revenue: 285000, orders: 6 }, { date: 'Dec 29', revenue: 410000, orders: 11 },
        { date: 'Dec 30', revenue: 360000, orders: 8 },
      ],
    }, config)
  }

  if (url === '/seller/notifications' && method === 'GET') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const sellerId = user.role === 'seller' ? user.id : 2
    return ok({ data: [...db.notifications.filter((n) => n.sellerId === sellerId)].reverse() }, config)
  }

  if (url === '/seller/notifications/read-all' && method === 'POST') {
    const user = requireAuth(config, db, ['seller', 'admin'])
    const sellerId = user.role === 'seller' ? user.id : 2
    db.notifications.forEach((n) => { if (n.sellerId === sellerId) n.read = true })
    saveDb(db)
    return ok({ message: 'All notifications marked as read' }, config)
  }

  match = url.match(/^\/seller\/notifications\/(\d+)\/read$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db, ['seller', 'admin'])
    const notification = db.notifications.find((n) => n.id === Number(match[1]))
    if (notification) { notification.read = true; saveDb(db) }
    return ok(notification || {}, config)
  }

  // ---------------- ADMIN ----------------
  if (url === '/admin/dashboard' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    const revenue = round2(db.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0))
    return ok({
      stats: {
        totalRevenue: revenue,
        totalOrders: db.orders.length,
        totalCustomers: db.users.filter((u) => u.role === 'customer').length,
        totalSellers: db.users.filter((u) => u.role === 'seller').length,
        totalProducts: db.products.length,
        pendingOrders: db.orders.filter((o) => o.status === 'pending').length,
        lowStock: db.products.filter((p) => p.stock <= 10).length,
      },
      recentOrders: [...db.orders].reverse().slice(0, 5),
      topProducts: [...db.products].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5).map(productSummary),
      salesChart: [
        { label: 'Jan', amount: 1250000 }, { label: 'Feb', amount: 1480000 }, { label: 'Mar', amount: 1720000 },
        { label: 'Apr', amount: 1610000 }, { label: 'May', amount: 1980000 }, { label: 'Jun', amount: 2150000 },
        { label: 'Jul', amount: 2340000 }, { label: 'Aug', amount: 2210000 }, { label: 'Sep', amount: 2560000 },
        { label: 'Oct', amount: 2890000 }, { label: 'Nov', amount: 3120000 }, { label: 'Dec', amount: 3480000 },
      ],
    }, config)
  }

  if (url === '/admin/customers' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    return ok({ data: db.users.filter((u) => u.role === 'customer').map(sanitizeUser) }, config)
  }

  match = url.match(/^\/admin\/customers\/(\d+)\/status$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db, ['admin'])
    const user = db.users.find((u) => u.id === Number(match[1]) && u.role === 'customer')
    if (!user) throw mockError(404, 'Customer not found')
    user.status = payload.status
    saveDb(db)
    return ok(sanitizeUser(user), config)
  }

  if (url === '/admin/sellers' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    const sellers = db.users.filter((u) => u.role === 'seller').map((u) => ({
      ...sanitizeUser(u),
      storeName: u.storeName || (u.id === 2 ? db.store.name : ''),
      productCount: db.products.filter((p) => p.sellerId === u.id).length,
      rating: u.id === 2 ? db.store.rating : 4.5,
    }))
    return ok({ data: sellers }, config)
  }

  match = url.match(/^\/admin\/sellers\/(\d+)\/status$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db, ['admin'])
    const user = db.users.find((u) => u.id === Number(match[1]) && u.role === 'seller')
    if (!user) throw mockError(404, 'Seller not found')
    user.status = payload.status
    saveDb(db)
    return ok(sanitizeUser(user), config)
  }

  if (url === '/admin/products' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    return ok({ data: filterProducts(db.products, { ...params, includeInactive: true }) }, config)
  }

  match = url.match(/^\/admin\/products\/(\d+)\/status$/)
  if (match && method === 'PATCH') {
    requireAuth(config, db, ['admin'])
    const product = db.products.find((p) => p.id === Number(match[1]))
    if (!product) throw mockError(404, 'Product not found')
    product.status = payload.status
    saveDb(db)
    return ok(product, config)
  }

  match = url.match(/^\/admin\/products\/(\d+)$/)
  if (match && method === 'DELETE') {
    requireAuth(config, db, ['admin'])
    db.products = db.products.filter((p) => p.id !== Number(match[1]))
    saveDb(db)
    return ok({ message: 'Product deleted' }, config)
  }

  if (url === '/admin/orders' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    return ok({ data: [...db.orders].reverse().map((o) => enrichOrder(db, o)) }, config)
  }

  if (url === '/admin/payments' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    return ok({ data: [...db.payments].reverse() }, config)
  }

  if (url === '/admin/reports' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    const revenue = round2(db.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0))
    const byCategory = db.categories.map((c) => {
      const items = db.products.filter((p) => p.categorySlug === c.slug)
      return { name: c.name, products: items.length, sold: items.reduce((s, p) => s + (p.sold || 0), 0),
        revenue: round2(items.reduce((s, p) => s + (p.sold || 0) * p.price, 0)) }
    })
    return ok({
      revenue, orders: db.orders.length, averageOrderValue: round2(revenue / Math.max(1, db.orders.length)),
      byCategory,
      byStatus: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => ({
        status, count: db.orders.filter((o) => o.status === status).length,
      })),
      monthly: [
        { month: 'Jul', revenue: 2340000, orders: 68 }, { month: 'Aug', revenue: 2210000, orders: 64 },
        { month: 'Sep', revenue: 2560000, orders: 75 }, { month: 'Oct', revenue: 2890000, orders: 83 },
        { month: 'Nov', revenue: 3120000, orders: 91 }, { month: 'Dec', revenue: 3480000, orders: 104 },
      ],
    }, config)
  }

  if (url === '/admin/settings' && method === 'GET') {
    requireAuth(config, db, ['admin'])
    return ok(db.settings, config)
  }

  if (url === '/admin/settings' && method === 'PUT') {
    requireAuth(config, db, ['admin'])
    Object.assign(db.settings, payload)
    saveDb(db)
    return ok(db.settings, config)
  }

  // ---------------- FALLBACK ----------------
  throw mockError(404, `No mock endpoint for ${method} ${url}`)
}
