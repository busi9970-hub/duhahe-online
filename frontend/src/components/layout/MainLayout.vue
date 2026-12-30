<template>
  <div class="min-h-screen flex flex-col bg-neutral-50">
    <Header />
    <main id="main-content" class="flex-grow">
      <slot />
    </main>
    <Footer />
  </div>
</template>

<script setup>
import Header from '../navigation/Header.vue'
import Footer from '../navigation/Footer.vue'
</script>
