import { api } from './api'

export const sellerService = {
  async getDashboard() {
    const response = await api.get('/seller/dashboard')
    return response.data
  },

  async getProducts(params = {}) {
    const response = await api.get('/seller/products', { params })
    return response.data
  },

  async addProduct(data) {
    const response = await api.post('/seller/products', data)
    return response.data
  },

  async updateProduct(id, data) {
    const response = await api.put(`/seller/products/${id}`, data)
    return response.data
  },

  async deleteProduct(id) {
    const response = await api.delete(`/seller/products/${id}`)
    return response.data
  },

  async uploadImage(file) {
    const formData = new FormData()
    formData.append('image', file)
    const response = await api.post('/seller/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  async getOrders(params = {}) {
    const response = await api.get('/seller/orders', { params })
    return response.data
  },

  async updateOrderStatus(id, status) {
    const response = await api.patch(`/seller/orders/${id}/status`, { status })
    return response.data
  },

  async getStore() {
    const response = await api.get('/seller/store')
    return response.data
  },

  async updateStore(data) {
    const response = await api.put('/seller/store', data)
    return response.data
  },

  async getSales(params = {}) {
    const response = await api.get('/seller/sales', { params })
    return response.data
  },

  async getNotifications(params = {}) {
    const response = await api.get('/seller/notifications', { params })
    return response.data
  },

  async markNotificationRead(id) {
    const response = await api.patch(`/seller/notifications/${id}/read`)
    return response.data
  },

  async markAllNotificationsRead() {
    const response = await api.post('/seller/notifications/read-all')
    return response.data
  },
}