<template>
  <DashboardLayout>
    <div class="max-w-2xl">
      <Loading v-if="loading" :visible="true" :overlay="false" message="Loading settings..." />
      <form v-else @submit.prevent="save" class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6 space-y-5">
        <div>
          <h2 class="font-display text-xl font-bold text-neutral-900">Platform Settings</h2>
          <p class="text-sm text-neutral-500 mt-1">General settings for the DUHAHE.ONLINE marketplace.</p>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">App name</label>
            <input v-model="form.appName" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Currency</label>
            <input v-model="form.currency" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Delivery fee (RWF)</label>
            <input v-model.number="form.deliveryFee" type="number" min="0" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Free delivery threshold (RWF)</label>
            <input v-model.number="form.freeDeliveryThreshold" type="number" min="0" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Support email</label>
            <input v-model="form.supportEmail" type="email" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Support phone</label>
            <input v-model="form.supportPhone" type="tel" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-neutral-700 mb-1">Announcement banner</label>
            <input v-model="form.announcement" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
        </div>
        <div class="space-y-2">
          <label class="flex items-center gap-2 text-sm text-neutral-700"><input v-model="form.allowRegistration" type="checkbox" class="rounded text-duhahe-600" /> Allow new user registration</label>
          <label class="flex items-center gap-2 text-sm text-neutral-700"><input v-model="form.maintenanceMode" type="checkbox" class="rounded text-duhahe-600" /> Maintenance mode</label>
        </div>
        <div class="flex justify-end">
          <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Saving...' : 'Save settings' }}</button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import Loading from '@/components/ui/Loading.vue'
import { adminService } from '@/services/adminService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const saving = ref(false)
const form = ref({
  appName: '', currency: 'RWF', deliveryFee: 0, freeDeliveryThreshold: 0,
  supportEmail: '', supportPhone: '', announcement: '', allowRegistration: true, maintenanceMode: false,
})

onMounted(async () => {
  try {
    const settings = await adminService.getSettings()
    form.value = { ...form.value, ...settings }
  } catch (err) {
    toast.error('Could not load settings', errorMessage(err))
  } finally {
    loading.value = false
  }
})

async function save() {
  saving.value = true
  try {
    const updated = await adminService.updateSettings(form.value)
    form.value = { ...form.value, ...updated }
    toast.success('Settings saved', 'Platform settings have been updated.')
  } catch (err) {
    toast.error('Could not save settings', errorMessage(err))
  } finally {
    saving.value = false
  }
}
</script>
