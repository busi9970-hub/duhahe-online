<template>
  <div v-if="visible" :class="overlay ? 'fixed inset-0 z-[60] flex items-center justify-center bg-neutral-900/80 backdrop-blur-sm' : 'flex flex-col items-center justify-center py-16'">
    <div class="flex flex-col items-center gap-3" :class="overlay ? 'text-white' : 'text-duhahe-600'">
      <div class="w-10 h-10 border-4 border-duhahe-500 border-t-transparent rounded-full animate-spin"></div>
      <p class="text-sm font-medium tracking-wide uppercase" :class="overlay ? 'text-white' : 'text-neutral-500'">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: true },
  message: { type: String, default: 'Loading...' },
  overlay: { type: Boolean, default: true },
})
</script>
