<template>
  <MainLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="font-display text-2xl font-bold text-neutral-900 mb-8">Shopping Cart</h1>

      <EmptyState v-if="cart.isEmpty" title="Your cart is empty" description="Looks like you haven't added any items to your cart yet. Explore our marketplace to find something you love." icon="🛒">
        <template #action>
          <router-link to="/shop" class="inline-block bg-duhahe-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-duhahe-700 transition-colors">Start Shopping</router-link>
        </template>
      </EmptyState>

      <div v-else class="grid lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-4">
          <div class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h2 class="font-semibold text-neutral-900">Items ({{ cart.itemCount }})</h2>
              <button @click="cart.clear()" class="text-sm text-red-600 hover:text-red-700">Clear cart</button>
            </div>
            <div class="divide-y divide-neutral-100">
              <div v-for="item in cart.items" :key="item.id" class="p-5 flex gap-4 items-center">
                <router-link :to="`/product/${item.id}`" class="flex-shrink-0">
                  <img :src="item.image" :alt="item.name" class="w-24 h-24 object-cover rounded-lg bg-neutral-100" />
                </router-link>
                <div class="flex-grow min-w-0">
                  <router-link :to="`/product/${item.id}`" class="text-sm font-medium text-neutral-900 line-clamp-2 hover:text-duhahe-600">{{ item.name }}</router-link>
                  <p class="text-sm text-neutral-500 mt-1">{{ formatPrice(item.price) }}</p>
                  <div class="mt-3 flex items-center gap-3">
                    <button @click="cart.decreaseQuantity(item.id)" class="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center hover:bg-neutral-50">−</button>
                    <span class="w-8 text-center text-sm font-medium">{{ item.quantity }}</span>
                    <button @click="cart.increaseQuantity(item.id)" :disabled="item.quantity >= (item.stock || 999)" class="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center hover:bg-neutral-50 disabled:opacity-40">+</button>
                    <button @click="cart.removeItem(item.id)" class="text-sm text-neutral-400 hover:text-red-600 ml-2">Remove</button>
                  </div>
                </div>
                <span class="text-sm font-semibold text-neutral-900 flex-shrink-0">{{ formatPrice(item.price * item.quantity) }}</span>
              </div>
            </div>
          </div>
          <router-link to="/shop" class="inline-flex items-center gap-1 text-sm text-duhahe-600 hover:text-duhahe-700 font-medium">&larr; Continue shopping</router-link>
        </div>

        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 sticky top-24 space-y-5">
            <h3 class="font-semibold text-neutral-900">Order Summary</h3>

            <div v-if="!cart.freeShipping && cart.subtotal < freeDeliveryThreshold" class="p-3 rounded-lg bg-duhahe-50 text-xs text-duhahe-800">
              Add <strong>{{ formatPrice(freeDeliveryThreshold - cart.subtotal) }}</strong> more for free delivery.
            </div>
            <div v-else class="p-3 rounded-lg bg-green-50 text-xs text-green-700">🎉 You qualify for free delivery!</div>

            <div class="space-y-3 text-sm">
              <div class="flex justify-between"><span class="text-neutral-600">Subtotal</span><span class="font-medium text-neutral-900">{{ formatPrice(cart.subtotal) }}</span></div>
              <div v-if="cart.discountAmount > 0" class="flex justify-between"><span class="text-neutral-600">Discount ({{ cart.couponCode }})</span><span class="font-medium text-green-600">-{{ formatPrice(cart.discountAmount) }}</span></div>
              <div class="flex justify-between"><span class="text-neutral-600">Delivery</span><span class="font-medium text-neutral-900">{{ cart.deliveryCharge === 0 ? 'Free' : formatPrice(cart.deliveryCharge) }}</span></div>
            </div>

            <div class="border-t border-neutral-200 pt-4">
              <div class="flex justify-between text-lg font-bold text-neutral-900 mb-4"><span>Total</span><span>{{ formatPrice(cart.total) }}</span></div>
            </div>

            <!-- Coupon -->
            <div v-if="cart.couponCode" class="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200 text-sm">
              <span class="text-green-700 font-medium">✓ {{ cart.couponCode }} applied</span>
              <button @click="cart.removeCoupon()" class="text-xs text-red-600 hover:underline">Remove</button>
            </div>
            <div v-else class="flex gap-2">
              <input v-model="couponInput" type="text" placeholder="Promo code (WELCOME10)" class="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-duhahe-500 focus:outline-none" @keyup.enter="applyCoupon" />
              <button @click="applyCoupon" :disabled="couponLoading" class="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 disabled:opacity-50">{{ couponLoading ? '...' : 'Apply' }}</button>
            </div>

            <button @click="router.push('/checkout')" class="w-full bg-duhahe-600 text-white py-3 rounded-lg font-semibold hover:bg-duhahe-700 transition-colors">Proceed to Checkout</button>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useToast } from '@/composables/useToast'
import MainLayout from '@/components/layout/MainLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { customerService } from '@/services/customerService'
import { SETTINGS } from '@/services/mock/seed'
import { errorMessage, formatPrice } from '@/utils/format'

const router = useRouter()
const cart = useCartStore()
const toast = useToast()
const couponInput = ref('')
const couponLoading = ref(false)
const freeDeliveryThreshold = SETTINGS.freeDeliveryThreshold

async function applyCoupon() {
  const code = couponInput.value.trim()
  if (!code) return
  couponLoading.value = true
  try {
    const result = await customerService.validateCoupon(code, cart.subtotal)
    cart.applyCoupon(result.code, result.discount, result.freeShipping)
    toast.success('Coupon applied', result.description)
    couponInput.value = ''
  } catch (err) {
    toast.error('Coupon error', errorMessage(err))
  } finally {
    couponLoading.value = false
  }
}
</script>
