<template>
  <MainLayout>
    <div class="bg-duhahe-600 text-white px-4 py-2 text-sm text-center font-medium" v-if="settings.announcement">
      {{ settings.announcement }}
    </div>

    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-duhahe-900 via-duhahe-800 to-duhahe-600 text-white">
      <div class="max-w-7xl mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span class="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider mb-5">Rwanda's Marketplace</span>
          <h1 class="font-display text-4xl lg:text-5xl font-extrabold leading-tight mb-5">
            Shop quality products at <span class="text-duhahe-300">affordable prices</span>
          </h1>
          <p class="text-lg text-duhahe-100 mb-8 max-w-lg">
            From smartphones and fashion to fresh Rwandan coffee and home essentials — delivered reliably to your doorstep anywhere in Rwanda.
          </p>
          <div class="flex flex-wrap gap-3">
            <router-link to="/shop" class="bg-white text-duhahe-800 font-semibold px-7 py-3 rounded-lg hover:bg-duhahe-50 transition-colors">Start Shopping</router-link>
            <router-link :to="{ name: 'Shop', query: { onSale: 'true' } }" class="border border-white/50 text-white font-semibold px-7 py-3 rounded-lg hover:bg-white/10 transition-colors">Explore Deals</router-link>
          </div>
          <div class="mt-10 flex flex-wrap gap-8 text-sm text-duhahe-100">
            <div><span class="block text-xl font-bold text-white">24,000+</span> Happy customers</div>
            <div><span class="block text-xl font-bold text-white">500+</span> Verified sellers</div>
            <div><span class="block text-xl font-bold text-white">Nationwide</span> Fast delivery</div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-4">
            <img :src="heroImages[0]" alt="Featured electronics" class="w-full h-48 lg:h-56 object-cover rounded-2xl shadow-xl" />
            <img :src="heroImages[1]" alt="Featured fashion" class="w-full h-40 lg:h-48 object-cover rounded-2xl shadow-xl" />
          </div>
          <div class="space-y-4 pt-8">
            <img :src="heroImages[2]" alt="Featured home goods" class="w-full h-40 lg:h-48 object-cover rounded-2xl shadow-xl" />
            <img :src="heroImages[3]" alt="Featured groceries" class="w-full h-48 lg:h-56 object-cover rounded-2xl shadow-xl" />
          </div>
        </div>
      </div>
    </section>

    <!-- Trust strip -->
    <div class="bg-white border-b border-neutral-200">
      <div class="max-w-7xl mx-auto px-4 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div class="flex items-center gap-3"><span class="text-2xl">🚚</span><div><p class="font-semibold text-neutral-900">Fast Delivery</p><p class="text-xs text-neutral-500">Across all provinces</p></div></div>
        <div class="flex items-center gap-3"><span class="text-2xl">🔒</span><div><p class="font-semibold text-neutral-900">Secure Payments</p><p class="text-xs text-neutral-500">MoMo, card & cash</p></div></div>
        <div class="flex items-center gap-3"><span class="text-2xl">✅</span><div><p class="font-semibold text-neutral-900">Verified Sellers</p><p class="text-xs text-neutral-500">Quality guaranteed</p></div></div>
        <div class="flex items-center gap-3"><span class="text-2xl">↩️</span><div><p class="font-semibold text-neutral-900">Easy Returns</p><p class="text-xs text-neutral-500">Hassle-free support</p></div></div>
      </div>
    </div>

    <!-- Categories -->
    <section class="py-14 px-4 bg-neutral-50">
      <div class="max-w-7xl mx-auto">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="font-display text-2xl font-bold text-neutral-900">Shop by Category</h2>
            <p class="text-sm text-neutral-500 mt-1">Find exactly what you're looking for</p>
          </div>
          <router-link to="/shop" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">View all &rarr;</router-link>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          <router-link
            v-for="cat in categories"
            :key="cat.id"
            :to="{ name: 'Shop', query: { category: cat.slug } }"
            class="bg-white rounded-xl border border-neutral-200 p-4 text-center hover:border-duhahe-400 hover:shadow-md transition-all group"
          >
            <div class="w-12 h-12 mx-auto rounded-xl bg-duhahe-50 flex items-center justify-center text-2xl mb-3 group-hover:bg-duhahe-100">{{ cat.icon }}</div>
            <p class="text-sm font-semibold text-neutral-900">{{ cat.name }}</p>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Special Offers -->
    <ProductSection v-if="specialOffers.length" title="Special Offers" :products="specialOffers" :view-all-path="{ name: 'Shop', query: { onSale: 'true' } }" />

    <!-- Featured -->
    <ProductSection v-if="featured.length" title="Featured Products" :products="featured" />

    <!-- Promo banner -->
    <section class="max-w-7xl mx-auto px-4 py-12">
      <div class="rounded-2xl bg-neutral-900 text-white px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-duhahe-400 mb-2">Sell with us</p>
          <h2 class="font-display text-2xl md:text-3xl font-bold mb-3">Turn your products into a thriving online store</h2>
          <p class="text-neutral-400 max-w-xl">Join hundreds of Rwandan entrepreneurs reaching customers nationwide with easy product management and secure payments.</p>
        </div>
        <router-link to="/register" class="bg-duhahe-600 text-white font-semibold px-7 py-3 rounded-lg hover:bg-duhahe-500 transition-colors flex-shrink-0">Become a Seller</router-link>
      </div>
    </section>

    <!-- Best Sellers -->
    <ProductSection v-if="bestSellers.length" title="Best Sellers" :products="bestSellers" />

    <!-- New Arrivals -->
    <ProductSection v-if="newArrivals.length" title="New Arrivals" :products="newArrivals" :view-all-path="{ name: 'Shop', query: { sort: 'newest' } }" />
  </MainLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import ProductSection from '@/components/product/ProductSection.vue'
import { productService } from '@/services/productService'
import { CATEGORIES, SETTINGS } from '@/services/mock/seed'

const categories = CATEGORIES
const settings = SETTINGS
const heroImages = [
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
  'https://images.unsplash.com/photo-1580488824472-4a037459f76c?w=600&q=80',
  'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
]

const featured = ref([])
const bestSellers = ref([])
const newArrivals = ref([])
const specialOffers = ref([])

onMounted(async () => {
  const requests = [
    productService.getFeaturedProducts(),
    productService.getBestSellers(),
    productService.getNewArrivals(),
    productService.getSpecialOffers(),
  ]
  const [f, b, n, s] = await Promise.allSettled(requests)
  if (f.status === 'fulfilled') featured.value = f.value.data || []
  if (b.status === 'fulfilled') bestSellers.value = b.value.data || []
  if (n.status === 'fulfilled') newArrivals.value = n.value.data || []
  if (s.status === 'fulfilled') specialOffers.value = s.value.data || []
})
</script>
