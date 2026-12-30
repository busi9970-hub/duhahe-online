<template>
  <DashboardLayout>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-display text-lg font-bold text-neutral-900">Products</h2>
      <div class="flex items-center gap-2">
        <input v-model="search" type="search" placeholder="Search products..." class="px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white w-56" />
        <button @click="load" class="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-700 hover:bg-neutral-50">Search</button>
      </div>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading products..." />
    <EmptyState v-else-if="!products.length" title="No products found" description="Try another search term." icon="🛍️" />

    <div v-else class="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-neutral-50 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th class="text-left px-4 py-3 font-semibold">Product</th>
            <th class="text-left px-4 py-3 font-semibold">Seller</th>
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
                <div class="min-w-0">
                  <p class="font-medium text-neutral-900 max-w-[220px] truncate">{{ p.name }}</p>
                  <p class="text-xs text-neutral-500">{{ p.category }}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 text-neutral-600">{{ p.sellerName || '—' }}</td>
            <td class="px-4 py-3 text-right font-medium text-neutral-900">{{ formatPrice(p.price) }}</td>
            <td class="px-4 py-3 text-right text-neutral-700">{{ p.stock }}</td>
            <td class="px-4 py-3">
              <select :value="p.status" @change="setStatus(p, $event.target.value)" class="px-2 py-1.5 border border-neutral-300 rounded-lg text-xs bg-white">
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
            </td>
            <td class="px-4 py-3 text-right">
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
import Loading from '@/components/ui/Loading.vue'
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatPrice } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const products = ref([])
const search = ref('')

async function load() {
  loading.value = true
  try {
    const params = {}
    if (search.value.trim()) params.q = search.value.trim()
    const res = await adminService.getProducts(params)
    products.value = res.data || []
  } catch (err) {
    products.value = []
    toast.error('Could not load products', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function setStatus(product, status) {
  try {
    const updated = await adminService.updateProductStatus(product.id, status)
    product.status = updated.status || status
    toast.success('Product updated', `${product.name} is now ${product.status}.`)
  } catch (err) {
    toast.error('Could not update product', errorMessage(err))
    await load()
  }
}

async function remove(product) {
  if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
  try {
    await adminService.deleteProduct(product.id)
    products.value = products.value.filter((p) => p.id !== product.id)
    toast.success('Product deleted')
  } catch (err) {
    toast.error('Could not delete product', errorMessage(err))
  }
}

onMounted(load)
</script>
