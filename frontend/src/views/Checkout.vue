<template>
  <MainLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="font-display text-2xl font-bold text-neutral-900 mb-6">Checkout</h1>

      <EmptyState v-if="cart.isEmpty" title="Your cart is empty" description="Add products to your cart before checking out." icon="🛒">
        <template #action>
          <router-link to="/shop" class="inline-block bg-duhahe-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-duhahe-700">Start Shopping</router-link>
        </template>
      </EmptyState>

      <form v-else class="grid lg:grid-cols-3 gap-8" @submit.prevent="placeOrder">
        <div class="lg:col-span-2 space-y-6">
          <!-- Shipping address -->
          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-semibold text-neutral-900">Shipping Address</h2>
              <button type="button" @click="showAddressForm = !showAddressForm" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">
                {{ showAddressForm ? 'Cancel' : '+ New address' }}
              </button>
            </div>

            <p v-if="addresses.length === 0 && !showAddressForm" class="text-sm text-neutral-500">No saved addresses. Add a delivery address to continue.</p>

            <div v-else-if="addresses.length" class="grid sm:grid-cols-2 gap-3">
              <label v-for="addr in addresses" :key="addr.id" class="flex gap-3 p-4 rounded-lg border cursor-pointer transition-colors" :class="selectedAddressId === addr.id ? 'border-duhahe-500 bg-duhahe-50' : 'border-neutral-200 hover:border-neutral-300'">
                <input v-model="selectedAddressId" type="radio" :value="addr.id" class="mt-1 text-duhahe-600" />
                <span class="text-sm">
                  <span class="flex items-center gap-2 font-semibold text-neutral-900">{{ addr.label }}<Badge v-if="addr.isDefault" variant="duhahe">Default</Badge></span>
                  <span class="block text-neutral-600 mt-1">{{ addr.recipient }} · {{ addr.phone }}</span>
                  <span class="block text-neutral-500">{{ addr.province }}, {{ addr.district }}, {{ addr.sector }}</span>
                  <span class="block text-neutral-500">{{ addr.street }}</span>
                </span>
              </label>
            </div>

            <div v-if="showAddressForm" class="mt-4 p-4 rounded-lg bg-neutral-50 border border-neutral-200 grid sm:grid-cols-2 gap-3">
              <input v-model="newAddress.label" placeholder="Label (Home, Office)" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
              <input v-model="newAddress.recipient" placeholder="Recipient name" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
              <input v-model="newAddress.phone" placeholder="Phone" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
              <input v-model="newAddress.province" placeholder="Province" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
              <input v-model="newAddress.district" placeholder="District" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
              <input v-model="newAddress.sector" placeholder="Sector" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
              <input v-model="newAddress.street" placeholder="Street / House" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm sm:col-span-2" required />
              <label class="flex items-center gap-2 text-sm text-neutral-600 sm:col-span-2">
                <input v-model="newAddress.isDefault" type="checkbox" class="rounded text-duhahe-600" /> Set as default address
              </label>
              <div class="sm:col-span-2">
                <button type="button" @click="saveAddress" :disabled="savingAddress" class="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 disabled:opacity-50">{{ savingAddress ? 'Saving...' : 'Save address' }}</button>
              </div>
            </div>
          </section>

          <!-- Payment method -->
          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <h2 class="font-semibold text-neutral-900 mb-4">Payment Method</h2>
            <div class="grid sm:grid-cols-2 gap-3">
              <label v-for="m in paymentMethods" :key="m.id" class="flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors" :class="paymentMethod === m.id ? 'border-duhahe-500 bg-duhahe-50' : 'border-neutral-200 hover:border-neutral-300'">
                <input v-model="paymentMethod" type="radio" :value="m.id" class="text-duhahe-600" />
                <span class="text-xl">{{ m.icon }}</span>
                <span class="text-sm">
                  <span class="block font-semibold text-neutral-900">{{ m.name }}</span>
                  <span class="block text-xs text-neutral-500">{{ m.description }}</span>
                </span>
              </label>
            </div>
          </section>

          <!-- Order notes -->
          <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
            <h2 class="font-semibold text-neutral-900 mb-3">Order Notes</h2>
            <textarea v-model="notes" rows="3" placeholder="Optional delivery instructions..." class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-duhahe-500 focus:outline-none"></textarea>
          </section>
        </div>

        <!-- Summary -->
        <aside class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 sticky top-24 space-y-4">
            <h2 class="font-semibold text-neutral-900">Order Summary</h2>
            <div class="space-y-3 max-h-64 overflow-y-auto pr-1">
              <div v-for="item in cart.items" :key="item.id" class="flex gap-3 items-center text-sm">
                <img :src="item.image" :alt="item.name" class="w-12 h-12 rounded-lg object-cover bg-neutral-100 flex-shrink-0" />
                <div class="flex-grow min-w-0">
                  <p class="text-neutral-900 truncate">{{ item.name }}</p>
                  <p class="text-xs text-neutral-500">Qty {{ item.quantity }}</p>
                </div>
                <span class="font-medium text-neutral-900">{{ formatPrice(item.price * item.quantity) }}</span>
              </div>
            </div>
            <div class="border-t border-neutral-200 pt-4 space-y-2 text-sm">
              <div class="flex justify-between"><span class="text-neutral-600">Subtotal</span><span class="font-medium">{{ formatPrice(cart.subtotal) }}</span></div>
              <div v-if="cart.discountAmount > 0" class="flex justify-between"><span class="text-neutral-600">Discount ({{ cart.couponCode }})</span><span class="font-medium text-green-600">-{{ formatPrice(cart.discountAmount) }}</span></div>
              <div class="flex justify-between"><span class="text-neutral-600">Delivery</span><span class="font-medium">{{ deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee) }}</span></div>
              <div class="flex justify-between text-lg font-bold text-neutral-900 border-t border-neutral-200 pt-3"><span>Total</span><span>{{ formatPrice(total) }}</span></div>
            </div>
            <button type="submit" :disabled="submitting || !selectedAddressId" class="w-full bg-duhahe-600 text-white py-3 rounded-lg font-semibold hover:bg-duhahe-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {{ submitting ? 'Placing order...' : `Place Order · ${formatPrice(total)}` }}
            </button>
            <p v-if="!selectedAddressId" class="text-xs text-amber-600 text-center">Select or add a shipping address to place your order.</p>
          </div>
        </aside>
      </form>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Badge from '@/components/common/Badge.vue'
import { useCartStore } from '@/stores/cart'
import { useToast } from '@/composables/useToast'
import { customerService } from '@/services/customerService'
import { orderService } from '@/services/orderService'
import { paymentService } from '@/services/paymentService'
import { SETTINGS } from '@/services/mock/seed'
import { errorMessage, formatPrice } from '@/utils/format'

const router = useRouter()
const cart = useCartStore()
const toast = useToast()

const addresses = ref([])
const selectedAddressId = ref(null)
const showAddressForm = ref(false)
const savingAddress = ref(false)
const newAddress = ref({ label: 'Home', recipient: '', phone: '', province: 'Kigali', district: '', sector: '', street: '', isDefault: true })
const paymentMethods = ref([])
const paymentMethod = ref('mobile_money')
const notes = ref('')
const submitting = ref(false)

const deliveryFee = computed(() => {
  if (cart.freeShipping || cart.subtotal >= SETTINGS.freeDeliveryThreshold) return 0
  return SETTINGS.deliveryFee
})
const total = computed(() => Math.max(0, cart.subtotal - cart.discountAmount + deliveryFee.value))

async function loadAddresses() {
  try {
    const res = await customerService.getAddresses()
    addresses.value = res.data || []
    const def = addresses.value.find((a) => a.isDefault) || addresses.value[0]
    selectedAddressId.value = def ? def.id : null
  } catch (err) {
    toast.error('Could not load addresses', errorMessage(err))
  }
}

async function saveAddress() {
  savingAddress.value = true
  try {
    const saved = await customerService.addAddress(newAddress.value)
    addresses.value.push(saved)
    selectedAddressId.value = saved.id
    showAddressForm.value = false
    newAddress.value = { label: 'Home', recipient: '', phone: '', province: 'Kigali', district: '', sector: '', street: '', isDefault: false }
    toast.success('Address saved')
  } catch (err) {
    toast.error('Could not save address', errorMessage(err))
  } finally {
    savingAddress.value = false
  }
}

async function placeOrder() {
  const address = addresses.value.find((a) => a.id === selectedAddressId.value)
  if (!address) {
    toast.warning('Address required', 'Select a shipping address first.')
    return
  }
  submitting.value = true
  try {
    const order = await orderService.createOrder({
      items: cart.items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      discount: cart.discountAmount,
      deliveryFee: deliveryFee.value,
      paymentMethod: paymentMethod.value,
      shippingAddress: address,
      couponCode: cart.couponCode,
      notes: notes.value,
    })
    try {
      await paymentService.initiatePayment(order.id, paymentMethod.value)
    } catch {
      // Order is placed; payment can be retried from the order page.
    }
    cart.clear()
    toast.success('Order placed', `Order ${order.orderNumber} was created successfully.`)
    router.push(`/customer/orders/${order.id}`)
  } catch (err) {
    toast.error('Order failed', errorMessage(err))
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  cart.setDeliveryCharge(deliveryFee.value)
  await loadAddresses()
  try {
    const res = await paymentService.getPaymentMethods()
    paymentMethods.value = res.data || []
  } catch {
    paymentMethods.value = []
  }
})
</script>
