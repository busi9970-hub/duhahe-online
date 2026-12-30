<template>
  <DashboardLayout>
    <div class="flex items-center justify-between mb-5">
      <div>
        <h2 class="font-display text-lg font-bold text-neutral-900">Notifications</h2>
        <p class="text-sm text-neutral-500 mt-1">{{ unreadCount }} unread</p>
      </div>
      <button v-if="unreadCount > 0" @click="markAll" class="px-4 py-2 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-700 hover:bg-neutral-50">Mark all as read</button>
    </div>

    <Loading v-if="loading" :visible="true" :overlay="false" message="Loading notifications..." />
    <EmptyState v-else-if="!notifications.length" title="No notifications" description="Updates about your orders and stock will appear here." icon="🔔" />

    <div v-else class="space-y-3">
      <article v-for="n in notifications" :key="n.id" @click="markRead(n)" class="bg-white rounded-xl border shadow-sm p-4 flex gap-4 cursor-pointer transition-colors" :class="n.read ? 'border-neutral-200' : 'border-duhahe-300 bg-duhahe-50/40'">
        <span class="text-xl flex-shrink-0">{{ iconFor(n.type) }}</span>
        <div class="flex-grow min-w-0">
          <div class="flex items-center gap-2">
            <p class="font-semibold text-neutral-900" :class="!n.read ? '' : 'font-medium'">{{ n.title }}</p>
            <span v-if="!n.read" class="w-2 h-2 rounded-full bg-duhahe-500"></span>
          </div>
          <p class="text-sm text-neutral-600 mt-1">{{ n.message }}</p>
          <p class="text-xs text-neutral-400 mt-1">{{ formatDateTime(n.createdAt) }}</p>
        </div>
      </article>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/components/layout/DashboardLayout.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Loading from '@/components/ui/Loading.vue'
import { sellerService } from '@/services/sellerService'
import { useToast } from '@/composables/useToast'
import { errorMessage, formatDateTime } from '@/utils/format'

const toast = useToast()
const loading = ref(true)
const notifications = ref([])

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

function iconFor(type) {
  return { order: '📦', payment: '💳', stock: '⚠️' }[type] || '🔔'
}

async function load() {
  loading.value = true
  try {
    const res = await sellerService.getNotifications()
    notifications.value = res.data || []
  } catch (err) {
    toast.error('Could not load notifications', errorMessage(err))
  } finally {
    loading.value = false
  }
}

async function markRead(n) {
  if (n.read) return
  try {
    await sellerService.markNotificationRead(n.id)
    n.read = true
  } catch (err) {
    toast.error('Could not update notification', errorMessage(err))
  }
}

async function markAll() {
  try {
    await sellerService.markAllNotificationsRead()
    notifications.value.forEach((n) => { n.read = true })
    toast.success('All notifications marked as read')
  } catch (err) {
    toast.error('Could not update notifications', errorMessage(err))
  }
}

onMounted(load)
</script>
