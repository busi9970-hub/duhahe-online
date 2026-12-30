<template>
  <footer class="bg-neutral-900 text-neutral-300 border-t border-neutral-800">
    <div class="max-w-7xl mx-auto px-4 py-12">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <div class="flex items-center gap-2 mb-4">
            <div class="w-7 h-7 rounded-lg bg-duhahe-600 flex items-center justify-center text-white font-bold">D</div>
            <span class="font-display font-bold text-xl tracking-tight text-white">DUHAHE<span class="text-duhahe-400">.ONLINE</span></span>
          </div>
          <p class="text-sm text-neutral-400 max-w-xs">Rwanda's trusted online marketplace offering quality products at affordable prices with fast delivery across the country.</p>
          <p class="mt-4 text-sm text-neutral-400">📞 {{ settings.supportPhone }}<br />✉️ {{ settings.supportEmail }}</p>
        </div>
        <div>
          <h4 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Shop</h4>
          <ul class="space-y-2">
            <li v-for="cat in categories.slice(0, 4)" :key="cat.slug">
              <router-link :to="{ name: 'Shop', query: { category: cat.slug } }" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">{{ cat.name }}</router-link>
            </li>
          </ul>
        </div>
        <div>
          <h4 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h4>
          <ul class="space-y-2">
            <li><router-link to="/customer/orders" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Track Order</router-link></li>
            <li><router-link to="/customer/addresses" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Delivery Addresses</router-link></li>
            <li><router-link to="/customer/settings" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Help & Settings</router-link></li>
            <li><router-link to="/cart" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Shopping Cart</router-link></li>
          </ul>
        </div>
        <div>
          <h4 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Company</h4>
          <ul class="space-y-2">
            <li><router-link to="/" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">About Us</router-link></li>
            <li><router-link to="/register" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Become a Seller</router-link></li>
            <li><router-link to="/login" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Sign In</router-link></li>
            <li><router-link to="/shop" class="text-sm text-neutral-400 hover:text-duhahe-400 transition-colors">Browse All</router-link></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-neutral-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p class="text-sm text-neutral-500">&copy; 2026 DUHAHE.ONLINE. All rights reserved.</p>
        <div class="flex gap-4">
          <a href="https://twitter.com" target="_blank" rel="noopener" class="text-neutral-500 hover:text-duhahe-400" aria-label="Twitter"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg></a>
          <a href="https://instagram.com" target="_blank" rel="noopener" class="text-neutral-500 hover:text-duhahe-400" aria-label="Instagram"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg></a>
          <a href="https://facebook.com" target="_blank" rel="noopener" class="text-neutral-500 hover:text-duhahe-400" aria-label="Facebook"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg></a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { CATEGORIES, SETTINGS } from '@/services/mock/seed'
const categories = CATEGORIES
const settings = SETTINGS
</script>
