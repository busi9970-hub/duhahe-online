<template>
  <MainLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <Loading v-if="loading" :visible="true" :overlay="false" message="Loading product..." />
      <EmptyState v-else-if="!product" title="Product not found" description="This product may have been removed or is unavailable." icon="📦">
        <template #action>
          <router-link to="/shop" class="bg-duhahe-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-duhahe-700">Back to Shop</router-link>
        </template>
      </EmptyState>

      <template v-else>
        <nav class="text-sm mb-6" aria-label="Breadcrumb">
          <ol class="flex flex-wrap gap-2 text-neutral-500">
            <li><router-link to="/" class="hover:text-duhahe-600">Home</router-link></li>
            <li>/</li>
            <li><router-link to="/shop" class="hover:text-duhahe-600">Shop</router-link></li>
            <li>/</li>
            <li><router-link :to="{ name: 'Shop', query: { category: product.categorySlug } }" class="hover:text-duhahe-600">{{ product.category }}</router-link></li>
            <li>/</li>
            <li class="text-neutral-900 font-medium">{{ product.name }}</li>
          </ol>
        </nav>

        <div class="grid lg:grid-cols-2 gap-10">
          <div class="space-y-4">
            <div class="relative aspect-square rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100 shadow-sm">
              <img :src="activeImage" :alt="product.name" class="w-full h-full object-cover" />
              <span v-if="product.discount" class="absolute top-4 left-4 px-3 py-1 rounded-lg bg-red-600 text-white text-sm font-bold">-{{ product.discount }}%</span>
            </div>
            <div v-if="gallery.length > 1" class="flex gap-3">
              <button v-for="(img, i) in gallery" :key="i" @click="activeImage = img" class="w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors" :class="activeImage === img ? 'border-duhahe-600' : 'border-neutral-200 hover:border-duhahe-300'">
                <img :src="img" :alt="`${product.name} view ${i + 1}`" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <div class="space-y-6">
            <div>
              <span class="text-xs font-semibold text-duhahe-600 uppercase tracking-wider">{{ product.category }}</span>
              <h1 class="font-display text-3xl font-bold text-neutral-900 mt-1 mb-3">{{ product.name }}</h1>
              <div class="flex items-center gap-3 text-sm">
                <div class="flex text-amber-400"><span v-for="n in 5" :key="n">★</span></div>
                <span class="text-neutral-600">{{ product.rating || 'New' }} ({{ product.reviews || 0 }} reviews)</span>
                <span class="text-neutral-300">|</span>
                <span class="text-neutral-500">{{ product.sold || 0 }} sold</span>
              </div>
            </div>

            <div class="p-5 rounded-xl bg-white border border-neutral-200">
              <div class="flex items-baseline gap-3">
                <span class="text-3xl font-bold text-neutral-900">{{ formatPrice(product.price) }}</span>
                <span v-if="product.originalPrice" class="text-lg text-neutral-500 line-through">{{ formatPrice(product.originalPrice) }}</span>
                <span v-if="product.discount" class="px-2 py-0.5 rounded bg-red-50 text-red-600 text-xs font-bold">Save {{ product.discount }}%</span>
              </div>
              <p class="text-sm mt-2" :class="product.stock > 0 ? 'text-green-600' : 'text-red-600'">
                {{ product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock' }}
              </p>
            </div>

            <p class="text-neutral-600 leading-relaxed">{{ product.description }}</p>

            <div class="flex items-center gap-3 text-sm text-neutral-600">
              <span>Sold by</span>
              <span class="px-3 py-1 rounded-full bg-duhahe-50 text-duhahe-700 font-medium">{{ product.sellerName || 'DUHAHE Seller' }}</span>
            </div>

            <div class="space-y-2">
              <label class="text-sm font-medium text-neutral-700">Quantity</label>
              <div class="flex items-center gap-3 w-36">
                <button @click="decreaseQty" :disabled="quantity <= 1" class="w-10 h-10 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 disabled:opacity-40 flex items-center justify-center text-lg">−</button>
                <input type="number" v-model.number="quantity" min="1" :max="product.stock" class="w-14 h-10 rounded-lg border border-neutral-300 text-center text-sm focus:ring-2 focus:ring-duhahe-500 focus:outline-none" />
                <button @click="increaseQty" :disabled="quantity >= (product.stock || 1)" class="w-10 h-10 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 disabled:opacity-40 flex items-center justify-center text-lg">+</button>
              </div>
            </div>

            <div class="space-y-3">
              <button @click="addToCart" :disabled="product.stock === 0 || isAdding" class="w-full bg-duhahe-600 text-white text-base font-semibold py-4 rounded-lg disabled:bg-neutral-300 hover:bg-duhahe-700 transition-colors flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 110-4 2 2 0 010 4z"/></svg>
                {{ isAdding ? 'Adding...' : 'Add to Cart' }}
              </button>
              <button @click="buyNow" :disabled="product.stock === 0" class="w-full bg-neutral-900 text-white text-base font-semibold py-4 rounded-lg hover:bg-neutral-800 disabled:bg-neutral-300 transition-colors">Buy Now</button>
            </div>

            <button @click="toggleWishlist" class="w-full flex items-center justify-center gap-2 text-sm font-medium text-neutral-600 hover:text-red-600 hover:bg-red-50 px-4 py-3 rounded-lg border border-neutral-200 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :fill="isWishlisted ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              {{ isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist' }}
            </button>
          </div>
        </div>

        <div v-if="Object.keys(product.specs || {}).length" class="mt-12 border-t border-neutral-200 pt-8">
          <h3 class="font-display text-xl font-bold text-neutral-900 mb-6">Specifications</h3>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div v-for="(val, key) in product.specs" :key="key" class="p-4 rounded-lg bg-white border border-neutral-200">
              <p class="text-xs text-neutral-500 uppercase tracking-wider">{{ key }}</p>
              <p class="text-sm font-medium text-neutral-900 mt-1">{{ val }}</p>
            </div>
          </div>
        </div>

        <div v-if="relatedProducts.length" class="mt-12">
          <h3 class="font-display text-xl font-bold text-neutral-900 mb-6">Related Products</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            <ProductCard v-for="p in relatedProducts" :key="p.id" :product="p" />
          </div>
        </div>
      </template>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import MainLayout from '@/components/layout/MainLayout.vue'
import ProductCard from '@/components/product/ProductCard.vue'
import Loading from '@/components/ui/Loading.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { productService } from '@/services/productService'
import { formatPrice } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const wishlist = useWishlistStore()
const auth = useAuthStore()
const toast = useToast()

const product = ref(null)
const relatedProducts = ref([])
const quantity = ref(1)
const loading = ref(true)
const isAdding = ref(false)
const activeImage = ref('')

const gallery = computed(() => {
  if (!product.value) return []
  return [...new Set([product.value.image, ...(product.value.images || [])].filter(Boolean))]
})
const isWishlisted = computed(() => product.value ? wishlist.has(product.value.id) : false)

async function loadProduct() {
  loading.value = true
  quantity.value = 1
  const id = route.params.id
  try {
    product.value = await productService.getProduct(id)
    activeImage.value = product.value?.image || ''
    document.title = `${product.value?.name || 'Product'} - DUHAHE.ONLINE`
    try {
      const related = await productService.getRelatedProducts(id)
      relatedProducts.value = related.data || []
    } catch {
      relatedProducts.value = []
    }
  } catch {
    product.value = null
    relatedProducts.value = []
  } finally {
    loading.value = false
  }
}

function increaseQty() {
  if (quantity.value < (product.value?.stock || 1)) quantity.value++
}
function decreaseQty() {
  if (quantity.value > 1) quantity.value--
}
function addToCart() {
  if (!product.value || product.value.stock === 0) return
  cart.addItem(product.value, quantity.value)
  toast.success('Added to cart', `${quantity.value} × ${product.value.name}`, 2500)
}
function buyNow() {
  addToCart()
  router.push('/checkout')
}
async function toggleWishlist() {
  if (!product.value) return
  if (!auth.isAuthenticated) {
    toast.info('Sign in required', 'Please sign in to save items to your wishlist.')
    router.push({ name: 'Login', query: { redirect: route.fullPath } })
    return
  }
  try {
    const added = await wishlist.toggle(product.value.id)
    toast.success(added ? 'Added to wishlist' : 'Removed from wishlist', product.value.name, 2500)
  } catch {
    toast.error('Could not update wishlist')
  }
}

watch(() => route.params.id, loadProduct)
onMounted(loadProduct)
</script>
