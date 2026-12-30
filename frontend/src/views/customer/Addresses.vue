<template>
  <DashboardLayout>
    <div class="flex items-center justify-between mb-5">
      <h2 class="font-display text-lg font-bold text-neutral-900">Saved Addresses</h2>
      <button @click="openForm()" class="px-4 py-2 bg-duhahe-600 text-white rounded-lg text-sm font-medium hover:bg-duhahe-700">+ Add address</button>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading addresses..." />
    <EmptyState v-else-if="!addresses.length" title="No addresses saved" description="Add a delivery address to speed up checkout." icon="📍" />

    <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="addr in addresses" :key="addr.id" class="bg-white rounded-xl border p-5 shadow-sm" :class="addr.isDefault ? 'border-duhahe-400' : 'border-neutral-200'">
        <div class="flex items-center justify-between mb-2">
          <span class="font-semibold text-neutral-900">{{ addr.label }}</span>
          <Badge v-if="addr.isDefault" variant="duhahe">Default</Badge>
        </div>
        <p class="text-sm text-neutral-700">{{ addr.recipient }}</p>
        <p class="text-sm text-neutral-500">{{ addr.phone }}</p>
        <p class="text-sm text-neutral-500 mt-2">{{ addr.province }}, {{ addr.district }}<span v-if="addr.sector">, {{ addr.sector }}</span></p>
        <p class="text-sm text-neutral-500">{{ addr.street }}</p>
        <div class="flex items-center gap-3 mt-4 text-sm">
          <button @click="openForm(addr)" class="text-duhahe-600 hover:text-duhahe-700 font-medium">Edit</button>
          <button v-if="!addr.isDefault" @click="setDefault(addr)" class="text-neutral-600 hover:text-neutral-900">Set default</button>
          <button @click="remove(addr)" class="text-red-600 hover:text-red-700 ml-auto">Delete</button>
        </div>
      </div>
    </div>

    <Modal :open="showForm" :title="editingId ? 'Edit Address' : 'Add Address'" @close="showForm = false">
      <form @submit.prevent="save" class="grid sm:grid-cols-2 gap-3">
        <input v-model="form.label" placeholder="Label (Home, Office)" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        <input v-model="form.recipient" placeholder="Recipient name" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        <input v-model="form.phone" placeholder="Phone" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        <input v-model="form.province" placeholder="Province" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        <input v-model="form.district" placeholder="District" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
        <input v-model="form.sector" placeholder="Sector" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
        <input v-model="form.street" placeholder="Street / House" class="px-3 py-2 border border-neutral-300 rounded-lg text-sm sm:col-span-2" required />
        <label class="flex items-center gap-2 text-sm text-neutral-600 sm:col-span-2">
          <input v-model="form.isDefault" type="checkbox" class="rounded text-duhahe-600" /> Set as default address
        </label>
        <div class="sm:col-span-2 flex justify-end gap-3 pt-2">
          <button type="button" @click="showForm = false" class="px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-50">Cancel</button>
          <button type="submit" :disabled="saving" class="px-4 py-2 rounded-lg bg-duhahe-600 text-white text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ saving ? 'Saving...' : 'Save address' }}</button>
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
import Badge from '@/components/common/Badge.vue'
import { customerService } from '@/services/customerService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const addresses = ref([])
const showForm = ref(false)
const editingId = ref(null)
const saving = ref(false)
const form = ref(emptyForm())

function emptyForm() {
  return { label: 'Home', recipient: '', phone: '', province: 'Kigali', district: '', sector: '', street: '', isDefault: false }
}

async function load() {
  loading.value = true
  try {
    const res = await customerService.getAddresses()
    addresses.value = res.data || []
  } catch (err) {
    toast.error('Could not load addresses', errorMessage(err))
  } finally {
    loading.value = false
  }
}

function openForm(addr = null) {
  editingId.value = addr ? addr.id : null
  form.value = addr ? { ...addr } : emptyForm()
  showForm.value = true
}

async function save() {
  saving.value = true
  try {
    if (editingId.value) {
      await customerService.updateAddress(editingId.value, form.value)
      toast.success('Address updated')
    } else {
      await customerService.addAddress(form.value)
      toast.success('Address added')
    }
    showForm.value = false
    await load()
  } catch (err) {
    toast.error('Could not save address', errorMessage(err))
  } finally {
    saving.value = false
  }
}

async function setDefault(addr) {
  try {
    await customerService.updateAddress(addr.id, { ...addr, isDefault: true })
    toast.success('Default address updated')
    await load()
  } catch (err) {
    toast.error('Could not update address', errorMessage(err))
  }
}

async function remove(addr) {
  if (!window.confirm(`Delete the "${addr.label}" address?`)) return
  try {
    await customerService.deleteAddress(addr.id)
    addresses.value = addresses.value.filter((a) => a.id !== addr.id)
    toast.success('Address deleted')
  } catch (err) {
    toast.error('Could not delete address', errorMessage(err))
  }
}

onMounted(load)
</script>
