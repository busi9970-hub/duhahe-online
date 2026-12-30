<template>
  <div class="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-xs font-medium text-neutral-500 uppercase tracking-wider">{{ label }}</p>
        <p class="mt-2 font-display text-2xl font-bold text-neutral-900">{{ value }}</p>
        <p v-if="subtitle" class="mt-1 text-xs text-neutral-500">{{ subtitle }}</p>
      </div>
      <div class="w-10 h-10 rounded-lg bg-duhahe-50 text-duhahe-600 flex items-center justify-center text-lg flex-shrink-0">
        {{ icon }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  subtitle: { type: String, default: '' },
  icon: { type: String, default: '📊' },
})
</script>
