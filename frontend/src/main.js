import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useCartStore } from './stores/cart'
import { useWishlistStore } from './stores/wishlist'
import './assets/css/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

useAuthStore(pinia).load()
useCartStore(pinia).load()
useWishlistStore(pinia).load()

app.use(router)
app.mount('#app')
