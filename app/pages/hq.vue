<template>
  <div class="h-full w-full flex flex-col p-2 sm:p-4 space-y-6 animate-fade-in relative">
    <div class="bg-[var(--panel)] border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)] p-6 lg:p-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Multi-property view</p>
        <h2 class="text-4xl font-[var(--font-display)] text-[var(--text)]">See how each property is feeling today.</h2>
        <p class="mt-3 text-sm text-[var(--muted)] max-w-2xl">Compare readiness, occupancy, and open issues across locations, then jump directly into the property that needs attention.</p>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3">
          <div class="text-xs text-[var(--muted)]">Properties</div>
          <div class="text-2xl font-semibold text-[var(--text)]">{{ properties.length }}</div>
        </div>
        <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3">
          <div class="text-xs text-[var(--muted)]">Rooms tracked</div>
          <div class="text-2xl font-semibold text-[var(--text)]">{{ totalAssets }}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <div
        v-for="p in sectorStats"
        :key="p.id"
        @click="goToSector(p.id)"
        class="bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--accent)] transition-all cursor-pointer group flex flex-col overflow-hidden rounded-[28px] shadow-[var(--shadow)]"
      >
        <div class="p-6 border-b border-[var(--line)] flex justify-between items-start bg-white/35 group-hover:bg-[var(--accent-soft)]">
          <div class="flex flex-col">
            <span class="text-xs text-[var(--accent-deep)] mb-1">{{ p.code }}</span>
            <span class="text-xl font-[var(--font-display)] text-[var(--text)]">{{ p.name }}</span>
          </div>
          <span class="text-xs text-[var(--muted)]">{{ p.city }}</span>
        </div>

        <div class="p-6 space-y-5">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-xs text-[var(--muted)]">Rooms ready</div>
              <div class="text-2xl font-semibold text-[var(--text)]">{{ p.cleanCount }}/{{ p.totalRooms }}</div>
            </div>
            <div class="text-right">
              <div class="text-xs text-[var(--muted)]">Occupancy</div>
              <div class="text-2xl font-semibold" :class="p.occupancy > 70 ? 'text-amber-600' : 'text-[var(--accent-deep)]'">{{ p.occupancy }}%</div>
            </div>
          </div>

          <div class="h-3 bg-white/70 rounded-full overflow-hidden border border-[var(--line)]">
            <div class="h-full bg-[var(--accent)] transition-all duration-700" :style="{ width: `${p.occupancy}%` }"></div>
          </div>

          <div v-if="p.activeIncidents > 0" class="flex items-center space-x-3 bg-red-50 border border-red-200 p-4 rounded-2xl">
            <div class="w-2 h-2 bg-red-500 rounded-full"></div>
            <span class="text-sm text-red-700">{{ p.activeIncidents }} open issues need follow-up</span>
          </div>
          <div v-else class="flex items-center space-x-3 bg-[rgba(79,138,99,0.1)] border border-[rgba(79,138,99,0.16)] p-4 rounded-2xl">
            <div class="w-2 h-2 bg-[var(--success)] rounded-full"></div>
            <span class="text-sm text-[var(--success)]">Everything looks on track</span>
          </div>
        </div>

        <div class="mt-auto p-4 bg-white/35 border-t border-[var(--line)] text-center text-sm text-[var(--accent-deep)] font-medium">
          Open property view
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useProperty } from '~/composables/useProperty'

const { properties, setProperty, fetchProperties } = useProperty()
const router = useRouter()

const sectorStats = ref<any[]>([])
const totalAssets = ref(0)

const fetchHQData = async () => {
  await fetchProperties()

  const stats = await Promise.all(properties.value.map(async (p) => {
    const [inv, inc, bookings] = await Promise.all([
      $fetch<any[]>(`/api/inventory?propertyId=${p.id}`),
      $fetch<any[]>(`/api/incidents?propertyId=${p.id}`),
      $fetch<any[]>(`/api/bookings?propertyId=${p.id}`)
    ])

    const totalRooms = inv.length
    const cleanCount = inv.filter(r => r.status === 'Clean').length
    const now = new Date()
    const activeBookings = bookings.filter(b => new Date(b.startTime) <= now && new Date(b.endTime) >= now).length
    const occupancy = totalRooms > 0 ? Math.round((activeBookings / totalRooms) * 100) : 0
    const activeIncidents = inc.filter(i => i.status !== 'RESOLVED').length

    return {
      ...p,
      totalRooms,
      cleanCount,
      occupancy,
      activeIncidents
    }
  }))

  sectorStats.value = stats
  totalAssets.value = stats.reduce((sum, s) => sum + s.totalRooms, 0)
}

onMounted(() => {
  fetchHQData()
})

const goToSector = (id: string) => {
  setProperty(id)
  router.push('/fleet')
}
</script>
