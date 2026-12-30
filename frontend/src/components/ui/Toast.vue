<template>
  <transition name="toast-fade">
    <div
      v-if="visible"
      class="w-full max-w-md p-4 rounded-xl border shadow-2xl"
      :class="toastClasses"
      role="alert"
      aria-live="polite"
    >
      <div class="flex items-start gap-3">
        <div class="flex-shrink-0 mt-0.5" :class="iconClasses">
          <component :is="iconComponent" class="h-5 w-5" />
        </div>
        <div class="flex-1">
          <h4 v-if="title" class="text-sm font-semibold text-neutral-900">{{ title }}</h4>
          <p v-if="message" class="mt-0.5 text-sm text-neutral-600">{{ message }}</p>
        </div>
        <button
          @click="$emit('dismiss')"
          class="flex-shrink-0 ml-2 rounded-lg p-1.5 hover:bg-neutral-100"
          aria-label="Close notification"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, h } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  type: { type: String, default: 'info' },
})

defineEmits(['dismiss'])

const toastClasses = computed(() => {
  const types = {
    success: 'border-green-200 bg-green-50 text-green-800',
    error: 'border-red-200 bg-red-50 text-red-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    info: 'border-duhahe-200 bg-duhahe-50 text-duhahe-800',
  }
  return types[props.type] || types.info
})

const iconClasses = computed(() => {
  const types = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-amber-500',
    info: 'text-duhahe-500',
  }
  return types[props.type] || types.info
})

const makeIcon = (path) => ({
  render() {
    return h('svg', { xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: path }),
    ])
  },
})

const icons = {
  success: makeIcon('M5 13l4 4L19 7'),
  error: makeIcon('M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3'),
  warning: makeIcon('M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z'),
  info: makeIcon('M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'),
}

const iconComponent = computed(() => icons[props.type] || icons.info)
</script>

<style scoped>
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
