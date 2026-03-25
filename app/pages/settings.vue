<template>
  <div class="h-full flex flex-col p-2 sm:p-4 overflow-hidden space-y-6">
    <div>
      <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Settings</p>
      <h1 class="text-4xl font-[var(--font-display)] text-[var(--text)]">Keep local data tidy.</h1>
    </div>

    <div class="bg-[var(--panel)] p-6 rounded-[32px] border border-[var(--line)] max-w-3xl relative shadow-[var(--shadow)]">
      <h2 class="text-2xl font-[var(--font-display)] text-[var(--text)] mb-2">Data management</h2>
      <p class="text-sm text-[var(--muted)] mb-6">Use this carefully. It clears locally stored bookings and resets the in-browser workspace state.</p>

      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 bg-white/65 border border-[var(--line)] rounded-[24px]">
        <div>
          <h3 class="text-lg font-medium text-[var(--text)]">Clear local storage</h3>
          <p class="text-sm text-[var(--muted)] mt-1">This removes active local bookings and clears the saved browser state for this app.</p>
        </div>
        <button
          @click="resetSystem"
          class="px-6 py-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-full transition-all text-sm font-medium"
        >
          Reset local data
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useBooking } from '~/composables/useBooking'
import { useToast } from '~/composables/useToast'

const { showToast } = useToast()

const resetSystem = () => {
  if (confirm('Are you sure you want to clear the locally stored bookings for this browser? This cannot be undone.')) {
    const { bookings } = useBooking()
    bookings.value = []

    if (typeof window !== 'undefined') {
      localStorage.removeItem('aegis-bookings')
    }

    showToast('Local data cleared')
  }
}
</script>
