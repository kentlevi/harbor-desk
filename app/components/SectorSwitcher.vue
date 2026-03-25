<script setup lang="ts">
import { useProperty } from '~/composables/useProperty'

const { activeProperty, properties, setProperty, fetchProperties } = useProperty()

onMounted(() => {
  fetchProperties()
})

const isOpen = ref(false)
const toggle = () => isOpen.value = !isOpen.value

const select = (id: string) => {
  setProperty(id)
  isOpen.value = false
}
</script>

<template>
  <div class="relative">
    <button 
      @click="toggle"
      class="flex items-center space-x-3 text-sm text-[var(--muted)] hover:text-[var(--accent-deep)] transition-colors group px-4 py-3 bg-[var(--panel)] backdrop-blur-sm border border-[var(--line)] rounded-full shadow-[var(--shadow)]"
    >
      <span class="opacity-70">Property</span>
      <span class="text-[var(--text)] font-semibold group-hover:text-[var(--accent-deep)]">{{ activeProperty?.name || 'Loading properties...' }}</span>
      <span :class="{'rotate-180': isOpen}" class="transition-transform w-2 h-2 border-r border-b border-[var(--muted)] rotate-45 transform -translate-y-0.5 ml-2"></span>
    </button>

    <div v-if="isOpen" class="absolute top-full left-0 mt-3 w-72 bg-[var(--panel-strong)] border border-[var(--line)] shadow-[var(--shadow)] z-[100] animate-fade-in py-2 rounded-3xl overflow-hidden">
      <button 
        v-for="p in properties" :key="p.id"
        @click="select(p.id)"
        class="w-full text-left px-6 py-4 hover:bg-[var(--accent-soft)] group flex justify-between items-center transition-all"
        :class="activeProperty?.id === p.id ? 'bg-[var(--accent-soft)]' : ''"
      >
        <div class="flex flex-col">
          <span class="text-sm font-semibold text-[var(--text)]">{{ p.name }}</span>
          <span class="text-xs text-[var(--muted)] mt-1">{{ p.city }}</span>
        </div>
        <span v-if="activeProperty?.id === p.id" class="text-xs text-[var(--accent-deep)] font-semibold">Current</span>
      </button>
    </div>
  </div>
</template>
