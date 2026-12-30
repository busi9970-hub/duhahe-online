<template>
  <AuthLayout>
    <Card class="p-6">
      <div class="text-center mb-8">
        <div class="w-12 h-12 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold mx-auto mb-4">D</div>
        <h2 class="font-display text-2xl font-bold text-neutral-900">Create account</h2>
        <p class="text-neutral-500 text-sm">Join DUHAHE.ONLINE and start shopping today</p>
      </div>

      <GoogleButton label="Sign up with Google" :loading="googleLoading" @click="handleGoogle" />
      <div class="my-5 flex items-center gap-3">
        <span class="h-px flex-1 bg-neutral-200"></span>
        <span class="text-xs font-medium uppercase tracking-wide text-neutral-400">or sign up with email</span>
        <span class="h-px flex-1 bg-neutral-200"></span>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">I want to</label>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" @click="userData.role = 'customer'" class="py-2 rounded-lg border text-sm font-medium transition-colors" :class="userData.role === 'customer' ? 'border-duhahe-600 bg-duhahe-50 text-duhahe-700' : 'border-neutral-300 text-neutral-600'">🛍️ Shop</button>
            <button type="button" @click="userData.role = 'seller'" class="py-2 rounded-lg border text-sm font-medium transition-colors" :class="userData.role === 'seller' ? 'border-duhahe-600 bg-duhahe-50 text-duhahe-700' : 'border-neutral-300 text-neutral-600'">🏪 Sell</button>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Full Name</label>
          <Input v-model="userData.full_name" placeholder="Enter your full name" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Email</label>
          <Input v-model="userData.email" type="email" placeholder="Enter your email" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Phone</label>
          <Input v-model="userData.phone" placeholder="Enter your phone number" />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Password</label>
          <Input v-model="userData.password" type="password" placeholder="Create a password (min 6 chars)" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-neutral-700 mb-1">Confirm Password</label>
          <Input v-model="userData.confirm_password" type="password" placeholder="Confirm your password" required />
        </div>
        <label class="flex items-start gap-2 text-sm text-neutral-600 cursor-pointer">
          <input type="checkbox" v-model="termsAccepted" class="mt-0.5 w-4 h-4 rounded text-duhahe-600 focus:ring-duhahe-500 border-neutral-300" />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>
        <Button type="submit" variant="primary" fullWidth :loading="auth.isLoading">Create Account</Button>
      </form>

      <p class="mt-6 text-center text-sm text-neutral-500">
        Already have an account?
        <router-link to="/login" class="text-duhahe-600 hover:text-duhahe-700 font-medium">Sign in</router-link>
      </p>
    </Card>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useWishlistStore } from '@/stores/wishlist'
import { useToast } from '@/composables/useToast'
import Card from '@/components/common/Card.vue'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import GoogleButton from '@/components/auth/GoogleButton.vue'
import { errorMessage } from '@/utils/format'

const router = useRouter()
const auth = useAuthStore()
const wishlist = useWishlistStore()
const toast = useToast()

const userData = ref({ role: 'customer', full_name: '', email: '', phone: '', password: '', confirm_password: '' })
const termsAccepted = ref(false)
const googleLoading = ref(false)

async function handleGoogle() {
  googleLoading.value = true
  try {
    await auth.googleLogin({})
    await wishlist.load()
    toast.success('Account ready!', `Welcome to DUHAHE.ONLINE, ${auth.user?.name}`)
    router.push(auth.dashboardPath)
  } catch (err) {
    toast.error('Google sign-up failed', errorMessage(err))
  } finally {
    googleLoading.value = false
  }
}

async function handleSubmit() {
  if (!termsAccepted.value) {
    toast.error('Terms required', 'Please accept the terms and conditions.')
    return
  }
  if (userData.value.password !== userData.value.confirm_password) {
    toast.error('Password mismatch', 'Passwords do not match.')
    return
  }
  if (userData.value.password.length < 6) {
    toast.error('Password too short', 'Password must be at least 6 characters.')
    return
  }
  try {
    await auth.register(userData.value)
    await wishlist.load()
    toast.success('Account created!', `Welcome to DUHAHE.ONLINE, ${auth.user?.name}`)
    router.push(auth.dashboardPath)
  } catch (err) {
    toast.error('Registration failed', errorMessage(err))
  }
}
</script>
