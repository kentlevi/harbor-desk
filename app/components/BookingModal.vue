<template>
  <Teleport to="body">
    <div 
      v-show="isOpen" 
      class="fixed inset-0 z-[100] flex items-center justify-center bg-[#040f1a]/80 backdrop-blur-md transition-opacity duration-150"
    >
     <div 
       class="bg-[#091420] rounded-[0.125rem] p-6 max-w-sm w-full mx-4 relative overflow-hidden transition-transform duration-150 transform shadow-[0_12px_24px_rgba(4,15,26,0.4)] border border-[#16202d]"
       :class="isOpen ? 'scale-100' : 'scale-95'"
     >
       <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#67E2D1] to-[#85FFED] opacity-80"></div>
       
        <div v-if="slotData">
          <div class="bg-[#16202d] -mx-6 -mt-6 p-6 mb-4">
            <h2 class="text-xl font-bold text-white font-mono flex items-center">
              <span class="w-2 h-2 rounded-full bg-accent mr-2 shadow-[0_0_8px_#67E2D1]"></span>
              {{ activeRoomDef.name }} | {{ formatHeaderContext(slotData.time) }}
            </h2>
          </div>
          
           <!-- Observation Mode: Electronic Folio -->
           <div v-if="slotData.isBooked && slotData.booking" class="space-y-4 animate-in fade-in slide-in-from-bottom-1 duration-300">
             <div class="grid grid-cols-2 gap-4">
                <div>
                   <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Resource Status</label>
                   <div class="flex items-center space-x-2">
                      <span class="w-1.5 h-1.5 rounded-full" :class="{
                        'bg-accent shadow-[0_0_6px_#67E2D1]': slotData.booking.status === 'CONFIRMED' || !slotData.booking.status,
                        'bg-amber-500 shadow-[0_0_6px_#f59e0b]': slotData.booking.status === 'PENDING',
                        'bg-red-500 shadow-[0_0_6px_#ef4444]': slotData.booking.status === 'FLAGGED'
                      }"></span>
                      <span class="text-[10px] font-mono text-white tracking-widest uppercase">{{ slotData.booking.status || 'CONFIRMED' }}</span>
                   </div>
                </div>
                <div>
                   <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Reference ID</label>
                   <span class="text-[10px] font-mono text-white tracking-widest uppercase">AEGIS-{{ slotData.booking.id.slice(0, 8) }}</span>
                </div>
             </div>

             <div class="bg-[#111C28] p-4 rounded-[0.125rem] border border-[#16202d] space-y-3">
                <div>
                   <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Client Identity</label>
                   <div class="text-sm font-bold font-mono text-white tracking-wider flex justify-between items-center">
                      <span>{{ slotData.booking.details?.name || 'RESERVED' }}</span>
                      <span class="text-[10px] text-[#bcc9c6] opacity-70 border border-[#3d4947] px-1.5 py-0.5 rounded-[0.125rem]">{{ slotData.booking.details?.nationality || 'N/A' }}</span>
                   </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                   <div v-if="slotData.booking.details?.idType && slotData.booking.details?.idType !== 'NONE'">
                      <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Authentication</label>
                      <div class="text-[10px] font-mono text-[#bcc9c6] tracking-widest uppercase">{{ slotData.booking.details.idType }} : {{ slotData.booking.details.idNumber ? '***'+slotData.booking.details.idNumber.slice(-4) : 'REDACTED' }}</div>
                   </div>
                </div>
             </div>

              <div class="bg-[#111C28] p-4 rounded-[0.125rem] border border-[#16202d] mb-4">
                 <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Check-In</label>
                        <div class="text-[10px] font-mono text-[#bcc9c6] tracking-widest uppercase">{{ formatDateTime(checkInDate) }}</div>
                    </div>
                    <div>
                        <label class="block text-[8px] uppercase tracking-widest mb-1 text-[#3d4947] font-mono">Check-Out</label>
                        <div class="text-[10px] font-mono text-accent tracking-widest uppercase">{{ formatDateTime(checkOutDate) }}</div>
                    </div>
                 </div>
              </div>

              <!-- Pricing Breakdown -->
              <div class="bg-[#111C28] p-4 rounded-[0.125rem] font-mono text-[10px] tracking-widest text-[#bcc9c6] space-y-2 border border-[#16202d]">
                <div class="flex justify-between">
                  <span>RATE_BASE ({{ slotData.booking.details?.pricing?.duration || 1 }} UNIT)</span>
                  <span>{{ formatPHP(slotData.booking.details?.pricing?.baseRate || activeRoomDef.baseRate) }}</span>
                </div>
                <div v-if="slotData.booking.details?.pricing?.duration > 1" class="flex justify-between text-accent/70">
                   <span>TEMPORAL_MULTIPLIER</span>
                   <span>x {{ slotData.booking.details.pricing.duration }}</span>
                </div>
                <div v-if="slotData.booking.details?.pricing?.discount > 0" class="flex justify-between text-accent">
                  <span>DISCOUNT_APPLIED</span>
                  <span>- {{ formatPHP(slotData.booking.details.pricing.discount) }}</span>
                </div>
                <div class="flex justify-between">
                 <span>VAL ADDED TAX</span>
                 <span>{{ formatPHP(slotData.booking.details?.pricing?.vat || 0) }}</span>
               </div>
               <div v-if="slotData.booking.details?.pricing?.serviceCharge" class="flex justify-between">
                 <span>SERVICE_CHARGE</span>
                 <span>{{ formatPHP(slotData.booking.details.pricing.serviceCharge) }}</span>
               </div>
                <div class="flex justify-between border-t border-[#16202d] pt-2 text-white font-bold text-xs mt-2 relative">
                  <div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#3d4947] to-transparent"></div>
                  <span>FINAL_TOTAL</span>
                  <span class="text-accent">{{ formatPHP(slotData.booking.details?.pricing?.total || 0) }}</span>
                </div>
              </div>

              <div class="flex space-x-2 mt-6">
                <button @click="$emit('close')" class="flex-1 bg-transparent border border-[#3d4947]/15 text-[#bcc9c6] hover:bg-[#202b37] hover:border-transparent hover:text-white rounded-[0.125rem] py-3 transition-all font-semibold text-xs tracking-widest uppercase">
                  Close
                </button>
                <NuxtLink :to="`/receipt/${slotData.booking.id}`" class="flex-1 bg-[#16202d] text-accent border border-accent/30 hover:bg-accent hover:text-[#040f1a] rounded-[0.125rem] py-3 transition-all font-semibold text-xs tracking-widest text-center uppercase flex items-center justify-center shadow-[0_4px_10px_rgba(103,226,209,0.1)]">
                  Export Receipt
                </NuxtLink>
              </div>
            </div>

            <!-- Interaction Mode: New Booking -->
            <div v-else class="space-y-4">
              <div>
                 <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono">Resource Allocation</label>
                 <select v-model="form.roomNumber" class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none transition-colors font-mono text-sm appearance-none">
                    <option v-for="room in inventory" :key="room.name" :value="room.name">
                      {{ room.name }}
                    </option>
                 </select>
              </div>

              <div class="grid grid-cols-2 gap-4">
                 <div>
                    <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono">Expected Check-In</label>
                    <input 
                      v-model="form.checkInDateString" 
                      :type="currentViewMode === 'day' ? 'datetime-local' : 'date'" 
                      class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none font-mono text-sm" 
                      style="color-scheme: dark;"
                      @change="handleCheckInChange"
                    />
                 </div>
                 <div>
                    <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono">Expected Check-Out</label>
                    <input 
                      v-model="form.checkOutDateString" 
                      :type="currentViewMode === 'day' ? 'datetime-local' : 'date'" 
                      :min="minCheckOutDateRef"
                      class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none font-mono text-sm" 
                      style="color-scheme: dark;"
                    />
                 </div>
              </div>

              <div class="relative">
                <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono flex items-center justify-between">
                   <span>Client Identity *</span>
                   <span v-if="isReturningVIP" class="text-accent text-[8px] tracking-widest bg-accent/20 px-1.5 py-0.5 rounded-[0.125rem] border border-accent/30 animate-pulse">VIP IDENTIFIED</span>
                </label>
                <input 
                  ref="nameInput"
                  v-model="form.name" 
                  type="text" 
                  class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none transition-colors font-mono text-sm relative z-20" 
                  :class="{'border-red-500 text-red-200': formErrors.name, 'border-accent shadow-[0_0_12px_rgba(103,226,209,0.2)] text-accent': isReturningVIP}"
                  placeholder="Target name..."
                  @input="searchGuests"
                  @keyup.enter="submit"
                />
                
                <!-- Autocomplete Dropdown -->
                <div v-if="guestSuggestions.length > 0" class="absolute left-0 right-0 top-full mt-1 bg-[#16202d] border border-[#3d4947] rounded-[0.125rem] shadow-[0_8px_32px_rgba(4,15,26,0.8)] z-50 animate-in fade-in slide-in-from-top-1 w-full max-h-48 overflow-y-auto custom-scrollbar">
                  <div 
                    v-for="guest in guestSuggestions" 
                    :key="guest.id"
                    @click="selectGuest(guest)"
                    class="px-4 py-3 hover:bg-[#202b37] cursor-pointer flex justify-between items-center border-b border-[#3d4947]/30 last:border-0 transition-colors"
                  >
                    <div class="flex flex-col">
                      <span class="text-sm font-mono font-bold tracking-widest" :class="guest.isVIP ? 'text-amber-400' : 'text-white'">{{ guest.name }}</span>
                      <span class="text-[9px] font-mono text-accent uppercase tracking-widest">{{ guest.idType }}: ***{{ guest.idNumber?.slice(-4) || 'XXXX' }}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                       <span v-if="guest.isVIP" class="px-2 py-0.5 bg-amber-500/20 border border-amber-500/50 text-amber-400 text-[8px] rounded-[0.125rem] uppercase tracking-widest font-mono">VIP</span>
                       <span class="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[8px] rounded-[0.125rem] uppercase tracking-widest font-mono border border-indigo-500/30">{{ guest.visits }} VISITS</span>
                    </div>
                  </div>
                </div>

                <span v-if="formErrors.name" class="text-red-500 text-[8px] uppercase tracking-widest mt-1 block">{{ formErrors.name }}</span>
              </div>

              <div class="grid grid-cols-2 gap-4">
                 <div>
                    <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono">Nationality</label>
                    <input v-model="form.nationality" list="nationalities" class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none font-mono text-sm" placeholder="Search nationality..." @keyup.enter="submit" />
                    <datalist id="nationalities">
                      <option value="Filipino"></option>
                      <option value="American"></option>
                      <option value="British"></option>
                      <option value="Canadian"></option>
                      <option value="Chinese"></option>
                      <option value="Japanese"></option>
                      <option value="Korean"></option>
                      <option value="Australian"></option>
                      <option value="Indian"></option>
                      <option value="Spanish"></option>
                      <option value="German"></option>
                      <option value="French"></option>
                    </datalist>
                 </div>
                 <div>
                    <label class="block text-[10px] uppercase tracking-wider mb-2 text-[#bcc9c6] font-mono">Credential Type</label>
                    <select v-model="form.idType" class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-[#bcc9c6] outline-none font-mono text-sm appearance-none">
                      <option value="Passport">Passport</option>
                      <option value="PhilID">PhilID</option>
                      <option value="Driver's License">Driver's License</option>
                      <option value="UMID">UMID</option>
                      <option value="NONE">NONE</option>
                    </select>
                 </div>
              </div>
              
              <div>
                 <label class="block text-[10px] uppercase tracking-wider mb-2 text-accent font-mono" :class="{'text-red-400': formErrors.idNumber}">ID Number *</label>
                 <input v-model="form.idNumber" class="w-full bg-[#111C28] border-b-2 border-[#16202d] focus:border-accent rounded-[0.125rem] px-3 py-2 text-white outline-none font-mono text-sm placeholder-[#3d4947]" :class="{'border-red-500': formErrors.idNumber}" placeholder="Input precise ID..." @keyup.enter="submit" @input="delete formErrors.idNumber" />
                 <span v-if="formErrors.idNumber" class="text-red-500 text-[8px] uppercase tracking-widest mt-1 block">{{ formErrors.idNumber }}</span>
              </div>
              
              <!-- Discount Options -->
              <div class="bg-[#111C28] p-3 rounded-[0.125rem] border border-[#16202d]">
                <label class="block text-[10px] uppercase tracking-wider mb-3 text-[#bcc9c6] font-mono">Equity Discount</label>
                <div class="flex space-x-2">
                   <button 
                     v-for="type in ['None', 'Senior', 'PWD']" 
                     :key="type"
                     @click="form.discountType = type"
                     class="flex-1 py-1.5 text-[10px] font-mono tracking-widest uppercase transition-colors rounded-[0.125rem] border"
                     :class="form.discountType === type ? 'bg-accent/10 border-accent/50 text-accent font-bold' : 'bg-[#091420] border-[#3d4947]/30 text-[#bcc9c6] hover:border-[#3d4947] hover:text-white'"
                   >
                     {{ type }}
                   </button>
                </div>
              </div>

              <!-- DPA Consent toggle -->
              <div class="flex flex-col mb-1">
                <div class="flex items-center justify-between bg-accent/5 p-3 rounded-[0.125rem] border cursor-pointer transition-colors" 
                  :class="formErrors.isDpaCompliant ? 'border-red-500 bg-red-500/10' : 'border-accent/20'"
                  @click="form.isDpaCompliant = !form.isDpaCompliant; if(form.isDpaCompliant) delete formErrors.isDpaCompliant">
                  <label class="text-[10px] uppercase tracking-wider text-accent font-mono pointer-events-none" :class="{'text-red-400': formErrors.isDpaCompliant}">DPA 2012 Consent *</label>
                  <div class="w-8 h-4 rounded-full relative transition-colors duration-200"
                    :class="form.isDpaCompliant ? 'bg-accent' : 'bg-[#202b37]'">
                    <span class="absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform duration-200"
                      :class="form.isDpaCompliant ? 'transform translate-x-4' : ''"></span>
                  </div>
                </div>
                <span v-if="formErrors.isDpaCompliant" class="text-red-500 text-[8px] uppercase tracking-widest mt-1 block">{{ formErrors.isDpaCompliant }}</span>
              </div>
              
              <!-- Pricing Breakdown -->
              <div class="bg-[#111C28] p-4 rounded-[0.125rem] font-mono text-[10px] tracking-widest text-[#bcc9c6] space-y-2 border border-[#16202d]">
                <div class="flex justify-between">
                  <span>UNIT_RATE ({{ activeRoomDef.type }})</span>
                  <span>{{ formatPHP(baseRate) }}</span>
                </div>
                <div class="flex justify-between text-accent/70">
                   <span v-if="currentViewMode === 'day'">TEMPORAL_DURATION ({{ computedDuration / 2 }} {{ computedDuration / 2 === 1 ? 'Hour' : 'Hours' }})</span>
                   <span v-else>TEMPORAL_DURATION ({{ computedDuration }} {{ computedDuration === 1 ? 'Day' : 'Days' }})</span>
                   <span>x {{ computedDuration }}</span>
                </div>
                <div v-if="form.discountType !== 'None'" class="flex justify-between text-accent">
                  <span>EQUITY_ADJ (20% {{ form.discountType }})</span>
                  <span>- {{ formatPHP(discountAmount) }}</span>
                </div>
                <div class="flex justify-between">
                 <span>VAT ({{ form.discountType !== 'None' ? '0% EXEMPT' : '12%' }})</span>
                 <span>{{ formatPHP(vatAmount) }}</span>
               </div>
               <div class="flex justify-between">
                 <span>SERVICE_CHARGE (10%)</span>
                 <span>{{ formatPHP(serviceCharge) }}</span>
               </div>
                <div class="flex justify-between border-t border-[#16202d] pt-2 text-white font-bold text-xs mt-2 relative">
                   <div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#3d4947] to-transparent"></div>
                  <span>GRAND_TOTAL</span>
                  <span class="text-accent">{{ formatPHP(totalAmount) }}</span>
                </div>
              </div>
             <div class="flex space-x-2 mt-6">
               <button @click="$emit('close')" class="flex-1 bg-transparent border border-[#3d4947]/15 text-[#bcc9c6] hover:bg-[#202b37] hover:border-transparent hover:text-white rounded-[0.125rem] py-2 transition-all font-semibold text-xs tracking-widest">
                 Cancel
               </button>
               <button @click="submit" class="flex-1 btn-primary tracking-wider text-xs" :disabled="isSubmitting || !form.name.trim()">
                 {{ isSubmitting ? 'Saving...' : 'Confirm Booking' }}
               </button>
             </div>
           </div>
        </div>
     </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useBooking, inventory } from '~/composables/useBooking'
import { useToast } from '~/composables/useToast'
import { z } from 'zod'

const bookingSchema = z.object({
  name: z.string().min(2, 'Identity must be at least 2 characters.'),
  idNumber: z.string().min(5, 'Precise ID Number is required.'),
  isDpaCompliant: z.literal(true, {
    message: 'DPA 2012 Consent must be acknowledged.'
  }),
})

const formErrors = ref<Record<string, string>>({})

const props = defineProps<{
  isOpen: boolean
  slotData: any
  roomDef: any
  isSubmitting: boolean
}>()

const emit = defineEmits(['close', 'submit'])
const { currentViewMode } = useBooking()

const form = ref({
  name: '',
  nationality: 'Filipino',
  idType: 'NONE',
  idNumber: '',
  discountType: 'None',
  isDpaCompliant: false,
  roomNumber: '',
  checkInDateString: '',
  checkOutDateString: ''
})

const nameInput = ref<HTMLInputElement | null>(null)

// VIP CRM Autocomplete Logic
const guestSuggestions = ref<any[]>([])
const isReturningVIP = ref(false)
let searchTimeout: any

const searchGuests = () => {
  delete formErrors.value.name
  isReturningVIP.value = false
  clearTimeout(searchTimeout)

  if (form.value.name.length < 2) {
    guestSuggestions.value = []
    return
  }

  // Debounce API fuzzy search fetch
  searchTimeout = setTimeout(async () => {
    try {
      const results = await $fetch(`/api/guests/search?q=${encodeURIComponent(form.value.name)}`)
      guestSuggestions.value = results as any[]
    } catch(e) {
      guestSuggestions.value = []
    }
  }, 250)
}

const selectGuest = (guest: any) => {
  form.value.name = guest.name
  form.value.nationality = guest.nationality || 'Filipino'
  form.value.idType = guest.idType || 'NONE'
  form.value.idNumber = guest.idNumber || ''
  
  if (guest.isVIP || guest.visits > 3) {
    // Escalate privileges if VIP or frequent flyer
    isReturningVIP.value = true
  }

  guestSuggestions.value = []
}

// Derived room definition for pricing and labels
const activeRoomDef = computed(() => {
  if (props.slotData?.isBooked && props.slotData?.booking) {
    return inventory.value.find(r => r.name === props.slotData.booking.roomNumber) || props.roomDef
  }
  return inventory.value.find(r => r.name === form.value.roomNumber) || inventory.value[0]
})

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    const checkIn = props.slotData?.time ? new Date(props.slotData.time) : new Date()
    const tzOffsetIn = checkIn.getTimezoneOffset() * 60000
    const localISOIn = new Date(checkIn.getTime() - tzOffsetIn).toISOString().slice(0, 16)
    const initCheckInDateStr = currentViewMode.value === 'day' ? localISOIn : (localISOIn.split('T')[0] || '')

    const unitMs = currentViewMode.value === 'day' ? 30 * 60000 : 24 * 60 * 60 * 1000
    const checkOutLocal = new Date(checkIn.getTime() + unitMs)
    
    // Convert to local time format exactly aligning with date/datetime-local inputs
    const tzOffsetOut = checkOutLocal.getTimezoneOffset() * 60000
    const localISOOut = new Date(checkOutLocal.getTime() - tzOffsetOut).toISOString().slice(0, 16)
    const initCheckOutDateStr = currentViewMode.value === 'day' ? localISOOut : (localISOOut.split('T')[0] || '')

    form.value.name = ''
    form.value.nationality = 'Filipino'
    form.value.idType = 'NONE'
    form.value.idNumber = ''
    form.value.discountType = 'None'
    form.value.isDpaCompliant = false
    form.value.roomNumber = props.roomDef?.name || inventory.value[0]?.name
    form.value.checkInDateString = initCheckInDateStr
    form.value.checkOutDateString = initCheckOutDateStr
    formErrors.value = {}
    
    nextTick(() => {
      setTimeout(() => nameInput.value?.focus(), 150)
    })
  }
})

// Currency Formatter Utility for Philippine Peso
const formatPHP = (amount: number) => {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount)
}

const formatHeaderContext = (date: Date) => {
  if (!date) return ''
  if (currentViewMode.value === 'day') {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()
  }
}

const parseCheckOutDate = (dateStr: string) => {
  if (!dateStr) return new Date()
  if (dateStr.length === 10) return new Date(dateStr + 'T00:00:00') // Native Date parses YYYY-MM-DD as UTC, force local by appending time
  return new Date(dateStr)
}

const minCheckOutDateRef = computed(() => {
  const checkIn = parseCheckOutDate(form.value.checkInDateString)
  if (isNaN(checkIn.getTime())) return ''

  const unitMs = currentViewMode.value === 'day' ? 30 * 60000 : 24 * 60 * 60 * 1000
  const minLocal = new Date(checkIn.getTime() + unitMs)
  
  const tzOffset = minLocal.getTimezoneOffset() * 60000
  const localISOTime = new Date(minLocal.getTime() - tzOffset).toISOString().slice(0, 16)
  return currentViewMode.value === 'day' ? localISOTime : (localISOTime.split('T')[0] || '')
})

const handleCheckInChange = () => {
  const checkIn = parseCheckOutDate(form.value.checkInDateString)
  const checkOut = parseCheckOutDate(form.value.checkOutDateString)
  if (checkOut.getTime() <= checkIn.getTime()) {
    form.value.checkOutDateString = minCheckOutDateRef.value
  }
}

const checkInDate = computed(() => {
  if (props.slotData?.isBooked && props.slotData?.booking) {
    return new Date(props.slotData.booking.startTime)
  }
  return parseCheckOutDate(form.value.checkInDateString)
})

const checkOutDate = computed(() => {
  if (props.slotData?.isBooked && props.slotData?.booking) {
    return new Date(props.slotData.booking.endTime)
  }
  return parseCheckOutDate(form.value.checkOutDateString)
})

const computedDuration = computed(() => {
  if (!form.value.checkOutDateString || !form.value.checkInDateString) return 1
  const checkIn = parseCheckOutDate(form.value.checkInDateString)
  const checkOut = parseCheckOutDate(form.value.checkOutDateString)
  
  const unitMs = currentViewMode.value === 'day' ? 30 * 60000 : 24 * 60 * 60 * 1000
  const diff = checkOut.getTime() - checkIn.getTime()
  return Math.max(1, Math.ceil(diff / unitMs))
})

const formatDateTime = (date: Date) => {
  if (!date) return ''
  if (currentViewMode.value === 'day') {
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase() + ' ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()
  }
}

// Pricing Logic based on BIR specifications
const baseRate = computed(() => activeRoomDef.value?.baseRate || 3500)
const durationBase = computed(() => baseRate.value * computedDuration.value)

const isDiscounted = computed(() => ['Senior', 'PWD'].includes(form.value.discountType))
const discountAmount = computed(() => isDiscounted.value ? durationBase.value * 0.20 : 0)

const netAfterDiscount = computed(() => durationBase.value - discountAmount.value)

// Apply 12% VAT (Unless exempt due to Senior/PWD toggle)
const vatAmount = computed(() => isDiscounted.value ? 0 : durationBase.value * 0.12)

// Apply 10% Service Charge to Base Rate
const serviceCharge = computed(() => durationBase.value * 0.10)

// Final calculation sum of (Base - Discount) + VAT + Service Charge
const totalAmount = computed(() => netAfterDiscount.value + vatAmount.value + serviceCharge.value)

const { showToast } = useToast()

const submit = () => {
  try {
    bookingSchema.parse(form.value)
    formErrors.value = {}
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const flattened = err.flatten()
      const errors: Record<string, string> = {}
      for (const [key, msgs] of Object.entries(flattened.fieldErrors)) {
        const messages = msgs as string[] | undefined
        if (messages && messages.length > 0) errors[key] = messages[0]
      }
      formErrors.value = errors
      showToast('Validation failed. Please check the highlighted fields.')
      return
    }
  }
  
  emit('submit', {
    ...form.value,
    startTime: checkInDate.value,
    endTime: checkOutDate.value,
    duration: computedDuration.value,
    pricing: {
      baseRate: baseRate.value,
      duration: computedDuration.value,
      discount: discountAmount.value,
      vat: vatAmount.value,
      serviceCharge: serviceCharge.value,
      total: totalAmount.value
    }
  })
}
</script>
