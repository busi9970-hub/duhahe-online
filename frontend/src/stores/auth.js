import { defineStore } from 'pinia'
import { authService } from '@/services/authService'

export const DASHBOARD_BY_ROLE = {
  customer: '/customer',
  seller: '/seller',
  admin: '/admin',
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    isLoading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
    userRole: (state) => (state.user ? state.user.role : null),
    isCustomer: (state) => state.user?.role === 'customer',
    isSeller: (state) => state.user?.role === 'seller',
    isAdmin: (state) => state.user?.role === 'admin',
    dashboardPath: (state) => DASHBOARD_BY_ROLE[state.user?.role] || '/customer',
  },

  actions: {
    setAuth(user, token) {
      this.user = user
      this.token = token
      try {
        localStorage.setItem('duhahe_token', token)
        localStorage.setItem('duhahe_user', JSON.stringify(user))
      } catch (e) {
        console.warn('Failed to persist auth:', e)
      }
    },

    async login(credentials) {
      this.isLoading = true
      this.error = null
      try {
        const response = await authService.login(credentials)
        this.setAuth(response.user, response.token)
        return response
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Login failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async googleLogin(payload = {}) {
      this.isLoading = true
      this.error = null
      try {
        const response = await authService.googleLogin(payload)
        this.setAuth(response.user, response.token)
        return response
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Google sign-in failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async register(userData) {
      this.isLoading = true
      this.error = null
      try {
        const response = await authService.register(userData)
        this.setAuth(response.user, response.token)
        return response
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Registration failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      try {
        await authService.logout()
      } catch {
        // Ignore network errors when signing out locally
      }
      this.clearAuth()
    },

    clearAuth() {
      this.user = null
      this.token = null
      try {
        localStorage.removeItem('duhahe_token')
        localStorage.removeItem('duhahe_user')
      } catch (e) {
        console.warn('Failed to clear auth:', e)
      }
    },

    load() {
      try {
        const token = localStorage.getItem('duhahe_token')
        const user = localStorage.getItem('duhahe_user')
        if (token && user) {
          this.token = token
          this.user = JSON.parse(user)
        }
      } catch (e) {
        console.warn('Failed to load auth:', e)
        this.clearAuth()
      }
    },
  },
})
