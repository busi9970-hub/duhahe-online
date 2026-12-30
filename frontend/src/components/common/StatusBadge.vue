<template>
  <Badge :variant="statusVariant(status)">{{ formatStatus(status) }}</Badge>
</template>

<script setup>
import Badge from './Badge.vue'
import { formatStatus, statusVariant } from '@/utils/format'

defineProps({
  status: { type: String, default: '' },
})
</script>
