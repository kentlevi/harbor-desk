<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useNetwork } from '@vueuse/core'
import { useToast } from '~/composables/useToast'
import { useAuth } from '~/composables/useAuth'
import SectorSwitcher from '~/components/SectorSwitcher.vue'
import ConciergeDrawer from '~/components/ConciergeDrawer.vue'

const route = useRoute()
const router = useRouter()
const { activeToast } = useToast()
const { currentUser, fetchUser, logoutLocal } = useAuth()

// Hydrate on load
if (typeof window !== 'undefined') fetchUser()

const logout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  logoutLocal()
  router.push('/login')
}
const { isOnline } = useNetwork()

const navLinks = [
  { name: 'Overview', path: '/hq' },
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Operations', path: '/fleet' },
  { name: 'Reports', path: '/reports' },
  { name: 'Guests', path: '/guests' },
  { name: 'Housekeeping', path: '/housekeeping' },
  { name: 'Schedule', path: '/schedule' },
  { name: 'Inventory', path: '/inventory' },
  { name: 'Settings', path: '/settings' }
]
</script>

<template>
  <div class="min-h-screen text-[var(--text)] flex flex-col lg:flex-row overflow-hidden font-[var(--font-sans)] relative">
    
    <!-- Toast Overlay -->
    <div v-if="activeToast" class="fixed bottom-6 right-6 z-[200] bg-[var(--panel-strong)] border border-[var(--line)] text-[var(--text)] px-5 py-3 rounded-2xl text-sm shadow-[var(--shadow)]">
       {{ activeToast }}
    </div>

    <!-- Sidebar -->
    <aside class="w-full lg:w-72 bg-[var(--panel)] backdrop-blur-xl flex flex-col z-30 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--line)]">
      <div class="px-6 py-6 border-b border-[var(--line)]">
        <p class="text-xs uppercase tracking-[0.28em] text-[var(--muted)] mb-2">Guest Operations</p>
        <h1 class="text-3xl font-[var(--font-display)] leading-none text-[var(--text)]">Harbor Desk</h1>
        <p class="mt-3 text-sm text-[var(--muted)]">A calmer view of stays, staff coordination, and day-to-day service.</p>
      </div>
      
      <!-- Dynamic Navigation Menu -->
      <nav class="flex-1 px-4 py-6 space-y-1">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          :class="[
            'block px-4 py-3 rounded-2xl text-sm transition-all mb-1 border',
            route.path.startsWith(link.path)
              ? 'bg-[var(--panel-strong)] text-[var(--accent-deep)] border-[var(--line)] shadow-[var(--shadow)]'
              : 'text-[var(--muted)] border-transparent hover:bg-white/60 hover:text-[var(--text)]'
          ]"
        >
          {{ link.name }}
        </NuxtLink>
      </nav>

      <div class="p-6 text-xs text-[var(--muted)] border-t border-[var(--line)]">
        Version 1.0.4
      </div>
    </aside>

    <!-- Main Content wrapper -->
    <div class="flex-1 flex flex-col min-h-screen overflow-hidden relative">
      <!-- Topbar -->
      <header class="bg-transparent flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-8 py-5 z-20 shrink-0">
        <div class="flex items-center">
          <SectorSwitcher />
        </div>
        <div class="flex items-center flex-wrap gap-4 sm:gap-6">
           <div v-if="isOnline" class="text-sm text-[var(--success)] flex items-center transition-colors bg-white/50 border border-[var(--line)] rounded-full px-4 py-2">
             <span class="mr-2 w-2 h-2 bg-[var(--success)] rounded-full inline-block"></span>
             Online
           </div>
           <div v-else class="text-sm text-amber-700 flex items-center transition-colors bg-white/50 border border-[var(--line)] rounded-full px-4 py-2">
             <span class="mr-2 w-2 h-2 bg-amber-500 rounded-full inline-block"></span>
             Offline mode
           </div>
           <div class="flex items-center space-x-3 transition-opacity duration-300 bg-[var(--panel)] backdrop-blur-sm border border-[var(--line)] rounded-full px-3 py-2 shadow-[var(--shadow)]" :class="currentUser ? 'opacity-100' : 'opacity-0'">
             <div class="w-9 h-9 rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-deep)] text-xs font-bold tracking-tighter">
               {{ currentUser ? currentUser.role.substring(0, 2).toUpperCase() : 'UI' }}
             </div>
             <div>
               <div class="text-sm font-semibold">{{ currentUser?.username || 'System' }}</div>
               <div class="text-xs text-[var(--muted)]">{{ currentUser?.role || 'Workspace' }}</div>
             </div>
             <button @click="logout" class="ml-2 text-xs text-[var(--accent-deep)] hover:text-[var(--accent)] bg-white/70 border border-[var(--line)] px-3 py-2 rounded-full transition-colors">
               Sign out
             </button>
           </div>
        </div>
      </header>

      <!-- Scrollable Main Content -->
      <main class="flex-1 overflow-x-hidden overflow-y-auto px-4 pb-6 sm:px-6 lg:px-8 lg:pb-8 scroll-smooth flex flex-col">
        <slot />
      </main>
    </div>
  </div>
</template>
