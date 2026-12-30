<template>
  <div :class="['rounded-xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md', className]">
    <slot />
  </div>
</template>

<script setup>
defineProps({
  className: { type: String, default: '' },
})
</script>