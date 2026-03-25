<template>
  <div class="flex-1 flex flex-col w-full max-w-[1800px] mx-auto animate-in fade-in duration-300 relative min-h-[600px]">
    <div class="flex-1 bg-[var(--panel)] shadow-[var(--shadow)] flex flex-col relative rounded-[32px] overflow-hidden border border-[var(--line)]">
      <div class="px-6 py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between z-20 border-b border-[var(--line)] bg-white/35">
        <div class="flex items-center gap-5 flex-wrap">
          <div>
            <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-1">Schedule</p>
            <h2 class="text-2xl font-[var(--font-display)] text-[var(--text)]">See arrivals, stays, and room availability at a glance.</h2>
          </div>

          <div class="flex items-center space-x-2">
            <button @click="prevPeriod" class="p-2 px-3 text-[#6c5849] hover:text-[#a65233] bg-white/90 rounded-full border border-[#d8c6b7] transition-all hover:bg-white shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>

            <div class="flex bg-white/90 rounded-full p-1 border border-[#d8c6b7] shadow-sm">
              <button
                v-for="mode in ['day', 'week', 'month']"
                :key="mode"
                @click="changeViewMode(mode as any)"
                class="px-4 py-1.5 text-xs font-semibold capitalize transition-all rounded-full min-w-[64px]"
                :class="currentViewMode === mode ? 'bg-[#f3dfd4] text-[#a65233]' : 'text-[#6c5849] hover:text-[#33251c]'"
              >
                {{ mode }}
              </button>
            </div>

            <button @click="nextPeriod" class="p-2 px-3 text-[#6c5849] hover:text-[#a65233] bg-white/90 rounded-full border border-[#d8c6b7] transition-all hover:bg-white shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>

        <div class="flex flex-wrap gap-4 text-xs text-[#6c5849] font-medium">
          <div class="flex items-center"><span class="w-3 h-3 bg-white border border-[#cdb8a7] mr-2 rounded-full"></span>Available</div>
          <div class="flex items-center"><span class="w-3 h-3 bg-[#f3dfd4] border border-[#c96f4a] mr-2 rounded-full"></span>Booked</div>
        </div>
      </div>

      <div class="flex-1 overflow-auto relative z-10 custom-scrollbar bg-white/30">
        <ClientOnly>
          <BookingCalendar />
          <template #fallback>
            <div class="h-full w-full flex items-center justify-center text-[var(--muted)] text-sm animate-pulse">Loading the calendar view...</div>
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import BookingCalendar from '~/components/BookingCalendar.vue'
import { useBooking } from '~/composables/useBooking'

const { currentViewMode, changeViewMode, nextPeriod, prevPeriod } = useBooking()
</script>
