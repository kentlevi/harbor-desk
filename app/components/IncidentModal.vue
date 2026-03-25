<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-[#040f1a]/90 backdrop-blur-md" @click="close"></div>

    <!-- Modal Content -->
    <div class="bg-[#111C28] border border-accent/20 w-full max-w-lg relative z-10 shadow-[0_0_50px_rgba(4,15,26,0.8)] rounded-[0.125rem]">
      
      <!-- Header -->
      <div class="flex items-center justify-between p-6 border-b border-[#16202d]">
        <div class="flex items-center space-x-3">
          <div class="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#f87171]"></div>
          <h2 class="text-white font-mono text-xs uppercase tracking-[0.3em]">Register_Asset_Failure: {{ roomName }}</h2>
        </div>
        <button @click="close" class="text-[#3d4947] hover:text-white transition-colors">
          <span class="sr-only">Close</span>
          &times;
        </button>
      </div>

      <div class="p-8 space-y-6">
        <!-- Severity Selection -->
        <div class="space-y-4">
          <label class="block text-[8px] uppercase tracking-widest text-[#bcc9c6] font-mono">Select_Severity_Level</label>
          <div class="grid grid-cols-4 gap-2">
            <button 
              v-for="s in ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']" 
              :key="s"
              @click="severity = s"
              class="py-2 text-[8px] font-mono border transition-all"
              :class="severity === s ? 'bg-red-500/10 border-red-500 text-red-500' : 'bg-[#16202d] border-[#3d4947]/30 text-[#3d4947] hover:border-[#bcc9c6]/30'"
            >
              {{ s }}
            </button>
          </div>
        </div>

        <!-- Description -->
        <div class="space-y-4">
          <label class="block text-[8px] uppercase tracking-widest text-[#bcc9c6] font-mono">Describe_Incident_Telemetry</label>
          <textarea 
            v-model="description"
            class="w-full h-32 bg-[#040f1a]/50 border-b-2 border-[#16202d] focus:border-red-500 rounded-[0.125rem] px-4 py-3 text-[#bcc9c6] font-mono text-xs outline-none transition-colors placeholder-[#16202d]"
            placeholder="[Enter technical details of the failure...]"
          ></textarea>
        </div>

        <button 
          @click="submit"
          :disabled="!description || loading"
          class="w-full bg-[#16202d] hover:bg-red-500 hover:text-[#040f1a] text-red-500 border border-red-500/30 py-4 rounded-[0.125rem] font-mono text-[9px] tracking-widest transition-all duration-300 font-bold uppercase disabled:opacity-30 disabled:cursor-not-allowed group"
        >
          {{ loading ? 'ENCRYPTING_REPORT...' : 'TRANSMIT_FAILURE_TELEMETRY' }}
        </button>
      </div>

      <div class="p-4 border-t border-[#16202d] text-center">
        <span class="text-[7px] font-mono text-[#3d4947] tracking-[0.2em] uppercase">Security Level: Grade-A Logged Access</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  roomName: string
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'submitted'])

const severity = ref('MEDIUM')
const description = ref('')
const loading = ref(false)

const close = () => {
  description.value = ''
  severity.value = 'MEDIUM'
  emit('close')
}

const submit = async () => {
  loading.value = true
  try {
    const res = await $fetch('/api/incidents', {
      method: 'POST',
      body: {
        roomName: props.roomName,
        description: description.value,
        severity: severity.value
      }
    })
    emit('submitted', res)
    close()
  } catch (err) {
    console.error('Failed to report incident', err)
  } finally {
    loading.value = false
  }
}
</script>
