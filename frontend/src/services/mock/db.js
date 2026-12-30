import { createSeedDatabase } from './seed'

export const DB_KEY = 'duhahe_mock_db_v1'

let memoryDb = null

function hasStorage() {
  try {
    return typeof localStorage !== 'undefined'
  } catch {
    return false
  }
}

export function getDb() {
  if (hasStorage()) {
    try {
      const raw = localStorage.getItem(DB_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
          return parsed
        }
      }
    } catch {
      // Fall through to fresh seed
    }
  }
  if (!memoryDb) memoryDb = createSeedDatabase()
  saveDb(memoryDb)
  return memoryDb
}

export function saveDb(db) {
  memoryDb = db
  if (hasStorage()) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
      // Keep in-memory copy when storage is unavailable or full
    }
  }
}

export function resetDb() {
  const fresh = createSeedDatabase()
  saveDb(fresh)
  return fresh
}

export function nextId(db, collection) {
  const key = collection in db.nextIds ? collection : 'product'
  db.nextIds[key] = (db.nextIds[key] || 1) + 1
  return db.nextIds[key]
}

export function mockError(status, message, data = {}) {
  const err = new Error(message)
  err.isAxiosError = true
  err.response = {
    status,
    statusText: message,
    data: { message, ...data },
    headers: {},
    config: {},
  }
  return err
}

export function sanitizeUser(user) {
  if (!user) return null
  const { password, ...safe } = user
  return {
    ...safe,
    name: safe.name || safe.full_name,
    full_name: safe.full_name || safe.name,
  }
}

export function authUser(config, db = getDb()) {
  const header = config.headers?.Authorization || config.headers?.authorization
  if (!header || !String(header).startsWith('Bearer mock-token-')) return null
  const parts = String(header).replace('Bearer ', '').split('-')
  const id = Number(parts[2])
  return db.users.find((u) => u.id === id) || null
}

export function requireAuth(config, db = getDb(), roles = null) {
  const user = authUser(config, db)
  if (!user) throw mockError(401, 'Authentication required')
  if (user.status === 'suspended') throw mockError(403, 'Your account has been suspended')
  if (roles && !roles.includes(user.role)) throw mockError(403, 'You do not have permission to perform this action')
  return user
}

export function ok(data, config, status = 200) {
  return Promise.resolve({
    data,
    status,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  })
}

export function paginate(items, params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const limit = Math.max(1, Number(params.limit) || 12)
  const total = items.length
  return {
    data: items.slice((page - 1) * limit, page * limit),
    total,
    page,
    limit,
    lastPage: Math.max(1, Math.ceil(total / limit)),
    from: total === 0 ? 0 : (page - 1) * limit + 1,
    to: Math.min(page * limit, total),
  }
}

export function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100
}
