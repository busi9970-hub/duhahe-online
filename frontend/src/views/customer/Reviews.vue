<template>
  <DashboardLayout>
    <div class="flex items-center justify-between mb-5">
      <h2 class="font-display text-lg font-bold text-neutral-900">My Reviews</h2>
      <button @click="openForm" class="px-4 py-2 bg-duhahe-600 text-white rounded-lg text-sm font-medium hover:bg-duhahe-700">+ Write a review</button>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading reviews..." />
    <EmptyState v-else-if="!reviews.length" title="No reviews yet" description="Share your experience with products you have bought." icon="⭐" />

    <div v-else class="space-y-4">
      <article v-for="review in reviews" :key="review.id" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-5">
        <div class="flex items-start justify-between gap-4">
          <div>
            <router-link :to="`/product/${review.productId}`" class="font-semibold text-neutral-900 hover:text-duhahe-600">{{ review.productName }}</router-link>
            <div class="flex items-center gap-1 mt-1 text-amber-500 text-sm" :aria-label="`${review.rating} out of 5 stars`">
              <span v-for="n in 5" :key="n">{{ n <= review.rating ? '★' : '☆' }}</span>
              <span class="text-neutral-400 text-xs ml-2">{{ formatDate(review.createdAt) }}</span>
            </div>
          </div>
          <button @click="remove(review)" class="text-sm text-red-600 hover:text-red-700">Delete</button>
        </div>
        <p class="text-sm text-neutral-600 mt-3">{{ review.comment }}</p>
      </article>
    </div>

    <Modal :open="showForm" title="Write a Review" @close="showForm = false">
      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Product</label>
          <select v-model="form.productId" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white" required>
            <option :value="null" disabled>Select a product</option>
            <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Rating</label>
          <select v-model.number="form.rating" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white">
            <option v-for="n in 5" :key="n" :value="n">{{ '★'.repeat(n) }} {{ n }} star{{ n > 1 ? 's' : '' }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Comment</label>
          <textarea v-model="form.comment" rows="4" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" placeholder="What did you think of this product?" required></textarea>
        </div>
        <div class="flex justify-end gap-3">
          <button type="button" @click="showForm = false" class="px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-50">Cancel</button>
          <button type="submit" :disabled="saving" class="px-4 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Submitting...' : 'Submit review' }}</button>
        </div>
      </form>
    </Modal>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import Modal from '@/components/common/Modal.vue'
import { customerService } from '@/services/customerService'
import { productService } from '@/services/productService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDate } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const reviews = ref([])
const products = ref([])
const showForm = ref(false)
const saving = ref(false)
const form = ref({ productId: null, rating: 5, comment: '' })

async function load() {
  loading.value = true
  try {
    const res = await customerService.getReviews()
    reviews.value = res.data || []
  } catch (err) {
    toast.error('Could not load reviews', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function openForm() {
  form.value = { productId: null, rating: 5, comment: '' }
  showForm.value = true
  if (!products.value.length) {
    try {
      const res = await productService.getProducts({ limit: 100 })
      products.value = res.data || []
    } catch {
      products.value = []
    }
  }
}

async function submit() {
  saving.value = true
  try {
    await customerService.addReview(form.value)
    toast.success('Review submitted', 'Thank you for your feedback.')
    showForm.value = false
    await load()
  } catch (err) {
    toast.error('Could not submit review', errorMessage(err))
  } finally {
    saving.value = false
  }
}

async function remove(review) {
  if (!window.confirm('Delete this review?')) return
  try {
    await customerService.deleteReview(review.id)
    reviews.value = reviews.value.filter((r) => r.id !== review.id)
    toast.success('Review deleted')
  } catch (err) {
    toast.error('Could not delete review', errorMessage(err))
  }
}

onMounted(load)
</script>
