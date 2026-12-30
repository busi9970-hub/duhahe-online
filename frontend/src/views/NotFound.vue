<template>
  <MainLayout>
    <div class="max-w-xl mx-auto px-4 py-24 text-center">
      <p class="font-display text-7xl font-extrabold text-duhahe-600">404</p>
      <h1 class="font-display text-2xl font-bold text-neutral-900 mt-4">Page not found</h1>
      <p class="text-neutral-500 mt-2">The page you are looking for does not exist or was moved.</p>
      <div class="mt-8 flex justify-center gap-3">
        <router-link to="/" class="bg-duhahe-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-duhahe-700">Go Home</router-link>
        <router-link to="/shop" class="border border-neutral-300 text-neutral-700 px-6 py-3 rounded-lg font-medium hover:bg-neutral-50">Browse Shop</router-link>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import MainLayout from '@/components/layout/MainLayout.vue'
</script>
