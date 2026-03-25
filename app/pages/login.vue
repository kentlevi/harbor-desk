<template>
  <div class="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden">
    <div class="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(201,111,74,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(240,208,180,0.5),transparent_24%)]"></div>

    <div class="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 w-full max-w-5xl relative z-10 items-stretch">
      <section class="hidden lg:flex flex-col justify-between rounded-[36px] bg-[rgba(255,250,244,0.72)] border border-[var(--line)] shadow-[var(--shadow)] p-10 backdrop-blur-xl">
        <div>
          <p class="text-sm uppercase tracking-[0.32em] text-[var(--muted)] mb-4">Welcome back</p>
          <h1 class="text-5xl font-[var(--font-display)] text-[var(--text)] leading-tight">Run the day with a warmer, clearer view.</h1>
          <p class="mt-5 text-lg text-[var(--muted)] max-w-xl">Keep guests moving smoothly from arrival to checkout, spot service gaps early, and help your team stay coordinated.</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white/55 border border-[var(--line)] rounded-[24px] p-5">
            <div class="text-sm text-[var(--muted)]">Guest focus</div>
            <div class="mt-2 text-2xl font-[var(--font-display)] text-[var(--text)]">Fewer missed handoffs</div>
          </div>
          <div class="bg-white/55 border border-[var(--line)] rounded-[24px] p-5">
            <div class="text-sm text-[var(--muted)]">Team rhythm</div>
            <div class="mt-2 text-2xl font-[var(--font-display)] text-[var(--text)]">Rooms ready on time</div>
          </div>
        </div>
      </section>

      <div class="bg-[var(--panel)] p-8 sm:p-10 rounded-[36px] shadow-[var(--shadow)] border border-[var(--line)] w-full relative z-10 animate-fade-in-up backdrop-blur-xl">
        <div class="mb-8">
          <p class="text-sm uppercase tracking-[0.26em] text-[var(--muted)] mb-3">Sign in</p>
          <h2 class="text-3xl font-[var(--font-display)] text-[var(--text)]">Welcome to Harbor Desk</h2>
          <p class="mt-3 text-sm text-[var(--muted)]">Use your staff account to view room readiness, guests, and daily operations.</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="block text-sm text-[var(--muted)] mb-2">Username</label>
            <input
              v-model="username"
              type="text"
              class="w-full bg-white/70 border border-[var(--line)] focus:border-[var(--accent)] rounded-2xl px-4 py-3 text-[var(--text)] text-base outline-none transition-colors placeholder:text-[var(--muted)]"
              placeholder="Enter your username"
              @input="error = ''"
            />
          </div>

          <div>
            <label class="block text-sm text-[var(--muted)] mb-2">Password</label>
            <input
              v-model="password"
              type="password"
              class="w-full bg-white/70 border border-[var(--line)] focus:border-[var(--accent)] rounded-2xl px-4 py-3 text-[var(--text)] text-base outline-none transition-colors placeholder:text-[var(--muted)]"
              placeholder="*********"
              @input="error = ''"
            />
          </div>

          <div v-if="error" class="text-red-700 text-sm bg-red-50 p-3 rounded-2xl border border-red-200">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white py-3.5 rounded-2xl text-sm transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-wait mt-6"
          >
            {{ loading ? 'Signing in...' : 'Continue to dashboard' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <span class="text-xs text-[var(--muted)]">Version 1.0.4</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({
  layout: false
})

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const router = useRouter()

const handleLogin = async () => {
  if (!username.value || !password.value) {
    error.value = 'Please enter both your username and password.'
    return
  }

  loading.value = true
  try {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value
      }
    })

    if (res.success) {
      router.push('/dashboard')
    }
  } catch (err: any) {
    error.value = err.data?.statusMessage || 'We could not sign you in.'
  } finally {
    loading.value = false
  }
}
</script>
