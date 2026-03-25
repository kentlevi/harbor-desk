<template>
  <div class="flex flex-col space-y-6 h-full w-full max-w-[1600px] mx-auto p-0 sm:p-2 animate-in fade-in duration-300">
    <section class="bg-[var(--panel)] border border-[var(--line)] rounded-[32px] shadow-[var(--shadow)] p-6 lg:p-8 overflow-hidden relative">
      <div class="absolute inset-y-0 right-0 w-1/3 bg-[radial-gradient(circle_at_top,rgba(201,111,74,0.18),transparent_60%)] pointer-events-none"></div>
      <div class="relative grid lg:grid-cols-[1.4fr_0.8fr] gap-8 items-start">
        <div>
          <p class="text-sm uppercase tracking-[0.28em] text-[var(--muted)] mb-3">Today’s hospitality view</p>
          <h1 class="text-4xl lg:text-5xl font-[var(--font-display)] text-[var(--text)] leading-tight">Make every arrival feel prepared and personal.</h1>
          <p class="mt-4 text-base text-[var(--muted)] max-w-2xl">Track room readiness, guest movement, and revenue with a calmer dashboard that helps your team spot what needs care first.</p>
        </div>
        <div class="bg-white/55 border border-[var(--line)] rounded-[28px] p-5">
          <p class="text-sm text-[var(--muted)] mb-2">Daily focus</p>
          <div class="text-2xl font-[var(--font-display)] text-[var(--text)]">Welcome guests smoothly</div>
          <p class="mt-3 text-sm text-[var(--muted)]">Keep an eye on room turnover, active stays, and any open issues before the next arrival wave.</p>
        </div>
      </div>
    </section>

    <section>
      <TelemetryCards />
    </section>

    <section class="grid grid-cols-1 xl:grid-cols-4 gap-6 flex-1 min-h-[600px] pb-6">
      <div class="xl:col-span-3 bg-[var(--panel)] shadow-[var(--shadow)] flex flex-col relative rounded-[32px] overflow-hidden border border-[var(--line)]">
        <div class="px-6 py-5 flex flex-col xl:flex-row items-start xl:items-center justify-between z-20 border-b border-[var(--line)] bg-white/35">
          <div class="flex items-center space-x-6">
            <h2 class="text-[var(--text)] text-2xl font-[var(--font-display)] relative flex items-center shrink-0">
              Performance and pacing
            </h2>
          </div>
        </div>

        <div class="flex-1 overflow-auto relative z-10 custom-scrollbar p-6 lg:p-8">
          <ClientOnly>
            <AnalyticsPanel />
            <template #fallback>
              <div class="h-full w-full flex items-center justify-center text-[var(--muted)] text-sm animate-pulse">
                Preparing today’s trend view...
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>

      <div class="xl:col-span-1 flex flex-col space-y-6">
        <div class="bg-[var(--panel)] border border-[var(--line)] p-6 rounded-[28px] shadow-[var(--shadow)]">
          <div class="flex items-center justify-between mb-4">
            <span class="text-sm text-[var(--accent-deep)] font-semibold">Guest support assistant</span>
            <span class="w-2 h-2 bg-[var(--success)] rounded-full"></span>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-end border-b border-[var(--line)] pb-2">
              <span class="text-xs text-[var(--muted)]">Status</span>
              <span class="text-sm font-medium text-[var(--text)]">Ready for requests</span>
            </div>
            <div class="flex justify-between items-end border-b border-[var(--line)] pb-2">
              <span class="text-xs text-[var(--muted)]">Mode</span>
              <span class="text-sm font-medium text-[var(--accent-deep)]">Helpful and proactive</span>
            </div>
            <div class="pt-2">
              <span class="text-xs text-[var(--muted)] block mb-3">Latest note</span>
              <div class="bg-white/60 p-4 border border-[var(--line)] rounded-2xl">
                <p class="text-sm text-[var(--text)] italic">“Ask about room issues, guest needs, or quick maintenance follow-up.”</p>
              </div>
            </div>
          </div>
        </div>

        <ClientOnly>
          <RightPanels />
          <template #fallback>
            <div class="h-[300px] w-full bg-white/50 rounded-[28px] animate-pulse"></div>
          </template>
        </ClientOnly>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import TelemetryCards from '~/components/TelemetryCards.vue'
import RightPanels from '~/components/RightPanels.vue'
import AnalyticsPanel from '~/components/AnalyticsPanel.vue'
</script>
