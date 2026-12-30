<template>
  <article class="group relative flex flex-col h-full rounded-xl border border-neutral-200 bg-white shadow-sm transition-all hover:shadow-md">
    <div class="relative overflow-hidden rounded-t-lg aspect-square bg-neutral-100">
      <router-link :to="`/product/${product.id}`" class="block w-full h-full">
        <img
          :src="product.image"
          :alt="product.name"
          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </router-link>
      <div v-if="product.discount" class="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded bg-red-600 text-white text-xs font-bold shadow-sm">
        <span>-{{ product.discount }}%</span>
      </div>
      <button
        @click.stop="toggleWishlist"
        class="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center transition-colors shadow-sm"
        :class="isWishlisted ? 'text-red-600' : 'text-neutral-600 hover:text-duhahe-600'"
        :aria-label="isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :fill="isWishlisted ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      </button>
      <span v-if="product.stock === 0" class="absolute bottom-2 left-2 w-full text-center px-2 py-1 rounded bg-neutral-900/90 text-white text-xs">Out of stock</span>
    </div>
    <div class="p-4 flex flex-col flex-grow">
      <div class="flex justify-between items-start mb-1">
        <span class="text-xs font-medium text-duhahe-600">{{ product.category }}</span>
        <span v-if="product.rating" class="text-xs text-neutral-500 flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-amber-400 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 001.513.66l2.251.573c.64.164.982.886.62 1.487l-.973 1.584c-.363.601-.237 1.42.21 1.902l1.521 1.584c.396.408.727.708.95.903l1.457.584c.616.246.797.952.438 1.36l-.95 1.33c-.36.408-.944.535-1.297.228L12.692 16c-.352.273-.756.37-1.08.272l-2.312-.692a1 1 0 00-1.168 0L7.31 16.05c-.324.104-.937.18-1.297-.228l-.95-1.33c-.359-.408-.178-1.114.438-1.36l1.457-.584c.223-.195.554-.495.95-.903l1.521-1.584c.447-.482.573-1.301.21-1.902l-.973-1.584c-.362-.601-.02-1.323.62-1.487l2.251-.573a1 1 0 001.513-.66l1.07-3.292z"/></svg>{{ product.rating }}</span>
      </div>
      <router-link :to="`/product/${product.id}`">
        <h3 class="text-sm font-medium text-neutral-900 leading-tight line-clamp-2 mb-2 group-hover:text-duhahe-600 transition-colors">{{ product.name }}</h3>
      </router-link>
      <div class="mt-auto flex items-baseline gap-2">
        <span class="text-lg font-bold text-neutral-900">{{ formatPrice(product.price) }}</span>
        <span v-if="product.originalPrice" class="text-sm text-neutral-500 line-through">{{ formatPrice(product.originalPrice) }}</span>
      </div>
      <div class="mt-3 flex items-center gap-2">
        <button
          :disabled="product.stock === 0"
          @click="addToCart"
          class="flex-1 bg-duhahe-600 text-white text-sm font-medium py-2 rounded-lg disabled:bg-neutral-300 hover:bg-duhahe-700 transition-colors"
        >
          {{ product.stock === 0 ? 'Unavailable' : 'Add to cart' }}
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { formatPrice } from '@/utils/format'

const props = defineProps({
  product: { type: Object, required: true },
})
const emit = defineEmits(['add-to-cart', 'toggle-wishlist'])

const router = useRouter()
const cart = useCartStore()
const wishlist = useWishlistStore()
const auth = useAuthStore()
const toast = useToast()

const isWishlisted = computed(() => wishlist.has(props.product.id))

function addToCart() {
  if (props.product.stock === 0) return
  cart.addItem(props.product)
  toast.success('Added to cart', props.product.name, 2500)
  emit('add-to-cart', props.product)
}

async function toggleWishlist() {
  if (!auth.isAuthenticated) {
    toast.info('Sign in required', 'Please sign in to save items to your wishlist.')
    router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  try {
    const added = await wishlist.toggle(props.product.id)
    toast.success(added ? 'Added to wishlist' : 'Removed from wishlist', props.product.name, 2500)
    emit('toggle-wishlist', props.product)
  } catch {
    toast.error('Could not update wishlist')
  }
}
</script>
