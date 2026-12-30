<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading dashboard..." />
    <div v-else class="space-y-6">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" :value="formatPrice(stats.totalRevenue)" icon="💰" />
        <StatCard label="Total Orders" :value="stats.totalOrders" icon="📦" />
        <StatCard label="Customers" :value="stats.totalCustomers" icon="👥" />
        <StatCard label="Sellers" :value="stats.totalSellers" icon="🏪" />
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Products" :value="stats.totalProducts" icon="🛍️" />
        <StatCard label="Pending Orders" :value="stats.pendingOrders" icon="⏳" />
        <StatCard label="Low Stock" :value="stats.lowStock" subtitle="10 units or fewer" icon="⚠️" />
        <StatCard label="Avg Order Value" :value="formatPrice(avgOrderValue)" icon="📊" />
      </div>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <h2 class="font-semibold text-neutral-900 mb-4">Monthly Revenue</h2>
        <div class="flex items-end gap-2 h-48">
          <div v-for="bar in salesChart" :key="bar.label" class="flex-1 flex flex-col items-center gap-2">
            <span class="text-[10px] text-neutral-400">{{ shortPrice(bar.amount) }}</span>
            <div class="w-full bg-duhahe-500 rounded-t-md" :style="{ height: barHeight(bar.amount) }"></div>
            <span class="text-xs text-neutral-500">{{ bar.label }}</span>
          </div>
        </div>
      </section>

      <div class="grid lg:grid-cols-2 gap-6">
        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm">
          <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
            <h2 class="font-semibold text-neutral-900">Recent Orders</h2>
            <router-link to="/admin/orders" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">View all &rarr;</router-link>
          </div>
          <EmptyState v-if="!recentOrders.length" title="No orders yet" description="Orders will appear here." icon="📦" />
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

        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm">
          <h2 class="font-semibold text-neutral-900 px-5 py-4 border-b border-neutral-200">Top Products</h2>
          <EmptyState v-if="!topProducts.length" title="No products" description="Products will appear here." icon="🛍️" />
          <div v-else class="divide-y divide-neutral-100">
            <div v-for="p in topProducts" :key="p.id" class="flex items-center gap-3 px-5 py-3">
              <img :src="p.image" :alt="p.name" class="w-10 h-10 rounded-lg object-cover bg-neutral-100" />
              <div class="flex-grow min-w-0">
                <p class="text-sm font-medium text-neutral-900 truncate">{{ p.name }}</p>
                <p class="text-xs text-neutral-500">{{ p.category }}</p>
              </div>
              <span class="text-sm font-semibold text-neutral-900">{{ formatPrice(p.price) }}</span>
            </div>
          </div>
        </section>
      </div>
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
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const stats = ref({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, totalSellers: 0, totalProducts: 0, pendingOrders: 0, lowStock: 0 })
const recentOrders = ref([])
const topProducts = ref([])
const salesChart = ref([])

const avgOrderValue = computed(() => stats.value.totalOrders ? stats.value.totalRevenue / stats.value.totalOrders : 0)
const maxAmount = computed(() => Math.max(1, ...salesChart.value.map((b) => b.amount)))
function barHeight(amount) {
  return `${Math.max(4, Math.round((amount / maxAmount.value) * 130))}px`
}
function shortPrice(value) {
  return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
}

onMounted(async () => {
  try {
    const res = await adminService.getDashboard()
    stats.value = res.stats || stats.value
    recentOrders.value = res.recentOrders || []
    topProducts.value = res.topProducts || []
    salesChart.value = res.salesChart || []
  } catch (err) {
    toast.error('Could not load dashboard', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
