import { defineStore } from 'pinia'

const CART_KEY = 'duhahe_cart'
const CART_EXTRA_KEY = 'duhahe_cart_extras'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    couponCode: null,
    discountAmount: 0,
    deliveryCharge: 0,
    freeShipping: false,
  }),

  getters: {
    itemCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: (state) => state.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    discount: (state) => state.discountAmount,
    total: (state) => Math.max(0, state.subtotal - state.discountAmount + state.deliveryCharge),
    isEmpty: (state) => state.items.length === 0,
  },

  actions: {
    addItem(product, quantity = 1) {
      const qty = Math.max(1, Number(quantity) || 1)
      const existing = this.items.find((i) => i.id === product.id)
      const maxStock = product.stock ?? existing?.stock ?? 999
      if (existing) {
        existing.quantity = Math.min(maxStock, existing.quantity + qty)
      } else {
        this.items.push({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          quantity: Math.min(maxStock, qty),
          stock: product.stock,
          sellerId: product.sellerId,
        })
      }
      this.persist()
    },

    removeItem(productId) {
      this.items = this.items.filter((i) => i.id !== productId)
      this.persist()
    },

    increaseQuantity(productId) {
      const item = this.items.find((i) => i.id === productId)
      if (item && item.quantity < (item.stock || 999)) {
        item.quantity += 1
        this.persist()
      }
    },

    decreaseQuantity(productId) {
      const item = this.items.find((i) => i.id === productId)
      if (item && item.quantity > 1) {
        item.quantity -= 1
        this.persist()
      }
    },

    updateQuantity(productId, quantity) {
      const item = this.items.find((i) => i.id === productId)
      if (item) {
        item.quantity = Math.max(1, Math.min(Number(quantity) || 1, item.stock || 999))
        this.persist()
      }
    },

    applyCoupon(code, discountAmount = 0, freeShipping = false) {
      this.couponCode = code
      this.discountAmount = Number(discountAmount) || 0
      this.freeShipping = !!freeShipping
      this.persist()
    },

    removeCoupon() {
      this.couponCode = null
      this.discountAmount = 0
      this.freeShipping = false
      this.persist()
    },

    setDeliveryCharge(amount) {
      this.deliveryCharge = Number(amount) || 0
      this.persist()
    },

    clear() {
      this.items = []
      this.couponCode = null
      this.discountAmount = 0
      this.deliveryCharge = 0
      this.freeShipping = false
      this.persist()
    },

    persist() {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(this.items))
        localStorage.setItem(CART_EXTRA_KEY, JSON.stringify({
          couponCode: this.couponCode,
          discountAmount: this.discountAmount,
          deliveryCharge: this.deliveryCharge,
          freeShipping: this.freeShipping,
        }))
      } catch (e) {
        console.warn('Failed to persist cart:', e)
      }
    },

    load() {
      try {
        const saved = localStorage.getItem(CART_KEY)
        if (saved) this.items = JSON.parse(saved)
        const extras = localStorage.getItem(CART_EXTRA_KEY)
        if (extras) Object.assign(this, JSON.parse(extras))
      } catch (e) {
        console.warn('Failed to load cart:', e)
      }
    },
  },
})
