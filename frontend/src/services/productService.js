import { api } from './api'

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get('/products', { params })
    return response.data
  },

  async getProduct(id) {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  async getCategories() {
    const response = await api.get('/categories')
    return response.data
  },

  async searchProducts(query, params = {}) {
    const response = await api.get('/products/search', { params: { q: query, ...params } })
    return response.data
  },

  async getFeaturedProducts() {
    const response = await api.get('/products/featured')
    return response.data
  },

  async getBestSellers() {
    const response = await api.get('/products/best-sellers')
    return response.data
  },

  async getNewArrivals() {
    const response = await api.get('/products/new-arrivals')
    return response.data
  },

  async getSpecialOffers() {
    const response = await api.get('/products/special-offers')
    return response.data
  },

  async getRelatedProducts(id) {
    const response = await api.get(`/products/${id}/related`)
    return response.data
  },
}