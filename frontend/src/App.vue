<script setup>
import { useToast } from './composables/useToast'
import ToastContainer from './components/ui/ToastContainer.vue'

const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="min-h-screen bg-neutral-50 text-neutral-900">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>

    <ToastContainer :toasts="toasts" @dismiss="dismiss" />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>