import { api } from './api'

export const paymentService = {
  async initiatePayment(orderId, paymentMethod) {
    const response = await api.post('/payments/initiate', { orderId, paymentMethod })
    return response.data
  },

  async getPaymentStatus(reference) {
    const response = await api.get(`/payments/${reference}/status`)
    return response.data
  },

  async getPaymentMethods() {
    const response = await api.get('/payments/methods')
    return response.data
  },

  async verifyPayment(reference) {
    const response = await api.post(`/payments/${reference}/verify`)
    return response.data
  },
}