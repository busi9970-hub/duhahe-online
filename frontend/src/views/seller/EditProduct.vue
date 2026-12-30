<template>
  <DashboardLayout>
    <div class="max-w-3xl">
      <router-link to="/seller/products" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">&larr; Back to products</router-link>
      <h2 class="font-display text-xl font-bold text-neutral-900 mt-2 mb-6">Edit Product</h2>

      <Loading v-if="loading" :visible="true" :overlay="false" message="Loading product..." />
      <EmptyState v-else-if="!loaded" title="Product not found" description="This product is not available in your store." icon="📦" />
      <form v-else @submit.prevent="submit" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 space-y-5">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Product name</label>
          <input v-model="form.name" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Category</label>
            <select v-model="form.categoryId" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Status</label>
            <select v-model="form.status" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Price (RWF)</label>
            <input v-model.number="form.price" type="number" min="0" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Original price (optional)</label>
            <input v-model.number="form.originalPrice" type="number" min="0" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Stock</label>
            <input v-model.number="form.stock" type="number" min="0" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Image URL</label>
            <input v-model="form.image" type="url" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Description</label>
          <textarea v-model="form.description" rows="4" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-3">
          <router-link to="/seller/products" class="px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-50">Cancel</router-link>
          <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Saving...' : 'Save changes' }}</button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { productService } from '@/services/productService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const loaded = ref(false)
const saving = ref(false)
const categories = ref([])
const form = ref({ name: '', categoryId: null, status: 'active', price: 0, originalPrice: null, stock: 0, image: '', description: '' })

onMounted(async () => {
  try {
    const [product, cats] = await Promise.all([
      productService.getProduct(route.params.id),
      productService.getCategories().catch(() => ({ data: [] })),
    ])
    categories.value = cats.data || []
    const category = categories.value.find((c) => c.slug === product.categorySlug)
    form.value = {
      name: product.name,
      categoryId: category ? category.id : (categories.value[0]?.id ?? null),
      status: product.status,
      price: product.price,
      originalPrice: product.originalPrice || null,
      stock: product.stock,
      image: product.image || '',
      description: product.description || '',
      specs: product.specs || {},
    }
    loaded.value = true
  } catch (err) {
    loaded.value = false
    toast.error('Could not load product', errorMessage(err))
  } finally {
    loading.value = false
  }
})

async function submit() {
  saving.value = true
  try {
    await sellerService.updateProduct(route.params.id, {
      ...form.value,
      originalPrice: form.value.originalPrice || null,
    })
    toast.success('Product updated')
    router.push('/seller/products')
  } catch (err) {
    toast.error('Could not update product', errorMessage(err))
  } finally {
    saving.value = false
  }
}
</script>
