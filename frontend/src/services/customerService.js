import { api } from './api'

export const customerService = {
  async getDashboard() {
    const response = await api.get('/customer/dashboard')
    return response.data
  },

  async getAddresses() {
    const response = await api.get('/customer/addresses')
    return response.data
  },

  async addAddress(data) {
    const response = await api.post('/customer/addresses', data)
    return response.data
  },

  async updateAddress(id, data) {
    const response = await api.put(`/customer/addresses/${id}`, data)
    return response.data
  },

  async deleteAddress(id) {
    const response = await api.delete(`/customer/addresses/${id}`)
    return response.data
  },

  async getWishlist() {
    const response = await api.get('/customer/wishlist')
    return response.data
  },

  async addToWishlist(productId) {
    const response = await api.post('/customer/wishlist', { productId })
    return response.data
  },

  async removeFromWishlist(productId) {
    const response = await api.delete(`/customer/wishlist/${productId}`)
    return response.data
  },

  async getReviews() {
    const response = await api.get('/customer/reviews')
    return response.data
  },

  async addReview(data) {
    const response = await api.post('/customer/reviews', data)
    return response.data
  },

  async deleteReview(id) {
    const response = await api.delete(`/customer/reviews/${id}`)
    return response.data
  },

  async validateCoupon(code, subtotal) {
    const response = await api.get('/coupons/validate', { params: { code, subtotal } })
    return response.data
  },
}
