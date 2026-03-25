<template>
  <div class="h-full w-full flex flex-col p-2 sm:p-4 space-y-6 animate-fade-in relative">
    <div class="bg-[var(--panel)] border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)] p-6 lg:p-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Reports</p>
        <h2 class="text-4xl font-[var(--font-display)] text-[var(--text)]">See the story behind the stay.</h2>
        <p class="mt-3 text-sm text-[var(--muted)] max-w-2xl">Review revenue, room performance, and open issues for the current property, then export what your team needs.</p>
      </div>
      <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3 text-sm text-[var(--muted)]">
        Last updated: <span class="text-[var(--text)] font-medium">{{ lastRefresh || 'Waiting for data' }}</span>
      </div>
    </div>

    <div v-if="stats" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      <div v-for="(val, label) in kpiMap" :key="label" class="bg-[var(--panel)] border border-[var(--line)] rounded-[28px] p-6 shadow-[var(--shadow)]">
        <div class="text-sm text-[var(--muted)] mb-3">{{ label }}</div>
        <div class="text-3xl font-semibold text-[var(--text)]">{{ val }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-1 bg-[var(--panel)] border border-[var(--line)] rounded-[28px] shadow-[var(--shadow)] overflow-hidden">
        <div class="px-6 py-5 border-b border-[var(--line)] bg-white/40">
          <h3 class="text-xl font-[var(--font-display)] text-[var(--text)]">Exports</h3>
          <p class="mt-1 text-sm text-[var(--muted)]">Download clean CSV files for the selected property.</p>
        </div>
        <div class="p-6 space-y-3">
          <button
            v-for="e in exports"
            :key="e.id"
            @click="triggerExport(e.id)"
            :disabled="!activePropertyId || currentUser?.role === 'VIEWER'"
            class="w-full flex items-center justify-between p-4 bg-white/65 border border-[var(--line)] text-[var(--text)] rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white"
          >
            <div>
              <div class="text-sm font-semibold text-left">{{ e.name }}</div>
              <div class="text-xs text-[var(--muted)] text-left">{{ e.prefix }}</div>
            </div>
            <span class="text-xs text-[var(--accent-deep)] font-semibold">CSV</span>
          </button>
        </div>
      </div>

      <div class="lg:col-span-2 bg-[var(--panel)] border border-[var(--line)] rounded-[28px] shadow-[var(--shadow)] overflow-hidden">
        <div class="px-6 py-5 border-b border-[var(--line)] bg-white/40 flex items-center justify-between">
          <div>
            <h3 class="text-xl font-[var(--font-display)] text-[var(--text)]">Operational health</h3>
            <p class="mt-1 text-sm text-[var(--muted)]">A quick read on occupancy and open issues.</p>
          </div>
        </div>
        <div class="p-6 lg:p-8 grid md:grid-cols-2 gap-8">
          <div class="space-y-6">
            <div class="space-y-2">
              <span class="text-sm text-[var(--muted)]">Occupancy feel</span>
              <div class="h-3 bg-white/70 rounded-full overflow-hidden border border-[var(--line)]">
                <div class="h-full bg-[var(--accent)]" :style="{ width: occupancyBarWidth }"></div>
              </div>
            </div>
            <div class="space-y-2">
              <span class="text-sm text-[var(--muted)]">Issue load</span>
              <div class="h-3 bg-white/70 rounded-full overflow-hidden border border-[var(--line)]">
                <div class="h-full bg-amber-500" :style="{ width: issueLoadWidth }"></div>
              </div>
            </div>
          </div>

          <div class="bg-white/65 p-6 border border-[var(--line)] rounded-[24px] flex flex-col justify-center">
            <span class="text-sm text-[var(--muted)] mb-3">What this means today</span>
            <p class="text-lg font-[var(--font-display)] text-[var(--text)]">Use exports for handoff and archive work, and watch issue load before the next guest arrival window.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

const stats = ref<any>(null)
const lastRefresh = ref('')
const { activePropertyId, fetchProperties } = useProperty()
const { currentUser, fetchUser } = useAuth()

const fetchStats = async () => {
  if (!activePropertyId.value) return
  stats.value = await $fetch('/api/reports/financials', {
    query: {
      propertyId: activePropertyId.value
    }
  })
  lastRefresh.value = new Date().toLocaleTimeString()
}

onMounted(() => {
  fetchUser()
  fetchProperties()
  fetchStats()
})

watch(activePropertyId, () => {
  fetchStats()
})

const money = (value: number) => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0
}).format(value || 0)

const kpiMap = computed(() => {
  if (!stats.value) return {}
  return {
    'Total revenue': money(stats.value.totalRevenue),
    'Average daily rate': money(Math.round(stats.value.adr)),
    'Revenue per room': money(Math.round(stats.value.revpar)),
    'Open issues': `${stats.value.activeIncidents}`
  }
})

const occupancyBarWidth = computed(() => {
  if (!stats.value || !stats.value.totalBookings) return '22%'
  const approx = Math.min(100, Math.max(18, stats.value.totalBookings * 8))
  return `${approx}%`
})

const issueLoadWidth = computed(() => {
  if (!stats.value) return '10%'
  const approx = Math.min(100, Math.max(8, stats.value.activeIncidents * 12))
  return `${approx}%`
})

const exports = [
  { id: 'bookings', prefix: 'Bookings', name: 'Reservation ledger' },
  { id: 'guests', prefix: 'Guests', name: 'Guest profiles' },
  { id: 'incidents', prefix: 'Incidents', name: 'Issue history' }
]

const triggerExport = (id: string) => {
  if (!activePropertyId.value || currentUser.value?.role === 'VIEWER') return
  const url = `/api/reports/export/${id}?propertyId=${encodeURIComponent(activePropertyId.value)}`
  window.open(url, '_blank')
}
</script>
