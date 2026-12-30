<template>
  <MainLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="mb-6">
        <h1 class="font-display text-3xl font-bold text-neutral-900">{{ activeHeading }}</h1>
        <p class="text-sm text-neutral-500 mt-1">Browse quality products from verified Rwandan sellers</p>
      </div>

      <div class="flex flex-col lg:flex-row gap-6">
        <aside class="lg:w-60 flex-shrink-0">
          <div class="bg-white rounded-xl border border-neutral-200 p-5 space-y-6 sticky top-32">
            <div>
              <h3 class="font-semibold text-neutral-900 mb-3">Categories</h3>
              <div class="space-y-1">
                <button @click="setQuery({ category: null, page: 1 })" class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors" :class="!activeCategory ? 'bg-duhahe-50 text-duhahe-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'">All Categories</button>
                <button v-for="cat in categories" :key="cat.id" @click="setQuery({ category: cat.slug, page: 1 })" class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors" :class="activeCategory === cat.slug ? 'bg-duhahe-50 text-duhahe-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'">{{ cat.icon }} {{ cat.name }}</button>
              </div>
            </div>
            <div>
              <h3 class="font-semibold text-neutral-900 mb-3">Price Range</h3>
              <div class="space-y-1">
                <button v-for="range in priceRanges" :key="range.label" @click="selectPrice(range)" class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors" :class="isPriceActive(range) ? 'bg-duhahe-50 text-duhahe-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'">{{ range.label }}</button>
              </div>
            </div>
            <div>
              <h3 class="font-semibold text-neutral-900 mb-3">Offers</h3>
              <label class="flex items-center gap-2 text-sm text-neutral-600 cursor-pointer">
                <input type="checkbox" :checked="route.query.onSale === 'true'" @change="setQuery({ onSale: $event.target.checked ? 'true' : null, page: 1 })" class="rounded text-duhahe-600 focus:ring-duhahe-500" />
                On sale only
              </label>
            </div>
            <button @click="clearFilters" class="w-full px-3 py-2 rounded-lg text-sm text-duhahe-600 font-medium hover:bg-duhahe-50 border border-duhahe-200">Clear all filters</button>
          </div>
        </aside>

        <main class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p class="text-sm text-neutral-600"><span class="font-semibold text-neutral-900">{{ total }}</span> products found<span v-if="route.query.q"> for "{{ route.query.q }}"</span></p>
            <div class="flex items-center gap-2">
              <label class="text-sm text-neutral-500" for="sort-select">Sort by:</label>
              <select id="sort-select" :value="route.query.sort || 'featured'" @change="setQuery({ sort: $event.target.value, page: 1 })" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-duhahe-500 focus:outline-none">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>

          <Loading v-if="loading" :visible="true" :overlay="false" message="Loading products..." />
          <EmptyState v-else-if="products.length === 0" title="No products found" description="Try adjusting your filters or search terms." icon="🔍">
            <template #action>
              <button @click="clearFilters" class="bg-duhahe-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Clear filters</button>
            </template>
          </EmptyState>
          <div v-else class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>

          <div v-if="lastPage > 1" class="mt-8 flex items-center justify-center gap-2">
            <button :disabled="page <= 1" @click="goToPage(page - 1)" class="px-4 py-2 rounded-lg text-sm border border-neutral-300 bg-white disabled:opacity-40 hover:bg-neutral-50">Previous</button>
            <button v-for="p in pageNumbers" :key="p" @click="goToPage(p)" class="w-9 h-9 rounded-lg text-sm font-medium" :class="p === page ? 'bg-duhahe-600 text-white' : 'bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50'">{{ p }}</button>
            <button :disabled="page >= lastPage" @click="goToPage(page + 1)" class="px-4 py-2 rounded-lg text-sm border border-neutral-300 bg-white disabled:opacity-40 hover:bg-neutral-50">Next</button>
          </div>
        </main>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'
import ProductCard from '@/components/product/ProductCard.vue'
import Loading from '@/components/ui/Loading.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { productService } from '@/services/productService'
import { CATEGORIES } from '@/services/mock/seed'

const route = useRoute()
const router = useRouter()

const products = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const loading = ref(false)

const categories = CATEGORIES
const priceRanges = [
  { label: 'Under RWF 10,000', min: 0, max: 10000 },
  { label: 'RWF 10,000 - 25,000', min: 10000, max: 25000 },
  { label: 'RWF 25,000 - 50,000', min: 25000, max: 50000 },
  { label: 'Over RWF 50,000', min: 50000, max: '' },
]

const activeCategory = computed(() => route.query.category || null)
const activeHeading = computed(() => {
  if (route.query.q) return `Search results for "${route.query.q}"`
  if (route.query.onSale === 'true') return 'Special Offers'
  const cat = categories.find((c) => c.slug === activeCategory.value)
  return cat ? cat.name : 'All Products'
})

const pageNumbers = computed(() => {
  const start = Math.max(1, page.value - 2)
  const end = Math.min(lastPage.value, start + 4)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function isPriceActive(range) {
  return String(route.query.minPrice || '') === String(range.min) && String(route.query.maxPrice || '') === String(range.max)
}

function selectPrice(range) {
  setQuery({ minPrice: range.min, maxPrice: range.max, page: 1 })
}

function setQuery(changes) {
  const query = { ...route.query, ...changes }
  Object.keys(query).forEach((key) => {
    if (query[key] === null || query[key] === undefined || query[key] === '') delete query[key]
  })
  router.push({ name: 'Shop', query })
}

function clearFilters() {
  router.push({ name: 'Shop' })
}

function goToPage(p) {
  setQuery({ page: p })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function loadProducts() {
  loading.value = true
  try {
    const response = await productService.getProducts({ ...route.query, limit: 12 })
    products.value = response.data || response.products || []
    total.value = response.total ?? products.value.length
    page.value = response.page ?? Number(route.query.page) ?? 1
    lastPage.value = response.lastPage ?? 1
  } catch {
    products.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

watch(() => route.query, loadProducts)
onMounted(loadProducts)
</script>
