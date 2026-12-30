<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <input v-model="search" @keyup.enter="loadProducts" type="search" placeholder="Search products..." class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white w-56" />
        <button @click="loadProducts" class="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-700 hover:bg-neutral-50">Search</button>
      </div>
      <router-link to="/seller/products/add" class="px-4 py-2 bg-duhahe-600 text-white rounded-lg text-sm font-medium hover:bg-duhahe-700">+ Add product</router-link>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading products..." />
    <EmptyState v-else-if="!products.length" title="No products found" description="Add your first product to start selling." icon="🛍️">
      <template #action>
        <router-link to="/seller/products/add" class="inline-block bg-duhahe-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Add product</router-link>
      </template>
    </EmptyState>

    <div v-else class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th class="text-left px-4 py-3 font-semibold">Product</th>
            <th class="text-left px-4 py-3 font-semibold">Category</th>
            <th class="text-right px-4 py-3 font-semibold">Price</th>
            <th class="text-right px-4 py-3 font-semibold">Stock</th>
            <th class="text-left px-4 py-3 font-semibold">Status</th>
            <th class="text-right px-4 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          <tr v-for="p in products" :key="p.id" class="hover:bg-neutral-50">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <img :src="p.image" :alt="p.name" class="w-10 h-10 rounded-lg object-cover bg-neutral-100" />
                <span class="font-medium text-neutral-900 max-w-[220px] truncate block">{{ p.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-neutral-600">{{ p.category }}</td>
            <td class="px-4 py-3 text-right font-medium text-neutral-900">{{ formatPrice(p.price) }}</td>
            <td class="px-4 py-3 text-right" :class="p.stock <= 10 ? 'text-red-600 font-semibold' : 'text-neutral-700'">{{ p.stock }}</td>
            <td class="px-4 py-3"><StatusBadge :status="p.status" /></td>
            <td class="px-4 py-3 text-right whitespace-nowrap">
              <router-link :to="`/seller/products/${p.id}/edit`" class="text-duhahe-600 hover:text-duhahe-700 font-medium mr-3">Edit</router-link>
              <button @click="remove(p)" class="text-red-600 hover:text-red-700 font-medium">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const products = ref([])
const search = ref('')

async function loadProducts() {
  loading.value = true
  try {
    const params = { limit: 100 }
    if (search.value.trim()) params.q = search.value.trim()
    const res = await sellerService.getProducts(params)
    products.value = res.data || []
  } catch (err) {
    products.value = []
    toast.error('Could not load products', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function remove(product) {
  if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
  try {
    await sellerService.deleteProduct(product.id)
    products.value = products.value.filter((p) => p.id !== product.id)
    toast.success('Product deleted')
  } catch (err) {
    toast.error('Could not delete product', errorMessage(err))
  }
}

onMounted(loadProducts)
</script>
