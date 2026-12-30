<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading dashboard..." />
    <div v-else class="space-y-6">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" :value="formatPrice(stats.totalRevenue)" icon="💰" />
        <StatCard label="Total Orders" :value="stats.totalOrders" icon="📦" />
        <StatCard label="Products" :value="stats.totalProducts" icon="🛍️" />
        <StatCard label="Low Stock" :value="stats.lowStock" subtitle="10 units or fewer" icon="⚠️" />
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
          <h2 class="font-semibold text-neutral-900 mb-4">Sales This Week</h2>
          <div class="flex items-end gap-3 h-48">
            <div v-for="bar in salesChart" :key="bar.label" class="flex-1 flex flex-col items-center gap-2">
              <span class="text-[10px] text-neutral-400">{{ shortPrice(bar.amount) }}</span>
              <div class="w-full bg-duhahe-500 rounded-t-md" :style="{ height: barHeight(bar.amount) }"></div>
              <span class="text-xs text-neutral-500">{{ bar.label }}</span>
            </div>
          </div>
        </section>

        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-neutral-900">Low Stock Alerts</h2>
            <router-link to="/seller/products" class="text-xs text-duhahe-600 font-medium">Manage</router-link>
          </div>
          <p v-if="!lowStockProducts.length" class="text-sm text-neutral-500">All products are well stocked.</p>
          <div v-else class="space-y-3">
            <router-link v-for="p in lowStockProducts" :key="p.id" :to="`/seller/products/${p.id}/edit`" class="flex items-center gap-3 text-sm hover:text-duhahe-600">
              <img :src="p.image" :alt="p.name" class="w-10 h-10 rounded-lg object-cover bg-neutral-100" />
              <span class="flex-grow truncate text-neutral-800">{{ p.name }}</span>
            </router-link>
          </div>
        </section>
      </div>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm">
        <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
          <h2 class="font-semibold text-neutral-900">Recent Orders</h2>
          <router-link to="/seller/orders" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">View all &rarr;</router-link>
        </div>
        <EmptyState v-if="!recentOrders.length" title="No orders yet" description="Orders for your products will appear here." icon="📦" />
        <div v-else class="divide-y divide-neutral-100">
          <div v-for="order in recentOrders" :key="order.id" class="flex items-center justify-between gap-4 px-5 py-3">
            <div class="min-w-0">
              <p class="text-sm font-medium text-neutral-900">{{ order.orderNumber }}</p>
              <p class="text-xs text-neutral-500">{{ order.customerName }} · {{ formatDate(order.createdAt) }}</p>
            </div>
            <div class="flex items-center gap-3 flex-shrink-0">
              <span class="text-sm font-semibold text-neutral-900">{{ formatPrice(order.total) }}</span>
              <StatusBadge :status="order.status" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import StatCard from '@/components/common/StatCard.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const stats = ref({ totalProducts: 0, totalOrders: 0, totalRevenue: 0, lowStock: 0, pendingOrders: 0 })
const recentOrders = ref([])
const lowStockProducts = ref([])
const salesChart = ref([])

const maxAmount = computed(() => Math.max(1, ...salesChart.value.map((b) => b.amount)))
function barHeight(amount) {
  return `${Math.max(4, Math.round((amount / maxAmount.value) * 130))}px`
}
function shortPrice(value) {
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
}

onMounted(async () => {
  try {
    const res = await sellerService.getDashboard()
    stats.value = res.stats || stats.value
    recentOrders.value = res.recentOrders || []
    lowStockProducts.value = res.lowStockProducts || []
    salesChart.value = res.salesChart || []
  } catch (err) {
    toast.error('Could not load dashboard', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
