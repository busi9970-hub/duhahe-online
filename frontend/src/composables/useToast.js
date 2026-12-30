import { ref } from 'vue'

// Singleton state so toasts triggered from any view are rendered by App.vue's ToastContainer.
const toasts = ref([])
let counter = 0

function show({ title = '', message = '', type = 'info', duration = 5000 } = {}) {
  const id = ++counter
  toasts.value.push({ id, title, message, type })
  if (duration > 0) {
    setTimeout(() => dismiss(id), duration)
  }
  return id
}

function dismiss(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function clear() {
  toasts.value = []
}

export function useToast() {
  return {
    toasts,
    show,
    success: (title, message, duration) => show({ title, message, type: 'success', duration }),
    error: (title, message, duration) => show({ title, message, type: 'error', duration }),
    warning: (title, message, duration) => show({ title, message, type: 'warning', duration }),
    info: (title, message, duration) => show({ title, message, type: 'info', duration }),
    dismiss,
    clear,
  }
}
