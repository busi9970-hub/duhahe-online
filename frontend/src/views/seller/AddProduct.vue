<template>
  <DashboardLayout>
    <div class="max-w-3xl">
      <router-link to="/seller/products" class="text-sm text-duhahe-600 font-medium hover:text-duhahe-700">&larr; Back to products</router-link>
      <h2 class="font-display text-xl font-bold text-neutral-900 mt-2 mb-6">Add Product</h2>

      <form @submit.prevent="submit" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 space-y-5">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Product name</label>
          <input v-model="form.name" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Category</label>
            <select v-model="form.categoryId" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white" required>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Status</label>
            <select v-model="form.status" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
              <option value="active">Active</option>
              <option value="draft">Draft</option>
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
            <input v-model="form.image" type="url" placeholder="https://..." class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Description</label>
          <textarea v-model="form.description" rows="4" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-3">
          <router-link to="/seller/products" class="px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-50">Cancel</router-link>
          <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Saving...' : 'Add product' }}</button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import { sellerService } from '@/services/sellerService'
import { productService } from '@/services/productService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const router = useRouter()
const toast = useToast()
const categories = ref([])
const saving = ref(false)
const form = ref({ name: '', categoryId: 1, status: 'active', price: null, originalPrice: null, stock: null, image: '', description: '' })

onMounted(async () => {
  try {
    const res = await productService.getCategories()
    categories.value = res.data || []
    if (categories.value.length) form.value.categoryId = categories.value[0].id
  } catch {
    categories.value = []
  }
})

async function submit() {
  saving.value = true
  try {
    const saved = await sellerService.addProduct({
      ...form.value,
      originalPrice: form.value.originalPrice || null,
    })
    toast.success('Product added', `${saved.name} is now in your catalog.`)
    router.push('/seller/products')
  } catch (err) {
    toast.error('Could not add product', errorMessage(err))
  } finally {
    saving.value = false
  }
}
</script>
