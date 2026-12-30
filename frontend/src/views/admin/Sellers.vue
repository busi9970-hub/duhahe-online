<template>
  <DashboardLayout>
    <div class="mb-5">
      <h2 class="font-display text-lg font-bold text-neutral-900">Sellers</h2>
      <p class="text-sm text-neutral-500 mt-1">{{ sellers.length }} seller(s) on the platform</p>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading sellers..." />
    <EmptyState v-else-if="!sellers.length" title="No sellers found" description="Registered sellers will appear here." icon="🏪" />

    <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <article v-for="s in sellers" :key="s.id" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="font-semibold text-neutral-900 truncate">{{ s.storeName || s.name }}</p>
            <p class="text-xs text-neutral-500 truncate">{{ s.name }}</p>
          </div>
          <StatusBadge :status="s.status" />
        </div>
        <div class="mt-4 space-y-1 text-sm text-neutral-600">
          <p>📧 {{ s.email }}</p>
          <p>📞 {{ s.phone || '—' }}</p>
          <p>🛍️ {{ s.productCount }} product(s)</p>
          <p>⭐ {{ s.rating ?? '—' }} rating</p>
        </div>
        <div class="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between">
          <span class="text-xs text-neutral-400">Joined {{ formatDate(s.createdAt) }}</span>
          <button @click="toggleStatus(s)" class="text-sm font-medium" :class="s.status === 'suspended' || s.status === 'rejected' ? 'text-green-600 hover:text-green-700' : 'text-red-600 hover:text-red-700'">
            {{ s.status === 'suspended' || s.status === 'rejected' ? 'Approve' : 'Suspend' }}
          </button>
        </div>
      </article>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import Loading from '@/components/ui/Loading.vue'
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const sellers = ref([])

async function load() {
  loading.value = true
  try {
    const res = await adminService.getSellers()
    sellers.value = res.data || []
  } catch (err) {
    toast.error('Could not load sellers', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function toggleStatus(seller) {
  const reactivating = seller.status === 'suspended' || seller.status === 'rejected'
  const next = reactivating ? 'approved' : 'suspended'
  if (!window.confirm(`${reactivating ? 'Approve' : 'Suspend'} ${seller.storeName || seller.name}?`)) return
  try {
    const updated = await adminService.updateSellerStatus(seller.id, next)
    seller.status = updated.status || next
    toast.success('Seller updated', `${seller.storeName || seller.name} is now ${seller.status}.`)
  } catch (err) {
    toast.error('Could not update seller', errorMessage(err))
  }
}

onMounted(load)
</script>
