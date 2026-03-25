<template>
  <div 
    class="bg-[#111C28] border rounded-[0.125rem] p-5 relative overflow-hidden transition-all duration-300 group hover:shadow-[0_8px_32px_rgba(4,15,26,0.6)]"
    :class="[
      isOccupied ? 'opacity-50 grayscale-[0.5]' : '',
      room.status === 'Maintenance' || room.status === 'Out of Order' ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-[#202b37] hover:border-accent/40'
    ]"
  >
    <!-- Card Background Grid -->
    <div class="absolute inset-0 pointer-events-none opacity-[0.02] bg-[radial-gradient(#67E2D1_1px,transparent_1px)] [background-size:20px_20px]"></div>

    <!-- Active Incident Alert Pulse -->
    <div v-if="activeIncidents.length > 0" class="absolute top-0 right-0 p-2 z-20">
      <div class="bg-red-500/20 text-red-500 border border-red-500/40 px-1.5 py-0.5 rounded-[0.125rem] text-[7px] font-mono flex items-center space-x-1 animate-pulse">
        <span class="w-1 h-1 bg-red-500 rounded-full"></span>
        <span>FAULT_DETECTED: {{ activeIncidents.length }}</span>
      </div>
    </div>

    <!-- Status Header -->
    <div class="flex justify-between items-start mb-6 relative z-10">
      <div class="flex flex-col">
        <h3 class="text-white font-mono font-bold tracking-[0.15em] text-lg">{{ room.name }}</h3>
        <span class="text-[9px] text-[#bcc9c6] font-mono uppercase tracking-widest mt-1">{{ room.type }} ALLOCATION</span>
      </div>
      <div class="flex flex-col items-end">
        <div 
          class="px-2 py-0.5 rounded-[0.125rem] text-[8px] font-mono font-black tracking-widest uppercase border"
          :class="statusClasses"
        >
          {{ room.status }}
        </div>
        <div v-if="isOccupied" class="mt-2 text-[7px] text-accent font-mono animate-pulse uppercase tracking-tighter bg-accent/10 px-1.5 py-0.5 border border-accent/20">
          LIVE_OCCUPANCY
        </div>
      </div>
    </div>

    <!-- Telemetry Data -->
    <div class="grid grid-cols-2 gap-4 mb-6 relative z-10">
      <div class="bg-[#091420]/50 p-2 border border-[#16202d] rounded-[0.125rem]">
         <span class="block text-[7px] text-[#3d4947] font-mono tracking-widest uppercase mb-1">Base Rate</span>
         <span class="text-xs text-[#bcc9c6] font-mono">₱{{ room.baseRate.toLocaleString() }}</span>
      </div>
      <div class="bg-[#091420]/50 p-2 border border-[#16202d] rounded-[0.125rem]">
         <span class="block text-[7px] text-[#3d4947] font-mono tracking-widest uppercase mb-1">Active Alerts</span>
         <span class="text-xs font-mono" :class="activeIncidents.length > 0 ? 'text-red-400' : 'text-[#3d4947]'">
           {{ activeIncidents.length > 0 ? `[!] ${activeIncidents.length} FAULTS` : 'NOMINAL' }}
         </span>
      </div>
    </div>

    <!-- Logistics Controls -->
    <div class="flex flex-col space-y-2 relative z-10">
      <div class="flex space-x-2">
        <button 
          v-for="status in ['Clean', 'Dirty', 'Cleaning']" 
          :key="status"
          @click="$emit('updateStatus', status)"
          class="flex-1 py-1.5 text-[8px] font-mono tracking-widest uppercase border transition-all duration-200"
          :class="[
            room.status === status 
              ? 'bg-accent/10 border-accent text-accent shadow-[0_0_10px_rgba(103,226,209,0.2)]' 
              : 'bg-[#16202d] border-[#3d4947]/30 text-[#bcc9c6] hover:bg-[#202b37] hover:border-[#bcc9c6]/30'
          ]"
        >
          {{ status }}
        </button>
      </div>
      
      <div class="flex space-x-2">
        <button 
          @click="$emit('updateStatus', 'Maintenance')"
          class="flex-1 py-1.5 text-[8px] font-mono tracking-widest uppercase border transition-all"
          :class="room.status === 'Maintenance' ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-[#16202d] border-[#3d4947]/30 text-[#bcc9c6] hover:border-red-500/30'"
        >
          Lock_Down
        </button>
        <button 
          @click="$emit('reportIncident')"
          class="flex-1 py-1.5 text-[8px] font-mono tracking-widest uppercase border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/10"
        >
          Log_Fault
        </button>
      </div>
    </div>

    <!-- Diagnostic Line -->
    <div 
      class="absolute bottom-0 left-0 h-[1px] bg-accent transition-all duration-500"
      :class="{
        'animate-pulse bg-red-400 shadow-[0_0_10px_#f87171]': room.status === 'Dirty' || activeIncidents.length > 0,
        'bg-red-500 h-[2px]': room.status === 'Maintenance'
      }"
      :style="{ width: room.status === 'Clean' ? '100%' : (room.status === 'Cleaning' ? '50%' : '20%') }"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { InventoryRoom, Incident } from '~/composables/useBooking'

const props = defineProps<{
  room: InventoryRoom
  isOccupied: boolean
  activeIncidents: Incident[]
}>()

defineEmits(['updateStatus', 'reportIncident'])

const statusClasses = computed(() => {
  switch (props.room.status) {
    case 'Clean': return 'border-accent/40 text-accent bg-accent/5'
    case 'Dirty': return 'border-red-500/40 text-red-400 bg-red-500/5'
    case 'Cleaning': return 'border-amber-500/40 text-amber-400 bg-amber-500/5'
    case 'Maintenance': return 'border-red-600 text-red-500 bg-red-900/10'
    default: return 'border-slate-500/40 text-slate-400'
  }
})
</script>
