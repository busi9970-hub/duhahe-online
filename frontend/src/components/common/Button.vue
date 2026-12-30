<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="flex items-center justify-center gap-2">
      <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span>{{ loadingText || label }}</span>
    </span>
    <span v-else>
      <slot v-if="$slots.default">{{ label }}</slot>
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'primary' }, // primary, secondary, outline, ghost, danger
  size: { type: String, default: 'md' }, // sm, md, lg
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: 'Loading...' },
  label: { type: String, default: '' },
  fullWidth: { type: Boolean, default: false },
})

const emit = defineEmits(['click'])

const classes = computed(() => {
  const base = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none'
  
  const variants = {
    primary: 'bg-duhahe-600 text-white focus:ring-duhahe-500 hover:bg-duhahe-700 active:bg-duhahe-800',
    secondary: 'bg-neutral-900 text-white focus:ring-neutral-700 hover:bg-neutral-800',
    outline: 'border border-neutral-300 bg-transparent text-neutral-700 focus:ring-duhahe-500 hover:bg-neutral-100',
    ghost: 'bg-transparent text-neutral-600 focus:ring-neutral-200 hover:bg-neutral-100',
    danger: 'bg-red-600 text-white focus:ring-red-500 hover:bg-red-700 active:bg-red-800',
  }
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  
  return `${base} ${variants[props.variant]} ${sizes[props.size]} ${props.fullWidth ? 'w-full' : ''}`
})
</script>