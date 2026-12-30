<template>
  <DashboardLayout>
    <div class="mb-5">
      <h2 class="font-display text-lg font-bold text-neutral-900">My Wishlist</h2>
      <p class="text-sm text-neutral-500 mt-1">{{ items.length }} saved product(s)</p>
    </div>

    <Loading v-if="store.loading" :visible="true" :overlay="false" message="Loading wishlist..." />
    <EmptyState v-else-if="!items.length" title="Your wishlist is empty" description="Save products you love to find them here later." icon="❤️">
      <template #action>
        <router-link to="/shop" class="inline-block bg-duhahe-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Browse Products</router-link>
      </template>
    </EmptyState>

    <div v-else class="grid grid-cols-2 lg:grid-cols-4 gap-5">
      <div v-for="entry in items" :key="entry.productId" class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
        <router-link :to="`/product/${entry.product.id}`" class="block aspect-square bg-neutral-100 overflow-hidden">
          <img :src="entry.product.image" :alt="entry.product.name" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
        </router-link>
        <div class="p-4 flex flex-col flex-grow">
          <router-link :to="`/product/${entry.product.id}`" class="text-sm font-medium text-neutral-900 line-clamp-2 hover:text-duhahe-600">{{ entry.product.name }}</router-link>
          <p class="text-sm font-bold text-neutral-900 mt-1">{{ formatPrice(entry.product.price) }}</p>
          <p class="text-xs text-neutral-500 mt-0.5">{{ entry.product.category }}</p>
          <div class="mt-3 flex gap-2">
            <button @click="addToCart(entry.product)" :disabled="entry.product.stock === 0" class="flex-1 bg-duhahe-600 text-white py-2 rounded-lg text-xs font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ entry.product.stock === 0 ? 'Out of stock' : 'Add to cart' }}</button>
            <button @click="remove(entry)" class="px-3 py-2 rounded-lg border border-neutral-300 text-neutral-500 hover:text-red-600 hover:border-red-300" aria-label="Remove from wishlist">✕</button>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import { useWishlistStore } from '@/stores/wishlist'
import { useCartStore } from '@/stores/cart'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatPrice } from '@/utils/format'

const store = useWishlistStore()
const cart = useCartStore()
const toast = useToast()

const items = computed(() => store.items.filter((i) => i.product))

function addToCart(product) {
  cart.addItem(product, 1)
  toast.success('Added to cart', product.name, 2500)
}

async function remove(entry) {
  try {
    await store.toggle(entry.productId)
    toast.success('Removed from wishlist', entry.product?.name, 2500)
  } catch (err) {
    toast.error('Could not update wishlist', errorMessage(err))
  }
}

onMounted(() => store.load())
</script>
