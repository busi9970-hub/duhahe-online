import { api } from './api'

export const orderService = {
  async getOrders(params = {}) {
    const response = await api.get('/orders', { params })
    return response.data
  },

  async getOrder(id) {
    const response = await api.get(`/orders/${id}`)
    return response.data
  },

  async createOrder(orderData) {
    const response = await api.post('/orders', orderData)
    return response.data
  },

  async updateOrderStatus(id, status) {
    const response = await api.patch(`/orders/${id}/status`, { status })
    return response.data
  },

  async getMyOrders(params = {}) {
    const response = await api.get('/orders/me', { params })
    return response.data
  },

  async cancelOrder(id) {
    const response = await api.post(`/orders/${id}/cancel`)
    return response.data
  },
}