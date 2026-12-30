<template>
  <DashboardLayout>
    <div class="max-w-2xl space-y-6">
      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
        <h2 class="font-semibold text-neutral-900 mb-4">Profile Information</h2>
        <form @submit.prevent="saveProfile" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Full name</label>
            <input v-model="profile.name" type="text" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Email</label>
            <input v-model="profile.email" type="email" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Phone</label>
            <input v-model="profile.phone" type="tel" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" />
          </div>
          <button type="submit" :disabled="savingProfile" class="px-4 py-2 bg-duhahe-600 text-white rounded-lg text-sm font-medium hover:bg-duhahe-700 disabled:opacity-50">{{ savingProfile ? 'Saving...' : 'Save profile' }}</button>
        </form>
      </section>

      <section class="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
        <h2 class="font-semibold text-neutral-900 mb-4">Change Password</h2>
        <form @submit.prevent="savePassword" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Current password</label>
            <input v-model="passwords.currentPassword" type="password" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">New password</label>
            <input v-model="passwords.newPassword" type="password" minlength="6" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-700 mb-1">Confirm new password</label>
            <input v-model="passwords.confirmPassword" type="password" minlength="6" class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm" required />
          </div>
          <button type="submit" :disabled="savingPassword" class="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 disabled:opacity-50">{{ savingPassword ? 'Updating...' : 'Update password' }}</button>
        </form>
      </section>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { authService } from '@/services/authService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const auth = useAuthStore()
const toast = useToast()

const profile = ref({ name: '', email: '', phone: '' })
const passwords = ref({ currentPassword: '', newPassword: '', confirmPassword: '' })
const savingProfile = ref(false)
const savingPassword = ref(false)

onMounted(() => {
  profile.value = {
    name: auth.user?.name || '',
    email: auth.user?.email || '',
    phone: auth.user?.phone || '',
  }
})

async function saveProfile() {
  savingProfile.value = true
  try {
    const updated = await authService.updateProfile(profile.value)
    auth.setAuth(updated, auth.token)
    profile.value = { name: updated.name, email: updated.email, phone: updated.phone || '' }
    toast.success('Profile updated')
  } catch (err) {
    toast.error('Could not update profile', errorMessage(err))
  } finally {
    savingProfile.value = false
  }
}

async function savePassword() {
  if (passwords.value.newPassword !== passwords.value.confirmPassword) {
    toast.warning('Passwords do not match', 'The new passwords must be identical.')
    return
  }
  savingPassword.value = true
  try {
    await authService.changePassword({
      currentPassword: passwords.value.currentPassword,
      newPassword: passwords.value.newPassword,
    })
    passwords.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
    toast.success('Password updated', 'Use your new password next time you sign in.')
  } catch (err) {
    toast.error('Could not update password', errorMessage(err))
  } finally {
    savingPassword.value = false
  }
}
</script>
