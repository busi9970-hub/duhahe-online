import { api } from './api'

export const adminService = {
  async getDashboard() {
    const response = await api.get('/admin/dashboard')
    return response.data
  },

  async getCustomers() {
    const response = await api.get('/admin/customers')
    return response.data
  },

  async updateCustomerStatus(id, status) {
    const response = await api.patch(`/admin/customers/${id}/status`, { status })
    return response.data
  },

  async getSellers() {
    const response = await api.get('/admin/sellers')
    return response.data
  },

  async updateSellerStatus(id, status) {
    const response = await api.patch(`/admin/sellers/${id}/status`, { status })
    return response.data
  },

  async getProducts(params = {}) {
    const response = await api.get('/admin/products', { params })
    return response.data
  },

  async updateProductStatus(id, status) {
    const response = await api.patch(`/admin/products/${id}/status`, { status })
    return response.data
  },

  async deleteProduct(id) {
    const response = await api.delete(`/admin/products/${id}`)
    return response.data
  },

  async getOrders() {
    const response = await api.get('/admin/orders')
    return response.data
  },

  async updateOrderStatus(id, status) {
    const response = await api.patch(`/orders/${id}/status`, { status })
    return response.data
  },

  async getPayments() {
    const response = await api.get('/admin/payments')
    return response.data
  },

  async getReports() {
    const response = await api.get('/admin/reports')
    return response.data
  },

  async getSettings() {
    const response = await api.get('/admin/settings')
    return response.data
  },

  async updateSettings(data) {
    const response = await api.put('/admin/settings', data)
    return response.data
  },
}
