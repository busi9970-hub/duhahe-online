<template>
  <div class="text-center py-14 px-6 bg-white rounded-xl border border-neutral-200">
    <div class="w-14 h-14 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4 text-2xl">
      {{ icon }}
    </div>
    <h3 class="font-display text-lg font-semibold text-neutral-900 mb-1">{{ title }}</h3>
    <p v-if="description" class="text-sm text-neutral-500 max-w-md mx-auto mb-5">{{ description }}</p>
    <slot name="action" />
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: 'Nothing here yet' },
  description: { type: String, default: '' },
  icon: { type: String, default: '📦' },
})
</script>
