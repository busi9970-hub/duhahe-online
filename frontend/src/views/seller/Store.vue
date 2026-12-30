<template>
  <DashboardLayout>
    <div class="max-w-3xl">
      <Loading v-if="loading" :visible="true" :overlay="false" message="Loading store..." />
      <form v-else @submit.prevent="save" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 space-y-5">
        <div>
          <h2 class="font-display text-xl font-bold text-neutral-900">Store Profile</h2>
          <p class="text-sm text-neutral-500 mt-1">This information is shown to customers on your product listings.</p>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-neutral-700 mb-1">Store name</label>
            <input v-model="form.name" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Phone</label>
            <input v-model="form.phone" type="tel" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Email</label>
            <input v-model="form.email" type="email" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-neutral-700 mb-1">Address</label>
            <input v-model="form.address" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-neutral-700 mb-1">Description</label>
            <textarea v-model="form.description" rows="4" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"></textarea>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-neutral-700 mb-1">Banner image URL</label>
            <input v-model="form.banner" type="url" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
        </div>
        <div class="flex justify-end">
          <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Saving...' : 'Save store' }}</button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const saving = ref(false)
const form = ref({ name: '', description: '', phone: '', email: '', address: '', banner: '', logo: '' })

onMounted(async () => {
  try {
    const store = await sellerService.getStore()
    form.value = {
      name: store.name || '',
      description: store.description || '',
      phone: store.phone || '',
      email: store.email || '',
      address: store.address || '',
      banner: store.banner || '',
      logo: store.logo || '',
    }
  } catch (err) {
    toast.error('Could not load store', errorMessage(err))
  } finally {
    loading.value = false
  }
})

async function save() {
  saving.value = true
  try {
    await sellerService.updateStore(form.value)
    toast.success('Store updated', 'Your store profile has been saved.')
  } catch (err) {
    toast.error('Could not update store', errorMessage(err))
  } finally {
    saving.value = false
  }
}
</script>
