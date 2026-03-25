<template>
  <div class="h-full w-full flex flex-col p-2 sm:p-4 space-y-6 animate-fade-in">
    <div class="bg-[var(--panel)] border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)] p-6 lg:p-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Guests</p>
        <h2 class="text-4xl font-[var(--font-display)] text-[var(--text)]">Know your returning guests a little better.</h2>
        <p class="mt-3 text-sm text-[var(--muted)] max-w-2xl">Search profiles, review stay history, and keep notes that help the next interaction feel more personal.</p>
      </div>
      <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3">
        <div class="text-xs text-[var(--muted)]">Profiles loaded</div>
        <div class="text-2xl font-semibold text-[var(--text)]">{{ guests.length }}</div>
      </div>
    </div>

    <div class="flex flex-col lg:flex-row gap-4 bg-[var(--panel)] p-4 border border-[var(--line)] rounded-[28px] shadow-[var(--shadow)]">
      <input
        v-model="searchQuery"
        @input="debouncedFetch"
        placeholder="Search by guest name or profile details"
        class="flex-1 bg-white/70 border border-[var(--line)] p-3 text-sm rounded-2xl text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-all"
      />
      <div class="flex flex-wrap gap-2">
        <button
          v-for="t in tiers"
          :key="t"
          @click="activeTier = t; fetchGuests()"
          class="text-xs px-4 py-2 border transition-all rounded-full"
          :class="activeTier === t ? 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]' : 'border-[var(--line)] text-[var(--muted)] hover:bg-white/70'"
        >{{ t }}</button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto space-y-3">
      <div
        v-for="guest in guests"
        :key="guest.id"
        @click="selectGuest(guest)"
        class="bg-[var(--panel)] border border-[var(--line)] hover:border-[var(--accent)] p-6 cursor-pointer group transition-all flex items-center justify-between rounded-[28px] shadow-[var(--shadow)]"
      >
        <div class="flex items-center space-x-5">
          <div class="w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold" :class="tierColor(guest.loyaltyTier)">
            {{ guest.name.charAt(0).toUpperCase() }}
          </div>
          <div class="flex flex-col">
            <span class="text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent-deep)] transition-colors">{{ guest.name }}</span>
            <span class="text-xs text-[var(--muted)] mt-1">{{ guest.nationality || 'No nationality recorded' }} · {{ guest.idType || 'No ID type' }}</span>
          </div>
        </div>
        <div class="flex items-center gap-6">
          <div class="text-right">
            <div class="text-xs text-[var(--muted)]">Stays</div>
            <div class="text-lg font-semibold text-[var(--text)]">{{ guest.visits }}</div>
          </div>
          <span class="text-xs font-semibold px-3 py-2 rounded-full border" :class="tierColor(guest.loyaltyTier)">
            {{ guest.loyaltyTier }}
          </span>
          <span v-if="guest.isVIP" class="text-sm font-medium text-amber-600">VIP</span>
        </div>
      </div>

      <div v-if="guests.length === 0" class="flex flex-col items-center justify-center h-64 opacity-60 text-center">
        <span class="text-4xl mb-4">No guests found</span>
        <span class="text-sm text-[var(--muted)]">Try a different name or filter.</span>
      </div>
    </div>

    <div v-if="selectedGuest" class="fixed inset-0 bg-[rgba(45,29,18,0.35)] z-[100] flex items-center justify-center animate-fade-in p-4" @click.self="selectedGuest = null">
      <div class="bg-[var(--panel-strong)] border border-[var(--line)] w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-[32px] shadow-[var(--shadow)]">
        <div class="p-8 border-b border-[var(--line)] bg-white/50 flex justify-between items-start">
          <div class="flex flex-col">
            <span class="text-sm text-[var(--accent-deep)] mb-2">Guest profile</span>
            <span class="text-3xl font-[var(--font-display)] text-[var(--text)]">{{ selectedGuest.name }}</span>
            <span class="text-sm text-[var(--muted)] mt-2">{{ selectedGuest.nationality || 'No nationality' }} · {{ selectedGuest.idType || 'No ID type' }}: {{ selectedGuest.idNumber || 'Not recorded' }}</span>
          </div>
          <button @click="selectedGuest = null" class="text-[var(--muted)] hover:text-[var(--text)] text-2xl">×</button>
        </div>

        <div class="p-6 border-b border-[var(--line)] space-y-5">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <span class="text-sm text-[var(--muted)]">Loyalty tier</span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="t in ['BRONZE','SILVER','GOLD','PLATINUM']"
                :key="t"
                @click="updateTier(t)"
                class="text-xs px-4 py-2 border rounded-full transition-all"
                :class="selectedGuest.loyaltyTier === t ? tierColor(t) : 'border-[var(--line)] text-[var(--muted)] hover:bg-white/70'"
              >{{ t }}</button>
            </div>
          </div>

          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <span class="text-sm text-[var(--muted)]">VIP status</span>
            <button
              @click="toggleVIP"
              class="text-sm px-4 py-2 border rounded-full transition-all"
              :class="selectedGuest.isVIP ? 'border-amber-300 text-amber-700 bg-amber-50' : 'border-[var(--line)] text-[var(--muted)] hover:bg-white/70'"
            >{{ selectedGuest.isVIP ? 'VIP guest' : 'Mark as VIP' }}</button>
          </div>

          <div>
            <span class="text-sm text-[var(--muted)] block mb-2">Team notes</span>
            <textarea
              v-model="editNotes"
              rows="3"
              class="w-full bg-white/70 border border-[var(--line)] p-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] resize-none rounded-2xl"
              placeholder="Add helpful context for the next interaction"
            ></textarea>
            <button @click="saveNotes" class="mt-3 text-sm px-4 py-2 border border-[var(--accent)] text-[var(--accent-deep)] rounded-full hover:bg-[var(--accent-soft)] transition-all">Save notes</button>
          </div>
        </div>

        <div class="p-6">
          <span class="text-sm text-[var(--accent-deep)] font-semibold block mb-4">Stay history</span>
          <div class="space-y-3">
            <div v-for="b in selectedGuest.bookings" :key="b.id" class="flex items-center justify-between bg-white/65 p-4 border border-[var(--line)] rounded-2xl">
              <div class="flex flex-col">
                <span class="text-base font-medium text-[var(--text)]">{{ b.roomNumber }}</span>
                <span class="text-sm text-[var(--muted)]">{{ new Date(b.startTime).toLocaleDateString() }} → {{ new Date(b.endTime).toLocaleDateString() }}</span>
              </div>
              <span class="text-xs px-3 py-2 rounded-full border" :class="b.status === 'CONFIRMED' ? 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]' : 'border-[var(--line)] text-[var(--muted)]'">{{ b.status }}</span>
            </div>
            <div v-if="!selectedGuest.bookings?.length" class="text-sm text-[var(--muted)] text-center py-8">No stay history recorded yet.</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const guests = ref<any[]>([])
const searchQuery = ref('')
const activeTier = ref('ALL')
const selectedGuest = ref<any>(null)
const editNotes = ref('')
const tiers = ['ALL', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM']

let debounceTimer: any = null
const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => fetchGuests(), 300)
}

const fetchGuests = async () => {
  const params = new URLSearchParams()
  if (searchQuery.value) params.set('search', searchQuery.value)
  if (activeTier.value !== 'ALL') params.set('tier', activeTier.value)
  guests.value = await $fetch<any[]>(`/api/guests?${params.toString()}`)
}

const selectGuest = async (guest: any) => {
  const detail = await $fetch<any>(`/api/guests/${guest.id}`)
  selectedGuest.value = detail
  editNotes.value = detail.notes || ''
}

const updateTier = async (tier: string) => {
  if (!selectedGuest.value) return
  await $fetch(`/api/guests/${selectedGuest.value.id}`, {
    method: 'PATCH',
    body: { loyaltyTier: tier }
  })
  selectedGuest.value.loyaltyTier = tier
  fetchGuests()
}

const toggleVIP = async () => {
  if (!selectedGuest.value) return
  const newVIP = !selectedGuest.value.isVIP
  await $fetch(`/api/guests/${selectedGuest.value.id}`, {
    method: 'PATCH',
    body: { isVIP: newVIP }
  })
  selectedGuest.value.isVIP = newVIP
  fetchGuests()
}

const saveNotes = async () => {
  if (!selectedGuest.value) return
  await $fetch(`/api/guests/${selectedGuest.value.id}`, {
    method: 'PATCH',
    body: { notes: editNotes.value }
  })
  selectedGuest.value.notes = editNotes.value
}

const tierColor = (tier: string) => {
  switch (tier) {
    case 'PLATINUM': return 'border-violet-300 text-violet-700 bg-violet-50'
    case 'GOLD': return 'border-amber-300 text-amber-700 bg-amber-50'
    case 'SILVER': return 'border-slate-300 text-slate-700 bg-slate-50'
    default: return 'border-orange-200 text-orange-700 bg-orange-50'
  }
}

onMounted(() => fetchGuests())
</script>
