<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-neutral-100 px-4 py-10">
    <router-link to="/" class="flex items-center gap-2 mb-8">
      <div class="w-9 h-9 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold text-lg">D</div>
      <span class="font-display font-bold text-xl tracking-tight text-neutral-900">DUHAHE<span class="text-duhahe-600">.ONLINE</span></span>
    </router-link>
    <div class="w-full max-w-md">
      <slot />
    </div>
  </div>
</template>
