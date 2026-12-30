<template>
  <span :class="badgeClasses">
    <slot />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'neutral' }, // neutral, success, warning, error, duhahe
  size: { type: String, default: 'sm' },
})

const badgeClasses = computed(() => {
  const base = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors'
  
  const variants = {
    neutral: 'border-neutral-200 text-neutral-600 bg-neutral-50',
    success: 'border-green-200 text-green-700 bg-green-50',
    warning: 'border-amber-200 text-amber-700 bg-amber-50',
    error: 'border-red-200 text-red-700 bg-red-50',
    duhahe: 'border-duhahe-200 text-duhahe-700 bg-duhahe-50',
  }
  
  return `${base} ${variants[props.variant]}`
})
</script>