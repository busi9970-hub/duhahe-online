<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading sales..." />
    <div v-else class="space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" :value="formatPrice(data.totalRevenue)" icon="💰" />
        <StatCard label="Units Sold" :value="data.totalUnits" icon="📦" />
        <StatCard label="Orders" :value="data.ordersCount" icon="🧾" />
      </div>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <h2 class="font-semibold text-neutral-900 mb-4">Daily Revenue</h2>
        <div class="flex items-end gap-3 h-48">
          <div v-for="bar in data.daily" :key="bar.date" class="flex-1 flex flex-col items-center gap-2">
            <span class="text-[10px] text-neutral-400">{{ shortPrice(bar.revenue) }}</span>
            <div class="w-full bg-duhahe-500 rounded-t-md" :style="{ height: barHeight(bar.revenue) }"></div>
            <span class="text-xs text-neutral-500">{{ bar.date }}</span>
          </div>
        </div>
      </section>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
        <h2 class="font-semibold text-neutral-900 px-5 py-4 border-b border-neutral-200">Sales by Product</h2>
        <EmptyState v-if="!data.byProduct?.length" title="No sales data" description="Sales figures will appear once you receive orders." icon="📈" />
        <table v-else class="w-full text-sm">
          <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
            <tr>
              <th class="text-left px-4 py-3 font-semibold">Product</th>
              <th class="text-left px-4 py-3 font-semibold">Category</th>
              <th class="text-right px-4 py-3 font-semibold">Units Sold</th>
              <th class="text-right px-4 py-3 font-semibold">Revenue</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-100">
            <tr v-for="p in data.byProduct" :key="p.id" class="hover:bg-neutral-50">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img :src="p.image" :alt="p.name" class="w-10 h-10 rounded-lg object-cover bg-neutral-100" />
                  <span class="font-medium text-neutral-900">{{ p.name }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-neutral-600">{{ p.category }}</td>
              <td class="px-4 py-3 text-right text-neutral-700">{{ p.unitsSold }}</td>
              <td class="px-4 py-3 text-right font-semibold text-neutral-900">{{ formatPrice(p.revenue) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import StatCard from '@/components/common/StatCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const data = ref({ totalRevenue: 0, totalUnits: 0, ordersCount: 0, byProduct: [], daily: [] })

const maxDaily = computed(() => Math.max(1, ...(data.value.daily || []).map((b) => b.revenue)))
function barHeight(amount) {
  return `${Math.max(4, Math.round((amount / maxDaily.value) * 130))}px`
}
function shortPrice(value) {
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
}

onMounted(async () => {
  try {
    data.value = await sellerService.getSales()
  } catch (err) {
    toast.error('Could not load sales', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
