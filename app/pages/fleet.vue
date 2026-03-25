<template>
  <div class="h-full w-full flex flex-col p-2 sm:p-4 space-y-6 animate-fade-in relative">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between bg-[var(--panel)] p-6 border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)]">
      <div>
        <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Operations</p>
        <h2 class="text-4xl font-[var(--font-display)] text-[var(--text)]">Keep room status easy to scan.</h2>
        <p class="mt-3 text-sm text-[var(--muted)] max-w-2xl">Filter by what matters right now, spot rooms that need care, and jump into issue reporting without the dashboard feeling like a control bunker.</p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="f in filters"
          :key="f"
          @click="activeFilter = f"
          class="px-4 py-2.5 text-xs font-medium cursor-pointer transition-all border rounded-full"
          :class="activeFilter === f ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-deep)]' : 'bg-white/55 border-[var(--line)] text-[var(--muted)] hover:bg-white'"
        >
          {{ filterLabels[f] }}
        </button>
      </div>
    </div>

    <div v-if="filteredRooms.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto custom-scrollbar pr-2 pb-12">
      <RoomCard
        v-for="room in filteredRooms"
        :key="room.id"
        :room="room"
        :is-occupied="checkOccupancy(room.name)"
        :active-incidents="getRoomIncidents(room.name)"
        @update-status="(s) => updateRoomStatus(room.name, s)"
        @report-incident="triggerIncidentReport(room.name)"
      />
    </div>

    <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-6">
      <div class="text-4xl font-[var(--font-display)] text-[var(--text)] mb-3">No rooms match this filter.</div>
      <div class="text-sm text-[var(--muted)] max-w-md">Try a different view to see rooms that are ready, occupied, being cleaned, or waiting on issue follow-up.</div>
    </div>

    <IncidentModal
      :is-open="isIncidentModalOpen"
      :room-name="targetRoomName"
      @close="isIncidentModalOpen = false"
      @submitted="onIncidentSubmitted"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBooking } from '~/composables/useBooking'
import RoomCard from '~/components/RoomCard.vue'
import IncidentModal from '~/components/IncidentModal.vue'

const { bookings, updateRoomStatus, incidents, inventory } = useBooking()

const filters = ['ALL_ASSETS', 'DIRTY', 'CLEANING', 'OCCUPIED', 'LOG_FAULTS']
const filterLabels: Record<string, string> = {
  ALL_ASSETS: 'All rooms',
  DIRTY: 'Needs cleaning',
  CLEANING: 'In progress',
  OCCUPIED: 'Occupied',
  LOG_FAULTS: 'Open issues'
}
const activeFilter = ref('ALL_ASSETS')

const isIncidentModalOpen = ref(false)
const targetRoomName = ref('')

const triggerIncidentReport = (name: string) => {
  targetRoomName.value = name
  isIncidentModalOpen.value = true
}

const onIncidentSubmitted = () => {}

const getRoomIncidents = (roomName: string) => {
  return (incidents.value || []).filter(i => i.roomName === roomName && i.status !== 'RESOLVED')
}

const checkOccupancy = (roomName: string) => {
  const now = new Date()
  return bookings.value.some(b =>
    b.roomNumber === roomName &&
    b.startTime <= now &&
    b.endTime >= now
  )
}

const filteredRooms = computed(() => {
  if (activeFilter.value === 'ALL_ASSETS') return inventory.value
  if (activeFilter.value === 'DIRTY') return inventory.value.filter(r => r.status === 'Dirty')
  if (activeFilter.value === 'CLEANING') return inventory.value.filter(r => r.status === 'Cleaning')
  if (activeFilter.value === 'OCCUPIED') return inventory.value.filter(r => checkOccupancy(r.name))
  if (activeFilter.value === 'LOG_FAULTS') return inventory.value.filter(r => getRoomIncidents(r.name).length > 0)
  return inventory.value
})
</script>
