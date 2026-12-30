<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">All Orders</h2>
      <select v-model="activeStatus" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
        <option value="">All statuses</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ formatStatus(s) }}</option>
      </select>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading orders..." />
    <EmptyState v-else-if="!filtered.length" title="No orders found" description="No orders match this filter." icon="📦" />

    <div v-else class="space-y-4">
      <article v-for="order in filtered" :key="order.id" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="font-semibold text-neutral-900">{{ order.orderNumber }}</p>
            <p class="text-xs text-neutral-500">{{ order.customerName }} ({{ order.customerEmail }}) · {{ formatDateTime(order.createdAt) }}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-sm font-semibold text-neutral-900">{{ formatPrice(order.total) }}</span>
            <StatusBadge :status="order.status" />
            <select :value="order.status" @change="updateStatus(order, $event.target.value)" class="px-2 py-1.5 border border-neutral-300 rounded-lg text-xs bg-white">
              <option v-for="s in statuses" :key="s" :value="s">{{ formatStatus(s) }}</option>
            </select>
          </div>
        </div>
        <div class="mt-4 pt-4 border-t border-neutral-100 grid md:grid-cols-2 gap-4 text-sm">
          <div class="space-y-1">
            <div v-for="item in order.items" :key="item.productId" class="flex items-center gap-2 text-neutral-600">
              <span class="flex-grow truncate">{{ item.name }} × {{ item.quantity }}</span>
              <span class="font-medium text-neutral-900">{{ formatPrice(item.price * item.quantity) }}</span>
            </div>
          </div>
          <div class="md:text-right text-neutral-500 space-y-1">
            <p>Payment: {{ formatStatus(order.paymentMethod) }} · <StatusBadge :status="order.paymentStatus" /></p>
            <p v-if="order.shippingAddress">Ship to: {{ order.shippingAddress.district }}, {{ order.shippingAddress.province }}</p>
          </div>
        </div>
      </article>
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
const orders = ref([])
const activeStatus = ref('')
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

const filtered = computed(() => {
  if (!activeStatus.value) return orders.value
  return orders.value.filter((o) => o.status === activeStatus.value)
})

async function load() {
  loading.value = true
  try {
    const res = await adminService.getOrders()
    orders.value = res.data || []
  } catch (err) {
    orders.value = []
    toast.error('Could not load orders', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function updateStatus(order, status) {
  if (status === order.status) return
  try {
    const updated = await adminService.updateOrderStatus(order.id, status)
    order.status = updated.status || status
    toast.success('Order updated', `${order.orderNumber} is now ${formatStatus(status)}.`)
  } catch (err) {
    toast.error('Could not update order', errorMessage(err))
    await load()
  }
}

onMounted(load)
</script>
