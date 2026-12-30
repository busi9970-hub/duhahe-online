<template>
  <div class="min-h-screen flex bg-neutral-50">
    <!-- Desktop sidebar -->
    <aside class="hidden lg:flex lg:flex-col lg:w-64 bg-neutral-900 text-neutral-300 flex-shrink-0">
      <router-link to="/" class="flex items-center gap-2 px-6 py-5 border-b border-neutral-800">
        <div class="w-8 h-8 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold text-lg">D</div>
        <span class="font-display font-bold text-lg text-white">DUHAHE<span class="text-duhahe-400">.ONLINE</span></span>
      </router-link>
      <div class="px-6 py-4 border-b border-neutral-800">
        <p class="text-xs uppercase tracking-wider text-neutral-500">{{ roleLabel }} Portal</p>
        <p class="text-sm font-medium text-white truncate mt-1">{{ auth.user?.name }}</p>
      </div>
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
          :class="isActive(item.path) ? 'bg-duhahe-600 text-white font-medium' : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'"
        >
          <span class="text-base w-5 text-center">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="ml-auto px-1.5 py-0.5 rounded-full bg-duhahe-500 text-white text-[10px]">{{ item.badge }}</span>
        </router-link>
      </nav>
      <div class="px-3 py-4 border-t border-neutral-800 space-y-1">
        <router-link to="/" class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-400 hover:bg-neutral-800 hover:text-white">
          <span>🛍️</span> Back to Store
        </router-link>
        <button @click="handleLogout" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-950/50 hover:text-red-300">
          <span>🚪</span> Sign out
        </button>
      </div>
    </aside>

    <!-- Mobile sidebar overlay -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-50 lg:hidden flex">
      <div class="fixed inset-0 bg-neutral-900/60" @click="sidebarOpen = false" />
      <aside class="relative w-64 bg-neutral-900 text-neutral-300 flex flex-col z-10">
        <div class="flex items-center justify-between px-4 py-4 border-b border-neutral-800">
          <span class="font-display font-bold text-white">{{ roleLabel }} Portal</span>
          <button @click="sidebarOpen = false" class="text-neutral-400 hover:text-white text-xl" aria-label="Close menu">&times;</button>
        </div>
        <nav class="flex-1 px-3 py-4 space-y-1">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            @click="sidebarOpen = false"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm"
            :class="isActive(item.path) ? 'bg-duhahe-600 text-white font-medium' : 'text-neutral-300 hover:bg-neutral-800'"
          >
            <span class="text-base w-5 text-center">{{ item.icon }}</span>{{ item.label }}
          </router-link>
        </nav>
        <div class="px-3 py-4 border-t border-neutral-800">
          <button @click="handleLogout" class="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-950/50">Sign out</button>
        </div>
      </aside>
    </div>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="sticky top-0 z-30 bg-white border-b border-neutral-200 px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <button @click="sidebarOpen = true" class="lg:hidden p-2 rounded-lg text-neutral-600 hover:bg-neutral-100" aria-label="Open menu">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <h1 class="font-display text-lg font-bold text-neutral-900">{{ pageTitle }}</h1>
            <p class="text-xs text-neutral-500 hidden sm:block">DUHAHE.ONLINE {{ roleLabel }} Portal</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/" class="hidden sm:inline-flex items-center gap-1 text-sm text-duhahe-600 hover:text-duhahe-700 font-medium">
            View Store &rarr;
          </router-link>
          <div class="w-8 h-8 rounded-full bg-duhahe-600 text-white flex items-center justify-center text-sm font-semibold">
            {{ initials }}
          </div>
        </div>
      </header>
      <main id="main-content" class="flex-1 p-4 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToast()
const sidebarOpen = ref(false)

const NAV = {
  customer: [
    { path: '/customer', label: 'Overview', icon: '🏠', exact: true },
    { path: '/customer/orders', label: 'My Orders', icon: '📦' },
    { path: '/customer/wishlist', label: 'Wishlist', icon: '❤️' },
    { path: '/customer/addresses', label: 'Addresses', icon: '📍' },
    { path: '/customer/reviews', label: 'My Reviews', icon: '⭐' },
    { path: '/customer/settings', label: 'Settings', icon: '⚙️' },
  ],
  seller: [
    { path: '/seller', label: 'Overview', icon: '🏠', exact: true },
    { path: '/seller/products', label: 'Products', icon: '🛍️' },
    { path: '/seller/orders', label: 'Orders', icon: '📦' },
    { path: '/seller/sales', label: 'Sales & Analytics', icon: '📈' },
    { path: '/seller/store', label: 'My Store', icon: '🏪' },
    { path: '/seller/notifications', label: 'Notifications', icon: '🔔' },
  ],
  admin: [
    { path: '/admin', label: 'Overview', icon: '🏠', exact: true },
    { path: '/admin/orders', label: 'Orders', icon: '📦' },
    { path: '/admin/products', label: 'Products', icon: '🛍️' },
    { path: '/admin/customers', label: 'Customers', icon: '👥' },
    { path: '/admin/sellers', label: 'Sellers', icon: '🏪' },
    { path: '/admin/payments', label: 'Payments', icon: '💳' },
    { path: '/admin/reports', label: 'Reports', icon: '📊' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ],
}

const navItems = computed(() => NAV[auth.userRole] || NAV.customer)
const roleLabel = computed(() => ({ customer: 'Customer', seller: 'Seller', admin: 'Admin' }[auth.userRole] || 'Account'))
const pageTitle = computed(() => route.meta.title?.split(' - ')[0] || 'Dashboard')
const initials = computed(() => String(auth.user?.name || 'U').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase())

function isActive(path) {
  if (NAV[auth.userRole]?.find((i) => i.path === path)?.exact) return route.path === path
  return route.path === path || route.path.startsWith(`${path}/`)
}

function handleLogout() {
  auth.logout()
  toast.info('Signed out', 'You have been signed out successfully.')
  router.push('/')
}
</script>
