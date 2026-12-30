<template>
  <AuthLayout>
    <Card class="p-6">
      <div class="text-center mb-6">
        <div class="w-12 h-12 rounded-full bg-duhahe-50 text-duhahe-600 flex items-center justify-center text-2xl mx-auto mb-4">🔒</div>
        <h2 class="font-display text-2xl font-bold text-neutral-900">Reset your password</h2>
        <p class="text-neutral-500 text-sm mt-1">Choose a new password for your account.</p>
      </div>

      <div v-if="done" class="text-center space-y-4">
        <div class="p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">Your password has been updated successfully.</div>
        <router-link to="/login" class="inline-block bg-duhahe-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-duhahe-700">Sign in now</router-link>
      </div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="!token" class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          Missing reset token. Paste the token from your reset link below.
        </div>
        <div v-if="!token">
          <label class="block text-sm font-medium text-neutral-700 mb-1">Reset token</label>
          <Input v-model="token" placeholder="Paste reset token" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">New password</label>
          <Input v-model="password" type="password" placeholder="At least 6 characters" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Confirm new password</label>
          <Input v-model="confirmPassword" type="password" placeholder="Confirm your password" required />
        </div>
        <Button type="submit" variant="primary" fullWidth :loading="loading">Update Password</Button>
        <p class="text-center text-sm text-neutral-500">
          <router-link to="/login" class="text-duhahe-600 font-medium">&larr; Back to sign in</router-link>
        </p>
      </form>
    </Card>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import Card from '@/components/common/Card.vue'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'
import { authService } from '@/services/authService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const route = useRoute()
const toast = useToast()
const token = ref(route.query.token || '')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const done = ref(false)

async function handleSubmit() {
  if (password.value !== confirmPassword.value) {
    toast.error('Password mismatch', 'Passwords do not match.')
    return
  }
  if (password.value.length < 6) {
    toast.error('Password too short', 'Use at least 6 characters.')
    return
  }
  loading.value = true
  try {
    await authService.resetPassword(token.value, password.value)
    done.value = true
    toast.success('Password updated', 'You can now sign in with your new password.')
  } catch (err) {
    toast.error('Reset failed', errorMessage(err))
  } finally {
    loading.value = false
  }
}
</script>
