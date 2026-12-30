<template>
  <DashboardLayout>
    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading order..." />
    <EmptyState v-else-if="!order" title="Order not found" description="This order may have been removed." icon="📦">
      <template #action>
        <router-link to="/customer/orders" class="inline-block bg-duhahe-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Back to Orders</router-link>
      </template>
    </EmptyState>

    <div v-else class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <router-link to="/customer/orders" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">&larr; Back to orders</router-link>
          <h2 class="font-display text-xl font-bold text-neutral-900 mt-1">{{ order.orderNumber }}</h2>
          <p class="text-sm text-neutral-500">Placed {{ formatDateTime(order.createdAt) }}</p>
        </div>
        <div class="flex items-center gap-3">
          <StatusBadge :status="order.status" />
          <button v-if="canCancel" @click="cancelOrder" :disabled="cancelling" class="px-4 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50">{{ cancelling ? 'Cancelling...' : 'Cancel order' }}</button>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
            <h3 class="px-5 py-4 font-semibold text-neutral-900 border-b border-neutral-200">Items</h3>
            <div class="divide-y divide-neutral-100">
              <div v-for="item in order.items" :key="item.productId" class="px-5 py-4 flex items-center gap-4">
                <img :src="item.image" :alt="item.name" class="w-16 h-16 rounded-lg object-cover bg-neutral-100 flex-shrink-0" />
                <div class="flex-grow min-w-0">
                  <router-link :to="`/product/${item.productId}`" class="text-sm font-medium text-neutral-900 hover:text-duhahe-600">{{ item.name }}</router-link>
                  <p class="text-xs text-neutral-500">Qty {{ item.quantity }} × {{ formatPrice(item.price) }}</p>
                </div>
                <span class="text-sm font-semibold text-neutral-900">{{ formatPrice(item.price * item.quantity) }}</span>
              </div>
            </div>
          </section>

          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
            <h3 class="font-semibold text-neutral-900 mb-4">Order Timeline</h3>
            <ol class="space-y-4">
              <li v-for="(step, i) in history" :key="i" class="flex gap-3">
                <span class="mt-1 w-2.5 h-2.5 rounded-full bg-duhahe-500 flex-shrink-0"></span>
                <div>
                  <p class="text-sm font-medium text-neutral-900">{{ formatStatus(step.status) }}</p>
                  <p class="text-xs text-neutral-500">{{ step.note }} · {{ formatDateTime(step.date) }}</p>
                </div>
              </li>
            </ol>
          </section>
        </div>

        <div class="space-y-6">
          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
            <h3 class="font-semibold text-neutral-900 mb-3">Summary</h3>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between"><span class="text-neutral-600">Subtotal</span><span class="font-medium">{{ formatPrice(order.subtotal) }}</span></div>
              <div v-if="order.discount > 0" class="flex justify-between"><span class="text-neutral-600">Discount</span><span class="font-medium text-green-600">-{{ formatPrice(order.discount) }}</span></div>
              <div class="flex justify-between"><span class="text-neutral-600">Delivery</span><span class="font-medium">{{ order.deliveryFee ? formatPrice(order.deliveryFee) : 'Free' }}</span></div>
              <div class="flex justify-between text-base font-bold text-neutral-900 border-t border-neutral-200 pt-2"><span>Total</span><span>{{ formatPrice(order.total) }}</span></div>
            </div>
            <div class="mt-4 pt-4 border-t border-neutral-100 text-sm space-y-1">
              <p class="text-neutral-500">Payment method: <span class="text-neutral-900 font-medium">{{ formatStatus(order.paymentMethod) }}</span></p>
              <p class="text-neutral-500">Payment status: <StatusBadge :status="order.paymentStatus" /></p>
            </div>
          </section>

          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
            <h3 class="font-semibold text-neutral-900 mb-3">Shipping Address</h3>
            <div v-if="order.shippingAddress" class="text-sm text-neutral-600 space-y-1">
              <p class="font-medium text-neutral-900">{{ order.shippingAddress.recipient }}</p>
              <p>{{ order.shippingAddress.phone }}</p>
              <p>{{ order.shippingAddress.province }}, {{ order.shippingAddress.district }}</p>
              <p v-if="order.shippingAddress.sector">{{ order.shippingAddress.sector }}</p>
              <p>{{ order.shippingAddress.street }}</p>
            </div>
            <p v-else class="text-sm text-neutral-500">No address on file.</p>
          </section>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import Loading from '@/components/ui/Loading.vue'
import { orderService } from '@/services/orderService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDateTime, formatPrice, formatStatus } from '@/utils/format'

const route = useRoute()
const toast = useToast()
const order = ref(null)
const loading = ref(true)
const cancelling = ref(false)

const canCancel = computed(() => order.value && ['pending', 'processing'].includes(order.value.status))
const history = computed(() => (order.value?.statusHistory || []).slice().reverse())

async function loadOrder() {
  loading.value = true
  try {
    order.value = await orderService.getOrder(route.params.id)
  } catch (err) {
    order.value = null
    toast.error('Could not load order', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function cancelOrder() {
  cancelling.value = true
  try {
    order.value = await orderService.cancelOrder(order.value.id)
    toast.success('Order cancelled', `Order ${order.value.orderNumber} was cancelled.`)
  } catch (err) {
    toast.error('Could not cancel order', errorMessage(err))
  } finally {
    cancelling.value = false
  }
}

watch(() => route.params.id, loadOrder)
onMounted(loadOrder)
</script>
