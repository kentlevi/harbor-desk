<template>
  <div class="w-full h-full flex flex-col pb-4 overflow-hidden relative bg-transparent">
    <!-- Main content area with horizontal scrolling for the grid -->
    <div class="flex-1 flex flex-col relative w-full min-w-[1000px] overflow-x-auto">
      
      <!-- Header Row (Unified Schedule - Day/Week) -->
      <div v-if="currentViewMode !== 'month'" class="flex border-b border-[var(--line)] sticky top-0 bg-white/75 z-20 shadow-sm pl-24 backdrop-blur-sm">
        <div class="flex-1 text-center py-4 flex flex-col items-center justify-center border-r border-[var(--line)]">
          <span class="text-[11px] font-semibold text-[var(--text)] tracking-[0.24em] uppercase">Daily timeline</span>
          <span class="text-[11px] text-[var(--muted)] mt-1">Room activity across the day</span>
        </div>
      </div>

      <!-- Header Row (Calendar Layout - Month) -->
      <div v-else class="grid grid-cols-7 border-b border-[var(--line)] sticky top-0 bg-white/75 z-20 shadow-sm backdrop-blur-sm">
        <div 
          v-for="day in dayNames" 
          :key="day"
          class="text-center py-4 flex flex-col items-center justify-center border-r border-[var(--line)]"
        >
          <span class="text-[11px] font-semibold text-[var(--muted)] tracking-[0.2em] uppercase">{{ day }}</span>
        </div>
      </div>

      <!-- Matrix Rows (Time Progressing Vertically) -->
      <div class="flex-1 overflow-y-auto custom-scrollbar">
        <div class="relative w-full">
          <!-- Timeline overlay (Horizontal line for vertical time flow) -->
          <div v-if="currentViewMode !== 'month'" class="absolute top-0 bottom-0 left-24 right-0 pointer-events-none z-30">
             <div 
               v-for="i in (isDuringOperatingHours ? 1 : 0)" :key="i"
               class="absolute left-0 right-0 h-[1px] bg-[#ef4444] shadow-[0_0_12px_#ef4444]"
               :style="{ top: `${timelinePositionPercentage}%` }"
             >
               <div class="absolute -top-[3px] -left-[4px] w-2 h-2 rounded-full bg-[#ef4444] shadow-[0_0_10px_#ef4444]"></div>
             </div>
          </div>

          <!-- Day/Week View: Vertical Stream -->
          <template v-if="currentViewMode !== 'month'">
            <div 
              v-for="(row, rowIndex) in matrix" 
              :key="row.time.getTime()"
               class="flex relative group border-b border-[var(--line)]"
              :class="{ 'opacity-25 grayscale pointer-events-none': isPast(row.time) }"
            >
              <!-- Time Label (Sticky Left) -->
              <div class="w-24 flex-shrink-0 sticky left-0 bg-white/80 group-hover:bg-white z-10 flex items-center justify-center py-6 border-r border-[var(--line)] shadow-sm">
                <span class="text-[10px] text-[var(--muted)] uppercase tracking-[0.2em]">{{ row.label }}</span>
                <div v-if="isPast(row.time)" class="absolute inset-0 bg-white/55 flex items-center justify-center backdrop-blur-[1px]">
                   <span class="text-[8px] text-[var(--muted)] font-semibold tracking-[0.2em] uppercase -rotate-90">Past</span>
                </div>
              </div>
              
              <!-- Unified Column -->
              <div class="flex flex-1 min-h-[50px] relative group/slot p-1 gap-1 flex-wrap items-start">
                <div 
                  v-if="!isPast(row.time)"
                  @click="openModal(null, { time: row.time })"
                  class="absolute inset-0 z-0 opacity-0 group-hover/slot:opacity-100 transition-all duration-200 cursor-pointer flex items-center justify-center bg-[var(--accent-soft)] border-l border-[var(--accent)]/20"
                >
                   <span class="text-[8px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-deep)]">Add stay</span>
                </div>

                <div 
                  v-for="booking in row.bookings" 
                  :key="booking.id"
                  @click.stop="openModal(booking.roomNumber, { isBooked: true, booking, time: row.time })"
                  class="relative z-10 min-w-[140px] flex-1 max-w-[200px] h-14 rounded-xl border-l-2 border-[var(--accent)] bg-white p-2 flex flex-col justify-center cursor-pointer hover:bg-[#fff7f1] transition-colors shadow-sm occupied-slot"
                >
                  <div class="flex items-center justify-between gap-2 overflow-hidden">
                    <span class="text-[10px] text-[var(--text)] font-semibold truncate tracking-tight">{{ extractGuestName(booking.details?.name || 'Reserved') }}</span>
                    <span class="text-[8px] text-[var(--accent-deep)] whitespace-nowrap opacity-80">{{ booking.roomNumber }}</span>
                  </div>
                  <span class="text-[8px] opacity-70 mt-0.5" :style="{
                      color: (!booking.status || booking.status === 'CONFIRMED') ? '#a65233' : 
                             (booking.status === 'PENDING' ? '#fbbf24' : '#ef4444')
                  }">
                    {{ formatSlotTimeRange(booking.startTime, booking.endTime) }}
                  </span>
                </div>
              </div>
            </div>
          </template>

          <!-- Month View: 7-Column Grid -->
          <template v-else>
            <div class="grid grid-cols-7 w-full h-full min-h-[600px]">
              <div 
                v-for="(day, index) in matrix" 
                :key="day.time.getTime()"
                class="min-h-[120px] border-r border-b border-[var(--line)] p-2 relative group/cell transition-colors hover:bg-white/65"
                :class="[
                  day.time.getMonth() !== currentDate.getMonth() ? 'opacity-45 bg-white/20' : 'bg-white/35',
                  day.occupancy > 0 ? 'bg-[var(--accent-soft)]/70' : '',
                  isPast(day.time) ? 'bg-white/25' : '',
                  isToday(day.time) ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/30 border-[var(--accent)]/30' : ''
                ]"
                :id="isToday(day.time) ? 'today-marker' : undefined"
                @click="!isPast(day.time) && openModal(null, { time: day.time })"
              >
                <!-- Date Label -->
                <div class="text-[10px] mb-2 flex justify-between items-center" :class="day.time.getDate() === new Date().getDate() && day.time.getMonth() === new Date().getMonth() ? 'text-[var(--accent-deep)] font-semibold' : 'text-[var(--muted)]'">
                   <span>{{ day.time.getDate() }}</span>
                   <span v-if="isPast(day.time)" class="text-[8px] tracking-[0.18em] opacity-60 font-medium uppercase">Past</span>
                </div>

                <!-- Bookings Summary (Aegis Aligned Ribbons) -->
                <div class="flex flex-col gap-1 overflow-visible">
                   <div 
                     v-for="(booking, bIdx) in day.bookings" 
                     :key="booking ? booking.id : `empty-${bIdx}`"
                     class="h-5 relative"
                   >
                     <div 
                       v-if="booking"
                       @click.stop="openModal(booking.roomNumber, { isBooked: true, booking, time: day.time })"
                       class="absolute inset-0 px-2 py-0.5 flex items-center pointer-events-auto z-10 overflow-hidden hover:brightness-110 cursor-pointer transition-all border-l border-white/10"
                       :class="[
                         getStretchClass(booking, day.time),
                         getBookingStatus(booking) === 'CRITICAL' ? 'booking-critical' : ''
                       ]"
                       :style="{ 
                         backgroundColor: getBookingColor(booking),
                         color: 'white',
                         boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                       }"
                     >
                       <template v-if="getStretchClass(booking, day.time) === 'booking-stretch-start' || getStretchClass(booking, day.time) === 'rounded-[1px]'">
                         <span class="text-[9px] font-bold truncate leading-none drop-shadow-sm uppercase font-mono">
                           {{ booking.details?.name || 'Reserved' }}
                         </span>
                       </template>
                     </div>
                   </div>
                </div>

                <!-- Heatmap Backdrop -->
                <div 
                  v-if="day.occupancy > 0"
                  class="absolute inset-x-0 bottom-0 h-1 bg-[var(--accent)]/25"
                  :style="{ width: `${day.occupancy * 100}%` }"
                ></div>
              </div>
            </div>
          </template>
      </div>
    </div>

    <!-- Extracted Booking Modal -->
    <BookingModal 
      :is-open="isModalOpen"
      :slot-data="selectedSlot"
      :room-def="selectedRoomDef"
      :is-submitting="isSubmitting"
      @close="closeModal"
      @submit="submitBooking"
    />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useBooking, inventory, type Booking } from '~/composables/useBooking'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'
import BookingModal from './BookingModal.vue'

const { bookings, addBooking, currentViewMode, currentDate } = useBooking()
const { currentUser } = useAuth()
const { showToast } = useToast()

const now = ref(new Date())
let nowTimer: any = null

const isToday = (date: Date) => {
  const d = new Date(date)
  const n = new Date(now.value)
  return d.getFullYear() === n.getFullYear() && 
         d.getMonth() === n.getMonth() && 
         d.getDate() === n.getDate()
}

const isPast = (date: Date) => {
  if (currentViewMode.value === 'day') {
    return (date.getTime() + 30 * 60000) < now.value.getTime()
  } else {
    const startOfToday = new Date(now.value)
    startOfToday.setHours(0, 0, 0, 0)
    return date.getTime() < startOfToday.getTime()
  }
}

const scrollToToday = () => {
  const marker = document.getElementById('today-marker')
  if (marker) {
    marker.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

onMounted(() => {
  nowTimer = setInterval(() => {
    now.value = new Date()
  }, 60000)
  
  if (currentViewMode.value === 'month') {
     setTimeout(scrollToToday, 500) // Small delay for rendering stabilization
  }
})

const getStretchClass = (booking: any, day: Date) => {
  if (currentViewMode.value !== 'month') return ''
  
  const bStart = new Date(booking.startTime)
  bStart.setHours(0,0,0,0)
  const bEnd = new Date(booking.endTime)
  // End of multi-day is usually the midnight of the next day
  // So we subtract 1ms to get the actual last day of stay
  bEnd.setMilliseconds(bEnd.getMilliseconds() - 1)
  bEnd.setHours(0,0,0,0)
  
  const current = new Date(day)
  current.setHours(0,0,0,0)
  
  if (bStart.getTime() === bEnd.getTime()) return 'rounded-[1px]'
  
  if (current.getTime() === bStart.getTime()) return 'booking-stretch-start'
  if (current.getTime() === bEnd.getTime()) return 'booking-stretch-end'
  return 'booking-stretch-middle'
}

const formatHeaderTime = (date: Date) => {
  if (currentViewMode.value === 'day') {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  } else if (currentViewMode.value === 'week') {
    return date.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit' }).toUpperCase()
  } else {
    return date.toLocaleDateString('en-US', { day: '2-digit' }).toUpperCase()
  }
}

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const generateBaseIntervals = () => {
   const intervals = []
   const base = new Date(currentDate.value)
   
   if (currentViewMode.value === 'day') {
     base.setHours(9, 0, 0, 0)
     for(let i=0; i<16; i++) {
       intervals.push(new Date(base.getTime() + i * 30 * 60000))
     }
   } else if (currentViewMode.value === 'week') {
     base.setHours(0, 0, 0, 0)
     for(let i=0; i<7; i++) {
       intervals.push(new Date(base.getTime() + i * 24 * 60 * 60 * 1000))
     }
   } else {
     // Month View: 7-column grid logic
     const startOfMonth = new Date(base.getFullYear(), base.getMonth(), 1)
     const startPadding = startOfMonth.getDay() // 0 = Sun
     const firstDayOfGrid = new Date(startOfMonth)
     firstDayOfGrid.setDate(firstDayOfGrid.getDate() - startPadding)
     
     for(let i=0; i<42; i++) {
        intervals.push(new Date(firstDayOfGrid.getTime() + i * 24 * 60 * 60 * 1000))
     }
   }
   return intervals
}

const baseIntervals = computed(generateBaseIntervals)

const timeHeaders = computed(() => {
  return baseIntervals.value.map(t => formatHeaderTime(t))
})

const formatSlotTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}

const formatSlotTimeRange = (start: Date, end: Date) => {
  return `${formatSlotTime(start)} - ${formatSlotTime(end)}`
}

const extractGuestName = (fullName: string) => {
  if (!fullName || fullName === 'RESERVED') return 'RESERVED'
  return fullName.toUpperCase()
}

const AEGIS_STATUS_COLORS = {
  NEW: '#06B6D4',      // Aegis Cyan
  ACTIVE: '#6366F1',   // Aegis Indigo
  CRITICAL: '#F59E0B', // Aegis Amber
  ARCHIVED: '#475569'  // Aegis Slate
}

const getBookingStatus = (booking: Booking) => {
  const currentTime = now.value.getTime()
  const start = booking.startTime.getTime()
  const end = booking.endTime.getTime()
  const duration = end - start

  if (currentTime > end) return 'ARCHIVED'
  
  const elapsed = currentTime - start
  const progress = elapsed / duration

  if (progress < 0.15) return 'NEW'
  if (progress > 0.85) return 'CRITICAL'
  return 'ACTIVE'
}

const getBookingColor = (booking: Booking) => {
  const status = getBookingStatus(booking)
  return AEGIS_STATUS_COLORS[status]
}

const matrix = computed(() => {
   if (currentViewMode.value !== 'month') {
      // Standard Vertical Stream for Day/Week
      return baseIntervals.value.map((start, intervalIndex) => {
         const duration = currentViewMode.value === 'day' ? 30 * 60000 : 24 * 60 * 60 * 1000
         const end = new Date(start.getTime() + duration)
         const intervalBookings = bookings.value.filter((b: Booking) => 
            start < b.endTime && end > b.startTime
         )
         let occupancy = intervalBookings.length / (currentViewMode.value === 'day' ? (inventory.value.length || 1) : ((inventory.value.length || 1) * 24))
         return {
            time: start,
            label: timeHeaders.value[intervalIndex],
            bookings: intervalBookings,
            occupancy
         }
      })
   }

   // High-Fidelity Monthly Stacking (Weekly Packing Algorithm)
   const days = baseIntervals.value
   const processedMatrix: any[] = []

   for (let i = 0; i < days.length; i += 7) {
      const weekDays = days.slice(i, i + 7)
      if (weekDays.length === 0) continue
      
      const weekStart = weekDays[0]
      const lastDay = weekDays[weekDays.length - 1]
      if (!weekStart || !lastDay) continue

      const weekEnd = new Date(lastDay.getTime() + 24 * 60 * 60 * 1000)
      
      const weekBookings = bookings.value.filter((b: Booking) => 
         b.startTime < weekEnd && b.endTime > weekStart
      )

      // Sort: Priority to multi-day bookings
      const sortedBookings = [...weekBookings].sort((a, b) => {
         const aDur = a.endTime.getTime() - a.startTime.getTime()
         const bDur = b.endTime.getTime() - b.startTime.getTime()
         if (bDur !== aDur) return bDur - aDur
         return a.startTime.getTime() - b.startTime.getTime()
      })

      const rows: (Booking | null)[][] = []
      
      sortedBookings.forEach(booking => {
         let rowIndex = -1
         for (let r = 0; r < rows.length; r++) {
            let isFree = true
            for (let d = 0; d < 7; d++) {
               const dayStart = weekDays[d]
               if (!dayStart) continue
               const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)
               if (booking.startTime < dayEnd && booking.endTime > dayStart) {
                  if (rows[r][d]) { isFree = false; break }
               }
            }
            if (isFree) { rowIndex = r; break }
         }

         if (rowIndex === -1) {
            rowIndex = rows.length
            rows.push(new Array(7).fill(null))
         }

         for (let d = 0; d < 7; d++) {
            const dayStart = weekDays[d]
            if (!dayStart) continue
            const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)
            if (booking.startTime < dayEnd && booking.endTime > dayStart) {
               rows[rowIndex][d] = booking
            }
         }
      })

      weekDays.forEach((day, dIdx) => {
         if (!day) return
         const dayBookings = rows.map(r => r[dIdx])
         const occupants = weekBookings.filter(b => {
             const ds = new Date(day).setHours(0,0,0,0)
             const de = new Date(day).setHours(23,59,59,999)
             return b.startTime.getTime() < de && b.endTime.getTime() > ds
         })
         
         processedMatrix.push({
            time: day,
            label: formatHeaderTime(day),
            bookings: dayBookings,
            occupancy: occupants.length / (inventory.value.length || 1)
         })
      })
   }

   return processedMatrix
})

const isModalOpen = ref(false)
const selectedSlot = ref<any>(null)
const selectedResource = ref<string | null>(null)
const isSubmitting = ref(false)

const selectedRoomDef = computed(() => {
  if (!selectedResource.value) return null
  return inventory.value.find(r => r.name === selectedResource.value) || null
})

const openModal = (resourceId: string | null, slot: any) => {
  if (!slot.isBooked && currentUser.value?.role === 'VIEWER') {
     showToast('ACCESS_DENIED: INSUFFICIENT_CLEARANCE_FOR_ALLOCATION')
     return
  }
  selectedResource.value = resourceId
  selectedSlot.value = slot
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
  setTimeout(() => {
     selectedSlot.value = null
     selectedResource.value = null
  }, 150)
}

const submitBooking = async (formData: any) => {
  if(!selectedSlot.value || isSubmitting.value) return
  
  isSubmitting.value = true
  try {
    const { start: dayStart, end: dayEnd } = getDayBounds()
    
    // Calculate total duration based on view mode units
    const unitMs = currentViewMode.value === 'day' ? 30 * 60000 : 24 * 60 * 60 * 1000
    const startTime = formData.startTime || new Date(selectedSlot.value.time)
    const endTime = formData.endTime || new Date(startTime.getTime() + (formData.duration || 1) * unitMs)

    await addBooking({
      roomNumber: formData.roomNumber,
      startTime,
      endTime,
      details: {
        name: formData.name,
        nationality: formData.nationality,
        idType: formData.idType,
        idNumber: formData.idNumber,
        discountType: formData.discountType,
        isDpaCompliant: formData.isDpaCompliant,
        pricing: {
          baseRate: formData.pricing.baseRate,
          duration: formData.duration,
          discount: formData.pricing.discount,
          vat: formData.pricing.vat,
          serviceCharge: formData.pricing.serviceCharge,
          total: formData.pricing.total
        }
      }
    })
    closeModal()
  } catch (error: any) {
    console.error('Booking failed:', error)
  } finally {
    isSubmitting.value = false
  }
}

// Timeline tracker logic
const getDayBounds = () => {
  const base = baseIntervals.value[0] || new Date()
  const start = new Date(base.getTime()).setHours(9, 0, 0, 0)
  const end = new Date(base.getTime()).setHours(17, 0, 0, 0)
  return { start, end }
}

const isDuringOperatingHours = computed(() => {
  if (currentViewMode.value !== 'day') return false
  if (new Date(currentDate.value).toDateString() !== new Date().toDateString()) return false
  
  const { start, end } = getDayBounds()
  const current = now.value.getTime()
  return current >= start && current <= end
})

const timelinePositionPercentage = computed(() => {
  if (currentViewMode.value !== 'day') return 0
  const { start, end } = getDayBounds()
  const current = now.value.getTime()
  const totalDuration = end - start
  const elapsed = current - start
  return Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100)
})
</script>

<style scoped>
.occupied-slot {
  background-color: rgba(255, 250, 244, 0.96) !important;
  border-top-color: transparent !important;
  box-shadow: 0 10px 24px rgba(105, 70, 41, 0.08) !important;
  cursor: pointer !important;
  overflow: hidden;
  z-index: 0;
  transition: all 0.2s ease-in-out !important;
}
.occupied-slot:hover {
  background-color: #fff7f1 !important;
  box-shadow: 0 12px 26px rgba(105, 70, 41, 0.12) !important;
}

/* Temporal Bridging (Stretch) */
.booking-stretch-start {
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  border-top-left-radius: 4px !important;
  border-bottom-left-radius: 4px !important;
  margin-right: -10px;
  z-index: 20 !important;
}

.booking-critical {
  border: 1px solid rgba(245, 158, 11, 0.5) !important;
  box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.12), 0 12px 26px rgba(245, 158, 11, 0.08) !important;
}
.booking-stretch-middle {
  border-radius: 0 !important;
  margin-left: -10px;
  margin-right: -10px;
  z-index: 15 !important;
}
.booking-stretch-end {
  border-top-left-radius: 0 !important;
  border-bottom-left-radius: 0 !important;
  border-top-right-radius: 4px !important;
  border-bottom-right-radius: 4px !important;
  margin-left: -10px;
  z-index: 10 !important;
}

.conflict-pulse {
  outline: 2px solid #ef4444 !important;
  outline-offset: -2px;
}
</style>
