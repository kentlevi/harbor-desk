<script setup lang="ts">
import { navigateTo } from 'nuxt/app'

// Redirect root to dashboard
navigateTo('/dashboard')
</script>

<template>
  <div class="flex items-center justify-center h-full text-accent font-mono text-xs animate-pulse">
    REDIRECTING TO AEGIS COMMAND...
  </div>
</template>
