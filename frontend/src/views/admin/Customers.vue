<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">Customers</h2>
      <input v-model="search" type="search" placeholder="Search customers..." class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white w-64" />
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading customers..." />
    <EmptyState v-else-if="!filtered.length" title="No customers found" description="Try a different search." icon="👥" />

    <div v-else class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th class="text-left px-4 py-3 font-semibold">Customer</th>
            <th class="text-left px-4 py-3 font-semibold">Contact</th>
            <th class="text-left px-4 py-3 font-semibold">Joined</th>
            <th class="text-left px-4 py-3 font-semibold">Status</th>
            <th class="text-right px-4 py-3 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          <tr v-for="c in filtered" :key="c.id" class="hover:bg-neutral-50">
            <td class="px-4 py-3">
              <p class="font-medium text-neutral-900">{{ c.name }}</p>
              <p class="text-xs text-neutral-500">{{ c.email }}</p>
            </td>
            <td class="px-4 py-3 text-neutral-600">{{ c.phone || '—' }}</td>
            <td class="px-4 py-3 text-neutral-600">{{ formatDate(c.createdAt) }}</td>
            <td class="px-4 py-3"><StatusBadge :status="c.status" /></td>
            <td class="px-4 py-3 text-right">
              <button @click="toggleStatus(c)" class="text-sm font-medium" :class="c.status === 'suspended' ? 'text-green-600 hover:text-green-700' : 'text-red-600 hover:text-red-700'">
                {{ c.status === 'suspended' ? 'Activate' : 'Suspend' }}
              </button>
            </td>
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
import { errorMessage, formatDate } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const customers = ref([])
const search = ref('')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return customers.value
  return customers.value.filter((c) => [c.name, c.email, c.phone].some((v) => String(v || '').toLowerCase().includes(q)))
})

async function load() {
  loading.value = true
  try {
    const res = await adminService.getCustomers()
    customers.value = res.data || []
  } catch (err) {
    toast.error('Could not load customers', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function toggleStatus(customer) {
  const next = customer.status === 'suspended' ? 'active' : 'suspended'
  if (!window.confirm(`${next === 'suspended' ? 'Suspend' : 'Activate'} ${customer.name}?`)) return
  try {
    const updated = await adminService.updateCustomerStatus(customer.id, next)
    customer.status = updated.status || next
    toast.success('Customer updated', `${customer.name} is now ${customer.status}.`)
  } catch (err) {
    toast.error('Could not update customer', errorMessage(err))
  }
}

onMounted(load)
</script>
