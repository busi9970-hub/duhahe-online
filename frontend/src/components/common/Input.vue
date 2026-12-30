<template>
  <div class="w-full">
    <label v-if="label" class="block text-sm font-medium text-neutral-700 mb-1">
      {{ label }}
    </label>
    <div class="relative">
      <input
        :id="id"
        :type="type"
        :class="inputClasses"
        :placeholder="placeholder"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        @input="$emit('update:modelValue', $event.target.value)"
        @blur="$emit('blur', $event)"
      />
      <span v-if="icon" class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
        <component :is="icon" class="h-5 w-5" />
      </span>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-neutral-500">
      {{ errorMessage }}
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  icon: { type: [Object, String], default: null },
  disabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
  id: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'blur'])

const inputClasses = computed(() => {
  const base = 'block w-full rounded-lg border text-neutral-900 font-medium transition-colors focus:border-duhahe-500 focus:ring-2 focus:ring-duhahe-500 focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500'
  const hasError = props.errorMessage ? 'border-red-400 focus:border-red-500 focus:ring-red-400' : 'border-neutral-300'
  const padding = props.icon ? 'pl-10' : 'pl-3'
  return `${base} ${hasError} ${padding} py-2`
})
</script>