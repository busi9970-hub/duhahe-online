<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading reports..." />
    <div v-else class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" :value="formatPrice(report.revenue)" icon="💰" />
        <StatCard label="Orders" :value="report.orders" icon="📦" />
        <StatCard label="Avg Order Value" :value="formatPrice(report.averageOrderValue)" icon="📊" />
      </div>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <h2 class="font-semibold text-neutral-900 mb-4">Revenue Trend</h2>
        <div class="flex items-end gap-3 h-48">
          <div v-for="bar in report.monthly" :key="bar.month" class="flex-1 flex flex-col items-center gap-2">
            <span class="text-[10px] text-neutral-400">{{ shortPrice(bar.revenue) }}</span>
            <div class="w-full bg-duhahe-500 rounded-t-md" :style="{ height: barHeight(bar.revenue) }"></div>
            <span class="text-xs text-neutral-500">{{ bar.month }}</span>
          </div>
        </div>
      </section>

      <div class="grid lg:grid-cols-2 gap-6">
        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
          <h2 class="font-semibold text-neutral-900 px-5 py-4 border-b border-neutral-200">Revenue by Category</h2>
          <table class="w-full text-sm">
            <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th class="text-left px-4 py-3 font-semibold">Category</th>
                <th class="text-right px-4 py-3 font-semibold">Products</th>
                <th class="text-right px-4 py-3 font-semibold">Sold</th>
                <th class="text-right px-4 py-3 font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100">
              <tr v-for="c in report.byCategory" :key="c.name" class="hover:bg-neutral-50">
                <td class="px-4 py-3 font-medium text-neutral-900">{{ c.name }}</td>
                <td class="px-4 py-3 text-right text-neutral-600">{{ c.products }}</td>
                <td class="px-4 py-3 text-right text-neutral-600">{{ c.sold }}</td>
                <td class="px-4 py-3 text-right font-semibold text-neutral-900">{{ formatPrice(c.revenue) }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
          <h2 class="font-semibold text-neutral-900 mb-4">Orders by Status</h2>
          <div class="space-y-3">
            <div v-for="s in report.byStatus" :key="s.status" class="flex items-center gap-3">
              <StatusBadge :status="s.status" />
              <div class="flex-grow h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                <div class="h-full bg-duhahe-500 rounded-full" :style="{ width: statusWidth(s.count) }"></div>
              </div>
              <span class="text-sm font-semibold text-neutral-900 w-8 text-right">{{ s.count }}</span>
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
import Loading from '@/components/ui/Loading.vue'
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const report = ref({ revenue: 0, orders: 0, averageOrderValue: 0, byCategory: [], byStatus: [], monthly: [] })

const maxMonthly = computed(() => Math.max(1, ...(report.value.monthly || []).map((b) => b.revenue)))
const maxStatus = computed(() => Math.max(1, ...(report.value.byStatus || []).map((s) => s.count)))
function barHeight(amount) {
  return `${Math.max(4, Math.round((amount / maxMonthly.value) * 130))}px`
}
function statusWidth(count) {
  return `${Math.max(3, Math.round((count / maxStatus.value) * 100))}%`
}
function shortPrice(value) {
  return value >= 1000000 ? `${(value / 1000000).toFixed(1)}M` : value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
}

onMounted(async () => {
  try {
    report.value = await adminService.getReports()
  } catch (err) {
    toast.error('Could not load reports', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
