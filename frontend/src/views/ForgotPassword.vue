<template>
  <AuthLayout>
    <Card class="p-6">
      <div class="text-center mb-6">
        <div class="w-12 h-12 rounded-full bg-duhahe-50 text-duhahe-600 flex items-center justify-center text-2xl mx-auto mb-4">🔑</div>
        <h2 class="font-display text-2xl font-bold text-neutral-900">Forgot your password?</h2>
        <p class="text-neutral-500 text-sm mt-1">Enter your email and we'll send you a link to reset it.</p>
      </div>

      <div v-if="sent" class="text-center space-y-4">
        <div class="p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
          We've sent a password reset link to <strong>{{ email }}</strong>.
        </div>
        <p v-if="demoToken" class="text-xs text-neutral-500 break-all">
          Demo mode: <router-link :to="{ name: 'ResetPassword', query: { token: demoToken } }" class="text-duhahe-600 font-medium underline">Open reset link</router-link>
        </p>
        <router-link to="/login" class="inline-block text-sm text-duhahe-600 hover:text-duhahe-700 font-medium">&larr; Back to sign in</router-link>
      </div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Email address</label>
          <Input v-model="email" type="email" placeholder="you@example.com" required />
        </div>
        <Button type="submit" variant="primary" fullWidth :loading="loading">Send Reset Link</Button>
        <p class="text-center text-sm text-neutral-500">
          Remembered it? <router-link to="/login" class="text-duhahe-600 font-medium">Sign in</router-link>
        </p>
      </form>
    </Card>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import Card from '@/components/common/Card.vue'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'
import { authService } from '@/services/authService'
import { useToast } from '@/composables/useToast'
import { errorMessage } from '@/utils/format'

const toast = useToast()
const email = ref('')
const loading = ref(false)
const sent = ref(false)
const demoToken = ref('')

async function handleSubmit() {
  loading.value = true
  try {
    const res = await authService.forgotPassword(email.value)
    sent.value = true
    demoToken.value = res.resetToken || ''
    toast.success('Reset link sent', 'Check your email for instructions.')
  } catch (err) {
    toast.error('Could not send reset link', errorMessage(err))
  } finally {
    loading.value = false
  }
}
</script>
