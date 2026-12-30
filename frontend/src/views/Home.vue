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
            <router-link to="/shop" class="inline-flex items-center gap-2 bg-neutral-900 text-white font-semibold px-7 py-3 rounded-lg shadow-lg ring-1 ring-white/25 hover:bg-neutral-800 transition-colors">
              Start Shopping
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5-5 5M6 12h12" /></svg>
            </router-link>
            <router-link :to="{ name: 'Shop', query: { onSale: 'true' } }" class="border border-white/50 text-white font-semibold px-7 py-3 rounded-lg hover:bg-white/10 transition-colors">Explore Deals</router-link>
          </div>

          <!-- Google sign-in: first option for login -->
          <div v-if="!auth.isAuthenticated" class="mt-6 max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <p class="text-sm font-semibold text-neutral-900">Sign in to start shopping</p>
            <p class="mt-1 text-xs text-neutral-500">Use your Google account. It is the fastest way to sign in.</p>
            <GoogleButton class="mt-4" label="Sign up with Google" :loading="googleLoading" @click="signInWithGoogle" />
            <p class="mt-3 text-xs text-neutral-500">
              Prefer email?
              <router-link to="/login" class="font-medium text-duhahe-700 hover:underline">Sign in</router-link>
              or
              <router-link to="/register" class="font-medium text-duhahe-700 hover:underline">create an account</router-link>.
            </p>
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
        <div v-for="item in trustItems" :key="item.title" class="flex items-center gap-3">
          <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-duhahe-50 text-duhahe-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" :d="item.path" />
            </svg>
          </span>
          <div>
            <p class="font-semibold text-neutral-900">{{ item.title }}</p>
            <p class="text-xs text-neutral-500">{{ item.subtitle }}</p>
          </div>
        </div>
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
            <div class="w-12 h-12 mx-auto rounded-xl bg-duhahe-50 text-duhahe-600 flex items-center justify-center mb-3 group-hover:bg-duhahe-100">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" :d="categoryIcon(cat)" />
              </svg>
            </div>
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
import { useRouter } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'
import ProductSection from '@/components/product/ProductSection.vue'
import GoogleButton from '@/components/auth/GoogleButton.vue'
import { productService } from '@/services/productService'
import { CATEGORIES, SETTINGS } from '@/services/mock/seed'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const router = useRouter()
const auth = useAuthStore()
const toast = useToast()

const categories = CATEGORIES
const settings = SETTINGS
const heroImages = [
  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
  'https://images.unsplash.com/photo-1580488824472-4a037459f76c?w=600&q=80',
  'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
]

// Inline SVG icons (Heroicons outline paths) — no emoji or image files.
const trustItems = [
  {
    title: 'Fast Delivery',
    subtitle: 'Across all provinces',
    path: 'M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12',
  },
  {
    title: 'Secure Payments',
    subtitle: 'MoMo, card & cash',
    path: 'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
  },
  {
    title: 'Verified Sellers',
    subtitle: 'Quality guaranteed',
    path: 'M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z',
  },
  {
    title: 'Easy Returns',
    subtitle: 'Hassle-free support',
    path: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99',
  },
]

const categoryIcons = {
  electronics: 'M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25',
  fashion: 'M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z',
  phones: 'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3',
  'home-furniture': 'M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  beauty: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z',
  groceries: 'M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z',
  sports: 'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0',
  automotive: 'M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75 4.5 1.5l3.75 2.25v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z',
  default: 'M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z',
}

function categoryIcon(cat) {
  return categoryIcons[cat.slug] || categoryIcons.default
}

const googleLoading = ref(false)

async function signInWithGoogle() {
  googleLoading.value = true
  try {
    await auth.googleLogin({ email: 'customer@duhahe.online', name: 'Google User' })
    toast.success('Signed in with Google', `Welcome, ${auth.user?.name}`)
    router.push(auth.dashboardPath)
  } catch (err) {
    toast.error('Google sign-in failed', errorMessage(err))
  } finally {
    googleLoading.value = false
  }
}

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
