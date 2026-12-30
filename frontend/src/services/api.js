import axios from 'axios'
import { mockAdapter } from './mock/handler'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
  ...(USE_MOCK_API ? { adapter: mockAdapter } : {}),
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('duhahe_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('duhahe_token')
      localStorage.removeItem('duhahe_user')
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('duhahe:unauthorized'))
      }
    }
    return Promise.reject(error)
  }
)

export default api
