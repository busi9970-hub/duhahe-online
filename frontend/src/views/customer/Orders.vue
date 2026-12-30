<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">My Orders</h2>
      <div class="flex flex-wrap gap-2">
        <button v-for="tab in tabs" :key="tab.value" @click="activeStatus = tab.value; loadOrders()" class="px-3 py-1.5 rounded-lg text-sm border transition-colors" :class="activeStatus === tab.value ? 'bg-duhahe-600 text-white border-duhahe-600' : 'bg-white text-neutral-600 border-neutral-300 hover:bg-neutral-50'">{{ tab.label }}</button>
      </div>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading orders..." />
    <EmptyState v-else-if="!orders.length" title="No orders found" description="You have no orders in this category yet." icon="📦">
      <template #action>
        <router-link to="/shop" class="inline-block bg-duhahe-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Start Shopping</router-link>
      </template>
    </EmptyState>

    <div v-else class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
      <div class="hidden md:grid grid-cols-12 gap-3 px-5 py-3 bg-neutral-50 border-b border-neutral-200 text-xs font-semibold uppercase tracking-wider text-neutral-500">
        <span class="col-span-3">Order</span>
        <span class="col-span-2">Date</span>
        <span class="col-span-2">Total</span>
        <span class="col-span-2">Payment</span>
        <span class="col-span-3">Status</span>
      </div>
      <div class="divide-y divide-neutral-100">
        <router-link v-for="order in orders" :key="order.id" :to="`/customer/orders/${order.id}`" class="grid md:grid-cols-12 gap-2 md:gap-3 px-5 py-4 items-center hover:bg-neutral-50">
          <div class="md:col-span-3">
            <p class="text-sm font-semibold text-neutral-900">{{ order.orderNumber }}</p>
            <p class="text-xs text-neutral-500">{{ order.items?.length || 0 }} item(s)</p>
          </div>
          <p class="md:col-span-2 text-sm text-neutral-600">{{ formatDate(order.createdAt) }}</p>
          <p class="md:col-span-2 text-sm font-semibold text-neutral-900">{{ formatPrice(order.total) }}</p>
          <div class="md:col-span-2"><StatusBadge :status="order.paymentStatus" /></div>
          <div class="md:col-span-3"><StatusBadge :status="order.status" /></div>
        </router-link>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import Loading from '@/components/ui/Loading.vue'
import { orderService } from '@/services/orderService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const orders = ref([])
const activeStatus = ref('')

const tabs = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
]

async function loadOrders() {
  loading.value = true
  try {
    const params = activeStatus.value ? { status: activeStatus.value } : {}
    const res = await orderService.getMyOrders(params)
    orders.value = res.data || []
  } catch (err) {
    orders.value = []
    toast.error('Could not load orders', errorMessage(err))
  } finally {
    loading.value = false
  }
}

onMounted(loadOrders)
</script>
