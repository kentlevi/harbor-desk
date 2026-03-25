<script setup lang="ts">
import { useProperty } from '~/composables/useProperty'

const { activeProperty } = useProperty()
const isOpen = ref(false)
const message = ref('')
const logs = ref<any[]>([])
const isProcessing = ref(false)

const send = async () => {
  if (!message.value.trim() || !activeProperty.value) return
  
  const userMsg = message.value
  message.value = ''
  isProcessing.value = true
  
  logs.value.push({ role: 'guest', text: userMsg, timestamp: new Date() })

  try {
    const res = await $fetch('/api/ai/concierge', {
      method: 'POST',
      body: {
        propertyId: activeProperty.value.id,
        propertyCode: activeProperty.value.code,
        message: userMsg,
        roomName: 'Suite 101' // Mocking room context
      }
    })

    logs.value.push({ 
      role: 'ai', 
      text: res.response, 
      action: res.actionTaken, 
      timestamp: new Date() 
    })
  } catch (e) {
    logs.value.push({ role: 'system', text: 'UPLINK_FAILURE', timestamp: new Date() })
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <div class="fixed bottom-8 right-8 z-[200]">
    <button 
      @click="isOpen = !isOpen"
      class="w-14 h-14 bg-accent rounded-full shadow-2xl flex items-center justify-center group hover:scale-110 transition-transform relative overflow-hidden"
    >
      <div class="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
      <span class="text-black font-bold font-mono text-xs z-10">AI</span>
      <div v-if="logs.length > 0 && !isOpen" class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[#091420] animate-pulse"></div>
    </button>

    <div v-if="isOpen" class="absolute bottom-20 right-0 w-96 max-h-[600px] bg-[#111C28] border border-[#202b37] shadow-2xl flex flex-col animate-fade-in rounded-[0.125rem] overflow-hidden">
      <div class="p-6 border-b border-[#16202d] bg-[#16202d]/50 flex justify-between items-center">
        <div class="flex flex-col">
          <span class="text-[10px] font-mono text-accent tracking-[0.2em] font-bold">TACTICAL_CONCIERGE</span>
          <span class="text-[8px] font-mono text-[#3d4947] tracking-widest uppercase mt-1">AI_CORE_ACTIVE: {{ activeProperty?.code }}</span>
        </div>
        <button @click="isOpen = false" class="text-[#3d4947] hover:text-white">
          <div class="w-4 h-0.5 bg-current rotate-45 translate-y-0.5"></div>
          <div class="w-4 h-0.5 bg-current -rotate-45 -translate-y-0.5"></div>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6 space-y-4 font-mono min-h-[300px] max-h-[400px]">
        <div v-if="logs.length === 0" class="h-full flex flex-col items-center justify-center opacity-20 text-center">
          <span class="text-[40px] mb-4">🤖</span>
          <span class="text-[10px] tracking-[0.4em] uppercase">Ready for Guest Input</span>
        </div>
        
        <div v-for="(log, i) in logs" :key="i" class="flex flex-col" :class="log.role === 'guest' ? 'items-end' : 'items-start'">
          <span class="text-[7px] text-[#3d4947] uppercase tracking-widest mb-1">{{ log.role }}</span>
          <div 
            class="p-4 text-[10px] max-w-[85%] border transition-all"
            :class="[
              log.role === 'guest' ? 'bg-[#16202d] border-[#202b37] text-white' : 'bg-[#091420] border-accent/20 text-accent/80',
              log.action === 'INCIDENT_CREATED' ? 'border-red-500/50 bg-red-900/10' : ''
            ]"
          >
            {{ log.text }}
            <div v-if="log.action === 'INCIDENT_CREATED'" class="mt-2 text-[8px] font-bold text-red-400 animate-pulse border-t border-red-900/40 pt-2 uppercase">
              [!] AUTO_INCIDENT_LOGGED
            </div>
          </div>
        </div>
        <div v-if="isProcessing" class="flex items-center space-x-2 text-[10px] text-accent animate-pulse">
          <span class="w-1 h-1 bg-accent rounded-full"></span>
          <span class="w-1 h-1 bg-accent rounded-full animation-delay-100"></span>
          <span class="w-1 h-1 bg-accent rounded-full animation-delay-200"></span>
          <span class="tracking-widest ml-2 uppercase">THINKING...</span>
        </div>
      </div>

      <div class="p-6 bg-[#091420] border-t border-[#16202d]">
        <div class="relative">
          <input 
            v-model="message"
            @keyup.enter="send"
            placeholder="TYPE_COMMAND_OR_QUERY..."
            class="w-full bg-[#111C28] border border-[#202b37] p-4 pr-12 text-[11px] font-mono text-white placeholder-[#3d4947] focus:outline-none focus:border-accent transition-all"
          />
          <button @click="send" class="absolute right-4 top-1/2 -translate-y-1/2 text-accent hover:scale-110 transition-transform">
            <span class="text-xs">UPLINK</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
