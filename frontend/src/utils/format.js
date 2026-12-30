export function formatPrice(value) {
  const amount = Number(value) || 0
  return new Intl.NumberFormat('rw-RW', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function statusVariant(status) {
  const map = {
    active: 'success', approved: 'success', completed: 'success', delivered: 'success', paid: 'success',
    pending: 'warning', processing: 'warning', shipped: 'duhahe', new: 'duhahe',
    cancelled: 'error', rejected: 'error', failed: 'error', suspended: 'error', out_of_stock: 'error',
    draft: 'neutral', archived: 'neutral', refunded: 'neutral',
  }
  return map[String(status || '').toLowerCase()] || 'neutral'
}

export function formatStatus(status) {
  if (!status) return '—'
  return String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback
}

export function slugify(text) {
  return String(text || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
