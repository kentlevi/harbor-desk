<template>
  <div class="flex flex-col space-y-6 h-full">
    <!-- Resource Availability -->
    <div class="bg-[var(--panel)] rounded-[28px] p-6 shadow-[var(--shadow)] border border-[var(--line)]">
      <h3 class="text-[var(--text)] text-lg font-[var(--font-display)] mb-4">Room readiness</h3>
      <div class="space-y-3">
        <div v-for="unit in inventory" :key="unit.id" class="flex items-center justify-between text-sm">
          <div>
            <div class="font-medium text-[var(--text)]">{{ unit.name }}</div>
            <div class="text-xs text-[var(--muted)]">{{ unit.type }}</div>
          </div>
          <button @click="toggleStatus(unit)" class="text-xs font-semibold px-3 py-2 rounded-full transition-colors"
                  :class="{
                    'text-[var(--success)] bg-[rgba(79,138,99,0.12)]': unit.status === 'Clean',
                    'text-amber-700 bg-amber-100 hover:bg-amber-200': unit.status === 'Dirty',
                    'text-sky-700 bg-sky-100 hover:bg-sky-200': unit.status === 'Cleaning',
                    'hover:bg-[rgba(79,138,99,0.18)]': unit.status === 'Clean'
                  }">
            {{ unit.status }}
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Entry -->
    <div class="bg-[var(--panel)] rounded-[28px] p-6 shadow-[var(--shadow)] border border-[var(--line)] flex-1 flex flex-col">
      <h3 class="text-[var(--text)] text-lg font-[var(--font-display)] mb-2">Helpful shortcuts</h3>
      <p class="text-sm text-[var(--muted)] mb-5">Use these as quick pivots during the day while guests are arriving and teams are turning rooms.</p>
      <div class="space-y-3 flex-1">
        <button class="w-full bg-white/70 text-[var(--text)] hover:bg-white border border-[var(--line)] py-4 rounded-2xl text-sm transition-colors text-left px-4 flex justify-between">
          <span>Assign a room for cleaning</span>
          <span class="opacity-50">→</span>
        </button>
        <button class="w-full bg-white/70 text-[var(--text)] hover:bg-white border border-[var(--line)] py-4 rounded-2xl text-sm transition-colors text-left px-4 flex justify-between">
          <span>Review room issues</span>
          <span class="opacity-50">→</span>
        </button>
      </div>
      <button class="w-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white py-4 rounded-2xl text-sm flex justify-between items-center mt-6 px-4 transition-colors">
        <span>Open service controls</span>
        <span class="bg-white/20 px-2 py-1 rounded-full text-xs">Quick</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inventory, type InventoryRoom } from '~/composables/useBooking'

const toggleStatus = async (room: InventoryRoom) => {
  const nextStatusMap: Record<string, 'Clean'|'Dirty'|'Cleaning'> = {
    'Clean': 'Dirty',
    'Dirty': 'Cleaning',
    'Cleaning': 'Clean'
  }
  const nextStatus = nextStatusMap[room.status] || 'Clean'
  
  const oldStatus = room.status
  room.status = nextStatus
  
  try {
    await $fetch(`/api/inventory/${room.id}`, {
      method: 'PUT',
      body: { status: nextStatus }
    })
  } catch (error) {
    room.status = oldStatus
    console.error('Failed to update status', error)
  }
}
</script>
