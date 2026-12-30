<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading dashboard..." />
    <div v-else class="space-y-6">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Orders" :value="stats.totalOrders" icon="📦" />
        <StatCard label="Total Spent" :value="formatPrice(stats.totalSpent)" icon="💰" />
        <StatCard label="Active Orders" :value="stats.pendingOrders" icon="🚚" />
        <StatCard label="Wishlist Items" :value="stats.wishlistCount" icon="❤️" />
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 bg-white rounded-xl border border-neutral-200 shadow-sm">
          <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
            <h2 class="font-semibold text-neutral-900">Recent Orders</h2>
            <router-link to="/customer/orders" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">View all &rarr;</router-link>
          </div>
          <EmptyState v-if="!recentOrders.length" title="No orders yet" description="Your recent orders will appear here." icon="📦" />
          <div v-else class="divide-y divide-neutral-100">
            <router-link v-for="order in recentOrders" :key="order.id" :to="`/customer/orders/${order.id}`" class="flex items-center justify-between gap-4 px-5 py-3 hover:bg-neutral-50">
              <div class="min-w-0">
                <p class="text-sm font-medium text-neutral-900">{{ order.orderNumber }}</p>
                <p class="text-xs text-neutral-500">{{ formatDate(order.createdAt) }} · {{ order.items?.length || 0 }} item(s)</p>
              </div>
              <div class="flex items-center gap-3 flex-shrink-0">
                <span class="text-sm font-semibold text-neutral-900">{{ formatPrice(order.total) }}</span>
                <StatusBadge :status="order.status" />
              </div>
            </router-link>
          </div>
        </section>

        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
          <h2 class="font-semibold text-neutral-900 mb-4">Quick Links</h2>
          <div class="space-y-2 text-sm">
            <router-link to="/customer/orders" class="block px-3 py-2 rounded-lg hover:bg-neutral-50 text-neutral-700">📦 My Orders</router-link>
            <router-link to="/customer/wishlist" class="block px-3 py-2 rounded-lg hover:bg-neutral-50 text-neutral-700">❤️ Wishlist</router-link>
            <router-link to="/customer/addresses" class="block px-3 py-2 rounded-lg hover:bg-neutral-50 text-neutral-700">📍 Addresses</router-link>
            <router-link to="/customer/reviews" class="block px-3 py-2 rounded-lg hover:bg-neutral-50 text-neutral-700">⭐ My Reviews</router-link>
            <router-link to="/customer/settings" class="block px-3 py-2 rounded-lg hover:bg-neutral-50 text-neutral-700">⚙️ Account Settings</router-link>
          </div>
        </section>
      </div>

      <section v-if="recommendations.length">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display text-lg font-bold text-neutral-900">Recommended for You</h2>
          <router-link to="/shop" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">Browse shop &rarr;</router-link>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <ProductCard v-for="p in recommendations" :key="p.id" :product="p" />
        </div>
      </section>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import StatCard from '@/components/common/StatCard.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import ProductCard from '@/components/product/ProductCard.vue'
import { customerService } from '@/services/customerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const stats = ref({ totalOrders: 0, totalSpent: 0, pendingOrders: 0, wishlistCount: 0 })
const recentOrders = ref([])
const recommendations = ref([])

onMounted(async () => {
  try {
    const res = await customerService.getDashboard()
    stats.value = res.stats || stats.value
    recentOrders.value = res.recentOrders || []
    recommendations.value = res.recommendations || []
  } catch (err) {
    toast.error('Could not load dashboard', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
