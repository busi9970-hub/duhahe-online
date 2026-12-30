<template>
  <AuthLayout>
    <Card class="p-6">
      <div class="text-center mb-8">
        <div class="w-12 h-12 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold mx-auto mb-4">D</div>
        <h2 class="font-display text-2xl font-bold text-neutral-900">Welcome back</h2>
        <p class="text-neutral-500 text-sm">Sign in to your DUHAHE.ONLINE account</p>
      </div>

      <GoogleButton :loading="googleLoading" @click="handleGoogle" />
      <div class="my-5 flex items-center gap-3">
        <span class="h-px flex-1 bg-neutral-200"></span>
        <span class="text-xs font-medium uppercase tracking-wide text-neutral-400">or sign in with email</span>
        <span class="h-px flex-1 bg-neutral-200"></span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Email or Phone</label>
          <Input v-model="credentials.email" placeholder="Enter email or phone" />
        </div>
        <div class="relative">
          <label class="block text-sm font-medium text-neutral-700 mb-1">Password</label>
          <Input v-model="credentials.password" type="password" placeholder="Enter your password" />
        </div>
        <div class="flex items-center justify-between">
          <label class="flex items-center gap-2 text-sm text-neutral-600 cursor-pointer">
            <input type="checkbox" v-model="rememberMe" class="w-4 h-4 rounded text-duhahe-600 focus:ring-duhahe-500 border-neutral-300"/>
            Remember me
          </label>
          <router-link to="/forgot-password" class="text-sm text-duhahe-600 hover:text-duhahe-700">Forgot password?</router-link>
        </div>
        <Button type="submit" variant="primary" fullWidth :loading="auth.isLoading" class="w-full">
          Sign in
        </Button>
      </form>

      <div class="mt-6 p-3 rounded-lg bg-duhahe-50 border border-duhahe-100 text-xs text-duhahe-800">
        <p class="font-semibold mb-1">Demo accounts (password: password123)</p>
        <p>Customer: customer@duhahe.online &middot; Seller: seller@duhahe.online &middot; Admin: admin@duhahe.online</p>
      </div>

      <p class="mt-6 text-center text-sm text-neutral-500">
        Don't have an account?
        <router-link to="/register" class="text-duhahe-600 hover:text-duhahe-700 font-medium">Create account</router-link>
      </p>
    </Card>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Card from '@/components/common/Card.vue'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import GoogleButton from '@/components/auth/GoogleButton.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToast()

const credentials = ref({ email: '', password: '' })
const rememberMe = ref(false)
const googleLoading = ref(false)

async function handleGoogle() {
  googleLoading.value = true
  try {
    await auth.googleLogin({})
    toast.success('Welcome back!', `Signed in as ${auth.user?.name}`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
    router.push(redirect || auth.dashboardPath)
  } catch (err) {
    toast.error('Google sign-in failed', err.response?.data?.message || 'Could not sign in with Google.')
  } finally {
    googleLoading.value = false
  }
}

async function handleSubmit() {
  try {
    await auth.login(credentials.value)
    toast.success('Welcome back!', `Signed in as ${auth.user?.name}`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : null
    router.push(redirect || auth.dashboardPath)
  } catch (err) {
    toast.error('Login failed', err.response?.data?.message || 'Invalid email or password.')
  }
}
</script>