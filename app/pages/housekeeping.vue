<template>
  <div class="h-full w-full flex flex-col p-2 sm:p-4 space-y-6 animate-fade-in">
    <div class="bg-[var(--panel)] border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)] p-6 lg:p-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Housekeeping</p>
        <h2 class="text-4xl font-[var(--font-display)] text-[var(--text)]">Keep room turnover calm, clear, and on time.</h2>
        <p class="mt-3 text-sm text-[var(--muted)] max-w-2xl">Prioritize tasks, assign work quickly, and make it easy for the next guest to arrive to a ready room.</p>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3">
          <div class="text-xs text-[var(--muted)]">Open tasks</div>
          <div class="text-2xl font-semibold text-amber-600">{{ pendingCount }}</div>
        </div>
        <div class="bg-white/60 border border-[var(--line)] rounded-2xl px-4 py-3">
          <div class="text-xs text-[var(--muted)]">Done today</div>
          <div class="text-2xl font-semibold text-[var(--accent-deep)]">{{ completedCount }}</div>
        </div>
      </div>
    </div>

    <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[var(--panel)] p-4 border border-[var(--line)] rounded-[28px] shadow-[var(--shadow)]">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="s in statusFilters"
          :key="s"
          @click="activeStatus = s; fetchTasks()"
          class="text-xs px-4 py-2 border transition-all rounded-full"
          :class="activeStatus === s ? 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]' : 'border-[var(--line)] text-[var(--muted)] hover:bg-white/70'"
        >{{ s }}</button>
      </div>
      <button @click="showCreate = true" class="text-sm px-5 py-3 border border-[var(--accent)] text-[var(--accent-deep)] rounded-full hover:bg-[var(--accent-soft)] transition-all">New task</button>
    </div>

    <div class="flex-1 overflow-y-auto space-y-3">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="bg-[var(--panel)] border border-[var(--line)] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 group hover:border-[var(--accent)] transition-all rounded-[28px] shadow-[var(--shadow)]"
      >
        <div class="flex items-center space-x-5">
          <div class="w-2 h-12 rounded-full" :class="priorityBar(task.priority)"></div>
          <div class="flex flex-col">
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-lg font-semibold text-[var(--text)]">{{ task.roomName }}</span>
              <span class="text-xs px-3 py-1.5 rounded-full border" :class="typeColor(task.taskType)">{{ task.taskType }}</span>
            </div>
            <span class="text-sm text-[var(--muted)] mt-1">
              {{ task.assignedTo || 'Unassigned' }} · {{ new Date(task.createdAt).toLocaleTimeString() }}
            </span>
            <span v-if="task.notes" class="text-sm text-[var(--muted)] mt-1 italic">{{ task.notes }}</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 lg:justify-end">
          <span class="text-xs font-semibold px-3 py-2 rounded-full border" :class="priorityBadge(task.priority)">{{ task.priority }}</span>

          <button v-if="task.status === 'PENDING'" @click="updateStatus(task.id, 'IN_PROGRESS')" class="text-xs px-3 py-2 rounded-full border border-sky-300 text-sky-700 bg-sky-50 hover:bg-sky-100 transition-all">Start</button>
          <button v-if="task.status === 'IN_PROGRESS'" @click="updateStatus(task.id, 'COMPLETED')" class="text-xs px-3 py-2 rounded-full border border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)] hover:bg-[rgba(201,111,74,0.18)] transition-all">Complete</button>
          <button v-if="task.status !== 'COMPLETED' && task.status !== 'SKIPPED'" @click="updateStatus(task.id, 'SKIPPED')" class="text-xs px-3 py-2 rounded-full border border-[var(--line)] text-[var(--muted)] hover:bg-white/70 transition-all">Skip</button>

          <span class="text-xs px-3 py-2 rounded-full border" :class="statusBadge(task.status)">{{ task.status }}</span>
        </div>
      </div>

      <div v-if="tasks.length === 0" class="flex flex-col items-center justify-center h-64 opacity-60 text-center">
        <span class="text-4xl mb-4">All caught up</span>
        <span class="text-sm text-[var(--muted)]">No housekeeping tasks match this filter right now.</span>
      </div>
    </div>

    <div v-if="showCreate" class="fixed inset-0 bg-[rgba(45,29,18,0.35)] z-[100] flex items-center justify-center animate-fade-in p-4" @click.self="showCreate = false">
      <div class="bg-[var(--panel-strong)] border border-[var(--line)] w-full max-w-xl p-8 space-y-6 rounded-[32px] shadow-[var(--shadow)]">
        <div class="flex justify-between items-center">
          <div>
            <div class="text-sm text-[var(--accent-deep)]">New task</div>
            <div class="text-2xl font-[var(--font-display)] text-[var(--text)]">Create a housekeeping task</div>
          </div>
          <button @click="showCreate = false" class="text-[var(--muted)] hover:text-[var(--text)] text-2xl">×</button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="text-sm text-[var(--muted)] block mb-2">Room</label>
            <select v-model="newTask.roomName" class="w-full bg-white/70 border border-[var(--line)] p-3 text-sm rounded-2xl text-[var(--text)] focus:outline-none focus:border-[var(--accent)]">
              <option v-for="r in rooms" :key="r.name" :value="r.name">{{ r.name }}</option>
            </select>
          </div>
          <div>
            <label class="text-sm text-[var(--muted)] block mb-2">Task type</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="t in taskTypes"
                :key="t"
                @click="newTask.taskType = t"
                class="text-xs px-3 py-2 border rounded-full transition-all"
                :class="newTask.taskType === t ? 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]' : 'border-[var(--line)] text-[var(--muted)]'"
              >{{ t }}</button>
            </div>
          </div>
          <div>
            <label class="text-sm text-[var(--muted)] block mb-2">Priority</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="p in priorities"
                :key="p"
                @click="newTask.priority = p"
                class="text-xs px-3 py-2 border rounded-full transition-all"
                :class="newTask.priority === p ? priorityBadge(p) : 'border-[var(--line)] text-[var(--muted)]'"
              >{{ p }}</button>
            </div>
          </div>
          <div>
            <label class="text-sm text-[var(--muted)] block mb-2">Assigned to</label>
            <input v-model="newTask.assignedTo" placeholder="Team member name" class="w-full bg-white/70 border border-[var(--line)] p-3 text-sm rounded-2xl text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]" />
          </div>
          <div>
            <label class="text-sm text-[var(--muted)] block mb-2">Notes</label>
            <textarea v-model="newTask.notes" rows="2" placeholder="Optional context" class="w-full bg-white/70 border border-[var(--line)] p-3 text-sm rounded-2xl text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] resize-none"></textarea>
          </div>
        </div>

        <button @click="createTask" class="w-full py-3.5 border border-[var(--accent)] text-[var(--accent-deep)] rounded-2xl hover:bg-[var(--accent-soft)] transition-all text-sm font-medium">Create task</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inventory } from '~/composables/useBooking'

const tasks = ref<any[]>([])
const rooms = computed(() => inventory.value)
const showCreate = ref(false)
const activeStatus = ref('ALL')
const statusFilters = ['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED']
const taskTypes = ['TURNOVER', 'DEEP_CLEAN', 'INSPECTION', 'RESTOCK']
const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT']

const newTask = ref({ roomName: '', taskType: 'TURNOVER', priority: 'NORMAL', assignedTo: '', notes: '' })

const pendingCount = computed(() => tasks.value.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length)
const completedCount = computed(() => tasks.value.filter(t => t.status === 'COMPLETED').length)

const fetchTasks = async () => {
  const params = new URLSearchParams()
  if (activeStatus.value !== 'ALL') params.set('status', activeStatus.value)
  tasks.value = await $fetch<any[]>(`/api/housekeeping?${params.toString()}`)
}

const createTask = async () => {
  await $fetch('/api/housekeeping', { method: 'POST', body: newTask.value })
  showCreate.value = false
  newTask.value = { roomName: '', taskType: 'TURNOVER', priority: 'NORMAL', assignedTo: '', notes: '' }
  fetchTasks()
}

const updateStatus = async (id: string, status: string) => {
  await $fetch(`/api/housekeeping/${id}`, { method: 'PATCH', body: { status } })
  fetchTasks()
}

const priorityBar = (p: string) => ({ URGENT: 'bg-red-500', HIGH: 'bg-amber-500', NORMAL: 'bg-sky-500', LOW: 'bg-slate-400' }[p])
const priorityBadge = (p: string) => ({ URGENT: 'border-red-300 text-red-700 bg-red-50', HIGH: 'border-amber-300 text-amber-700 bg-amber-50', NORMAL: 'border-sky-300 text-sky-700 bg-sky-50', LOW: 'border-slate-300 text-slate-700 bg-slate-50' }[p])
const statusBadge = (s: string) => ({ PENDING: 'border-amber-300 text-amber-700 bg-amber-50', IN_PROGRESS: 'border-sky-300 text-sky-700 bg-sky-50', COMPLETED: 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]', SKIPPED: 'border-[var(--line)] text-[var(--muted)] bg-white/50' }[s])
const typeColor = (t: string) => ({ TURNOVER: 'border-[var(--accent)] text-[var(--accent-deep)] bg-[var(--accent-soft)]', DEEP_CLEAN: 'border-violet-300 text-violet-700 bg-violet-50', INSPECTION: 'border-sky-300 text-sky-700 bg-sky-50', RESTOCK: 'border-amber-300 text-amber-700 bg-amber-50' }[t])

onMounted(() => fetchTasks())
</script>
