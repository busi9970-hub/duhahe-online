<template>
  <section class="py-12 px-4 bg-white">
    <div class="max-w-7xl mx-auto">
      <div class="flex items-center justify-between mb-8">
        <h2 class="font-display text-2xl font-bold text-neutral-900">{{ title }}</h2>
        <router-link :to="viewAllPath" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">View all &rarr;</router-link>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          @add-to-cart="onAddToCart"
          @toggle-wishlist="onToggleWishlist"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import ProductCard from '@/components/product/ProductCard.vue'

defineProps({
  title: { type: String, required: true },
  products: { type: Array, required: true },
  viewAllPath: { type: [String, Object], default: '/shop' },
})

const emit = defineEmits([])

function onAddToCart(product) {
  emit('add-to-cart', product)
}

function onToggleWishlist(product) {
  emit('toggle-wishlist', product)
}
</script>