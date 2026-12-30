<template>
  <div class="fixed top-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
    <Toast
      v-for="toast in toasts"
      :key="toast.id"
      :visible="true"
      :title="toast.title"
      :message="toast.message"
      :type="toast.type"
      @dismiss="$emit('dismiss', toast.id)"
      class="pointer-events-auto"
    />
  </div>
</template>

<script setup>
import Toast from './Toast.vue'

defineProps({
  toasts: { type: Array, default: () => [] },
})

defineEmits(['dismiss'])
</script>