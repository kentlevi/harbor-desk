<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    <div v-for="metric in computedMetrics" :key="metric.label" class="bg-[var(--panel)] backdrop-blur-xl p-6 rounded-[28px] shadow-[var(--shadow)] relative overflow-hidden group border border-[var(--line)]">
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--accent)] via-[#e7b48d] to-transparent opacity-70"></div>
      
      <div class="text-[var(--muted)] text-sm mb-3">{{ metric.label }}</div>
      <div class="flex items-end space-x-3">
        <div class="text-3xl font-semibold tracking-tight" :class="(metric as any).valueClass || 'text-[var(--text)]'">{{ metric.value }}</div>
        <div class="text-xs font-semibold mb-1" :class="metric.trendClass">{{ metric.trend }}</div>
      </div>
      
      <!-- Mini Sparkline for Revenue -->
      <div v-if="(metric as any).showSparkline" class="absolute right-4 bottom-2 w-20 h-10 opacity-70 pointer-events-none">
        <svg viewBox="0 0 100 30" class="w-full h-full preserve-3d">
          <defs>
            <linearGradient id="sparkline-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#c96f4a" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#c96f4a" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,30 L0,25 L16,15 L33,20 L50,10 L66,18 L83,5 L100,10 L100,30 Z" fill="url(#sparkline-grad)" />
          <polyline points="0,25 16,15 33,20 50,10 66,18 83,5 100,10" fill="none" stroke="#c96f4a" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useBooking, inventory } from '~/composables/useBooking'

const { bookings } = useBooking()

const isSystemNominal = ref(true)
let interval: any

onMounted(() => {
  const checkHealth = async () => {
    try {
      await $fetch('/api/health')
      isSystemNominal.value = true
    } catch {
      isSystemNominal.value = false
    }
  }
  checkHealth()
  interval = setInterval(checkHealth, 30000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})

const formatPHP = (amount: number) => {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

const computedMetrics = computed(() => {
  const { currentDate } = useBooking()
  const selectionDate = new Date(currentDate.value).toDateString()

  // Filter bookings for the current selected day
  const dailyBookings = bookings.value.filter(b => 
    new Date(b.startTime).toDateString() === selectionDate
  )

  // Occupancy Tracking (based on unique rooms booked today)
  const bookedRoomNumbers = new Set(dailyBookings.map(b => b.roomNumber))
  const occupancyRate = inventory.value.length ? Math.round((bookedRoomNumbers.size / inventory.value.length) * 100) : 0
  
  // Revenue Generation (Summing total pricing from daily confirmed slots)
  const totalRevenue = dailyBookings.reduce((sum, b) => {
    return sum + (b.details?.pricing?.total || 0)
  }, 0)
  
  // Housekeeping Status
  const dirtyCount = inventory.value.filter(r => r.status === 'Dirty').length

  return [
    { label: 'Rooms booked today', value: `${occupancyRate}%`, trend: 'Live', trendClass: occupancyRate > 0 ? 'text-[var(--success)]' : 'text-[var(--muted)]' },
    { label: 'Revenue today', value: formatPHP(totalRevenue), valueClass: 'text-[var(--accent-deep)]', trend: '', trendClass: 'text-[var(--accent-deep)]', showSparkline: true },
    { label: 'Rooms needing care', value: dirtyCount.toString().padStart(2, '0'), trend: dirtyCount > 0 ? 'Needs attention' : 'On track', trendClass: dirtyCount > 0 ? 'text-amber-600' : 'text-[var(--success)]' },
    { label: 'Active stays', value: dailyBookings.length.toString().padStart(2, '0'), trend: isSystemNominal.value ? 'Systems healthy' : 'Offline', trendClass: isSystemNominal.value ? 'text-[var(--success)]' : 'text-red-500' }
  ]
})
</script>
