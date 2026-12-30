<template>
  <header class="sticky top-0 z-40 bg-white border-b border-neutral-200">
    <div class="max-w-7xl mx-auto flex items-center justify-between px-4 py-3 gap-4">
      <div class="flex-shrink-0">
        <router-link to="/" class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold text-lg">D</div>
          <span class="font-display font-bold text-xl tracking-tight text-neutral-900">DUHAHE<span class="text-duhahe-600">.ONLINE</span></span>
        </router-link>
      </div>

      <form @submit.prevent="handleSearch" class="hidden md:flex-1 md:flex md:max-w-xl md:mx-10 relative">
        <div class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <input v-model="searchQuery" type="search" placeholder="Search products, brands, and more" class="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-duhahe-500 focus:border-duhahe-500 focus:outline-none transition-all" />
      </form>

      <div class="flex items-center gap-2">
        <button @click="goToWishlist" class="p-2 rounded-lg text-neutral-600 hover:bg-neutral-100 relative" aria-label="Wishlist">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
          <span v-if="wishlistCount > 0" class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-duhahe-600 text-white text-[10px] font-bold flex items-center justify-center">{{ wishlistCount }}</span>
        </button>
        <button @click="goToCart" class="p-2 rounded-lg text-neutral-600 hover:bg-neutral-100 relative" aria-label="Cart">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 110-4 2 2 0 010 4z"/></svg>
          <span v-if="cartCount > 0" class="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-duhahe-600 text-white text-[10px] font-bold flex items-center justify-center">{{ cartCount }}</span>
        </button>

        <div class="relative" v-on-click-outside="closeMenus">
          <button @click="accountMenuOpen = !accountMenuOpen" class="flex items-center gap-2 px-3 py-2 rounded-lg text-neutral-600 hover:bg-neutral-100 text-sm" aria-label="Account">
            <span class="hidden sm:block font-medium">{{ auth.user?.name || 'Account' }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
          </button>
          <div v-if="accountMenuOpen" class="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-lg shadow-lg py-2 z-50">
            <template v-if="auth.isAuthenticated">
              <div class="px-4 py-2 border-b border-neutral-100">
                <p class="text-sm font-semibold text-neutral-900 truncate">{{ auth.user?.name }}</p>
                <p class="text-xs text-neutral-500 truncate">{{ auth.user?.email }}</p>
                <span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-duhahe-50 text-duhahe-700 text-[10px] font-semibold uppercase">{{ auth.userRole }}</span>
              </div>
              <router-link v-if="auth.isCustomer" to="/customer/orders" @click="closeMenus" class="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">My Orders</router-link>
              <router-link v-if="auth.isCustomer" to="/customer/addresses" @click="closeMenus" class="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">Addresses</router-link>
              <router-link v-if="auth.isCustomer" to="/customer/wishlist" @click="closeMenus" class="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">Wishlist</router-link>
              <router-link to="/dashboard" @click="closeMenus" class="block px-4 py-2 text-sm text-duhahe-600 font-medium hover:bg-duhahe-50">{{ roleDashboardLabel }}</router-link>
              <div class="border-t border-neutral-100 pt-2">
                <button @click="handleLogout" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Sign out</button>
              </div>
            </template>
            <template v-else>
              <router-link to="/login" @click="closeMenus" class="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">Sign in</router-link>
              <router-link to="/register" @click="closeMenus" class="block px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50">Create account</router-link>
              <div class="border-t border-neutral-100 mt-1 pt-1">
                <router-link to="/seller" @click="closeMenus" class="block px-4 py-2 text-sm text-duhahe-600 hover:bg-duhahe-50">Sell on DUHAHE</router-link>
              </div>
            </template>
          </div>
        </div>

        <button @click="mobileMenuOpen = !mobileMenuOpen" class="md:hidden p-2 rounded-lg text-neutral-600 hover:bg-neutral-100" aria-label="Menu">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
      </div>
    </div>

    <nav class="hidden md:block border-t border-neutral-100 bg-white">
      <div class="max-w-7xl mx-auto px-4 flex items-center gap-6 py-2 text-sm text-neutral-600">
        <router-link to="/shop" class="hover:text-duhahe-600 font-medium">All Products</router-link>
        <router-link v-for="cat in quickCategories" :key="cat.slug" :to="{ name: 'Shop', query: { category: cat.slug } }" class="hover:text-duhahe-600">{{ cat.name }}</router-link>
        <router-link :to="{ name: 'Shop', query: { sort: 'newest' } }" class="hover:text-duhahe-600">New Arrivals</router-link>
        <router-link :to="{ name: 'Shop', query: { onSale: 'true' } }" class="hover:text-red-600 font-medium">Deals</router-link>
      </div>
    </nav>

    <div v-if="mobileMenuOpen" class="fixed inset-0 z-50 bg-white md:hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
        <span class="font-display font-bold text-neutral-900">Menu</span>
        <button @click="mobileMenuOpen = false" class="text-neutral-600 text-2xl" aria-label="Close menu">&times;</button>
      </div>
      <form @submit.prevent="handleSearch" class="p-4">
        <input v-model="searchQuery" type="search" placeholder="Search products..." class="w-full px-4 py-2 border border-neutral-300 rounded-lg text-sm" />
      </form>
      <nav class="px-4 space-y-1">
        <router-link v-for="item in navItems" :key="item.path" :to="item.to" @click="mobileMenuOpen = false" class="block px-3 py-2 text-base font-medium text-neutral-900 hover:bg-duhahe-50 hover:text-duhahe-600 rounded-lg">{{ item.label }}</router-link>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { CATEGORIES } from '@/services/mock/seed'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const toast = useToast()

const mobileMenuOpen = ref(false)
const accountMenuOpen = ref(false)
const searchQuery = ref('')

const quickCategories = CATEGORIES.slice(0, 5)
const cartCount = computed(() => cart.itemCount)
const wishlistCount = computed(() => auth.isAuthenticated ? wishlist.count : 0)
const roleDashboardLabel = computed(() => ({ customer: 'My Dashboard', seller: 'Seller Dashboard', admin: 'Admin Dashboard' }[auth.userRole] || 'Dashboard'))

const navItems = computed(() => [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  ...CATEGORIES.map((c) => ({ label: c.name, to: { name: 'Shop', query: { category: c.slug } } })),
  { label: 'Deals', to: { name: 'Shop', query: { onSale: 'true' } } },
])

const vOnClickOutside = {
  mounted(el, binding) {
    el._clickOutside = (event) => { if (!el.contains(event.target)) binding.value() }
    document.addEventListener('click', el._clickOutside)
  },
  unmounted(el) {
    document.removeEventListener('click', el._clickOutside)
  },
}

function closeMenus() { accountMenuOpen.value = false }
function goToCart() { router.push('/cart') }
function goToWishlist() { auth.isAuthenticated ? router.push('/customer/wishlist') : router.push({ name: 'Login', query: { redirect: '/customer/wishlist' } }) }
function handleSearch() {
  const q = searchQuery.value.trim()
  if (q) router.push({ name: 'Shop', query: { q } })
  mobileMenuOpen.value = false
}
async function handleLogout() {
  await auth.logout()
  wishlist.clear()
  closeMenus()
  toast.info('Signed out', 'You have been signed out successfully.')
  router.push('/')
}
</script>
