import { defineStore } from 'pinia'
import { customerService } from '@/services/customerService'

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    items: [],
    loading: false,
  }),

  getters: {
    productIds: (state) => state.items.map((i) => i.productId),
    count: (state) => state.items.length,
    has: (state) => (productId) => state.items.some((i) => i.productId === Number(productId)),
  },

  actions: {
    async load() {
      if (!localStorage.getItem('duhahe_token')) {
        this.items = []
        return
      }
      this.loading = true
      try {
        const response = await customerService.getWishlist()
        this.items = response.data || []
      } catch {
        this.items = []
      } finally {
        this.loading = false
      }
    },

    async toggle(productId) {
      const id = Number(productId)
      if (this.has(id)) {
        await customerService.removeFromWishlist(id)
        this.items = this.items.filter((i) => i.productId !== id)
        return false
      }
      await customerService.addToWishlist(id)
      await this.load()
      return true
    },

    clear() {
      this.items = []
    },
  },
})
