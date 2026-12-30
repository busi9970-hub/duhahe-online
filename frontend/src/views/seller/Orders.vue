<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">Orders</h2>
      <select v-model="activeStatus" @change="loadOrders" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading orders..." />
    <EmptyState v-else-if="!orders.length" title="No orders found" description="Orders that include your products will appear here." icon="📦" />

    <div v-else class="space-y-4">
      <article v-for="order in orders" :key="order.id" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <p class="font-semibold text-neutral-900">{{ order.orderNumber }}</p>
            <p class="text-xs text-neutral-500">{{ order.customerName }} · {{ formatDateTime(order.createdAt) }}</p>
          </div>
          <div class="flex items-center gap-3">
            <StatusBadge :status="order.status" />
            <select :value="order.status" @change="updateStatus(order, $event.target.value)" class="px-2 py-1.5 border border-neutral-300 rounded-lg text-xs bg-white">
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <div class="divide-y divide-neutral-100 border-t border-neutral-100">
          <div v-for="item in order.items" :key="item.productId" class="flex items-center gap-3 py-2 text-sm">
            <img :src="item.image" :alt="item.name" class="w-10 h-10 rounded-lg object-cover bg-neutral-100" />
            <span class="flex-grow text-neutral-800">{{ item.name }}</span>
            <span class="text-neutral-500">× {{ item.quantity }}</span>
            <span class="font-medium text-neutral-900 w-24 text-right">{{ formatPrice(item.price * item.quantity) }}</span>
          </div>
        </div>
        <div class="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100 text-sm">
          <span class="text-neutral-500">Payment: {{ formatStatus(order.paymentMethod) }} ({{ formatStatus(order.paymentStatus) }})</span>
          <span class="font-bold text-neutral-900">Total: {{ formatPrice(order.total) }}</span>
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
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDateTime, formatPrice, formatStatus } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const orders = ref([])
const activeStatus = ref('')

async function loadOrders() {
  loading.value = true
  try {
    const params = activeStatus.value ? { status: activeStatus.value } : {}
    const res = await sellerService.getOrders(params)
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
    const updated = await sellerService.updateOrderStatus(order.id, status)
    order.status = updated.status || status
    toast.success('Order updated', `${order.orderNumber} is now ${formatStatus(status)}.`)
  } catch (err) {
    toast.error('Could not update order', errorMessage(err))
    await loadOrders()
  }
}

onMounted(loadOrders)
</script>
