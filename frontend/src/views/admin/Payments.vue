<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">Payments</h2>
      <select v-model="activeStatus" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
        <option value="">All statuses</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
        <option value="failed">Failed</option>
        <option value="refunded">Refunded</option>
      </select>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading payments..." />
    <EmptyState v-else-if="!filtered.length" title="No payments found" description="Payments will appear here after orders are placed." icon="💳" />

    <div v-else class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th class="text-left px-4 py-3 font-semibold">Reference</th>
            <th class="text-left px-4 py-3 font-semibold">Order</th>
            <th class="text-left px-4 py-3 font-semibold">Customer</th>
            <th class="text-left px-4 py-3 font-semibold">Method</th>
            <th class="text-right px-4 py-3 font-semibold">Amount</th>
            <th class="text-left px-4 py-3 font-semibold">Status</th>
            <th class="text-left px-4 py-3 font-semibold">Date</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          <tr v-for="p in filtered" :key="p.id" class="hover:bg-neutral-50">
            <td class="px-4 py-3 font-medium text-neutral-900">{{ p.reference }}</td>
            <td class="px-4 py-3 text-neutral-600">{{ p.orderNumber }}</td>
            <td class="px-4 py-3 text-neutral-600">{{ p.customerName }}</td>
            <td class="px-4 py-3 text-neutral-600">{{ formatStatus(p.method) }}</td>
            <td class="px-4 py-3 text-right font-semibold text-neutral-900">{{ formatPrice(p.amount) }}</td>
            <td class="px-4 py-3"><StatusBadge :status="p.status" /></td>
            <td class="px-4 py-3 text-neutral-500">{{ formatDateTime(p.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import Loading from '@/components/ui/Loading.vue'
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDateTime, formatPrice, formatStatus } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const payments = ref([])
const activeStatus = ref('')

const filtered = computed(() => {
  if (!activeStatus.value) return payments.value
  return payments.value.filter((p) => p.status === activeStatus.value)
})

onMounted(async () => {
  try {
    const res = await adminService.getPayments()
    payments.value = res.data || []
  } catch (err) {
    toast.error('Could not load payments', errorMessage(err))
  } finally {
    loading.value = false
  }
})
</script>
