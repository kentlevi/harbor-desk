<template>
  <div class="analytics-panel space-y-6 animate-in fade-in duration-500">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="bg-white/70 border border-[var(--line)] rounded-[24px] p-6 shadow-[var(--shadow)]">
        <h3 class="text-[var(--muted)] text-sm mb-2">Revenue over the last 7 days</h3>
        <ClientOnly>
          <div v-if="pending" class="text-[var(--text)] text-3xl font-semibold animate-pulse">Loading...</div>
          <div v-else class="flex items-end gap-3">
            <span class="text-3xl font-semibold text-[var(--text)]">{{ formatMoney(data?.total7DayRevenue || 0) }}</span>
            <span class="text-[var(--success)] mb-1 text-sm">Healthy pace</span>
          </div>
        </ClientOnly>
      </div>

      <div class="bg-white/70 border border-[var(--line)] rounded-[24px] p-6 shadow-[var(--shadow)]">
        <h3 class="text-[var(--muted)] text-sm mb-2">Bookings over the last 7 days</h3>
        <ClientOnly>
          <div v-if="pending" class="text-[var(--text)] text-3xl font-semibold animate-pulse">Loading...</div>
          <div v-else class="flex items-end gap-3">
            <span class="text-3xl font-semibold text-[var(--text)]">{{ formatNumber(data?.total7DayBookings || 0) }}</span>
            <span class="text-[var(--accent-deep)] mb-1 text-sm">Guest stays</span>
          </div>
        </ClientOnly>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white/70 border border-[var(--line)] rounded-[24px] p-6 shadow-[var(--shadow)]">
        <h3 class="text-[var(--text)] text-base font-medium mb-4 flex items-center">
          <span class="w-2 h-2 bg-[var(--accent)] rounded-full mr-2"></span>
          Revenue trend
        </h3>
        <div class="h-[250px] w-full">
          <ClientOnly>
            <Bar v-if="!pending && chartDataRevenue" :data="chartDataRevenue" :options="chartOptionsRevenue" />
          </ClientOnly>
        </div>
      </div>

      <div class="bg-white/70 border border-[var(--line)] rounded-[24px] p-6 shadow-[var(--shadow)]">
        <h3 class="text-[var(--text)] text-base font-medium mb-4 flex items-center">
          <span class="w-2 h-2 bg-[#8b8de8] rounded-full mr-2"></span>
          Occupancy trend
        </h3>
        <div class="h-[250px] w-full">
          <ClientOnly>
            <Line v-if="!pending && chartDataOccupancy" :data="chartDataOccupancy" :options="chartOptionsOccupancy" />
          </ClientOnly>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js'
import { Bar, Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const { data, pending } = useFetch('/api/analytics/revenue')

const formatNumber = (num: number) => {
  return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

const formatMoney = (num: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0
  }).format(num || 0)
}

ChartJS.defaults.color = '#7b6758'
ChartJS.defaults.font.family = 'Aptos, "Segoe UI", sans-serif'

const chartDataRevenue = computed(() => {
  if (!data.value) return null
  return {
    labels: data.value.labels,
    datasets: [
      {
        label: 'Revenue',
        backgroundColor: 'rgba(201, 111, 74, 0.24)',
        borderColor: '#c96f4a',
        borderWidth: 1,
        hoverBackgroundColor: 'rgba(201, 111, 74, 0.36)',
        data: data.value.revenue
      }
    ]
  }
})

const chartOptionsRevenue = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#fffaf4',
      titleColor: '#33251c',
      bodyColor: '#33251c',
      borderColor: 'rgba(125, 91, 63, 0.18)',
      borderWidth: 1,
      padding: 10,
      displayColors: false,
      callbacks: {
        label: function (context: any) {
          let label = context.dataset.label || ''
          if (label) label += ': '
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(context.parsed.y)
          }
          return label
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(125, 91, 63, 0.12)', drawBorder: false },
      ticks: { color: '#7b6758' }
    },
    x: {
      grid: { display: false, drawBorder: false },
      ticks: { color: '#7b6758' }
    }
  }
}

const chartDataOccupancy = computed(() => {
  if (!data.value) return null
  return {
    labels: data.value.labels,
    datasets: [
      {
        label: 'Occupancy',
        backgroundColor: 'rgba(139, 141, 232, 0.12)',
        borderColor: '#8b8de8',
        borderWidth: 2,
        pointBackgroundColor: '#8b8de8',
        pointBorderColor: '#fffaf4',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#8b8de8',
        pointHoverRadius: 6,
        fill: true,
        data: data.value.occupancy,
        tension: 0.4
      }
    ]
  }
})

const chartOptionsOccupancy = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#fffaf4',
      titleColor: '#33251c',
      bodyColor: '#33251c',
      borderColor: 'rgba(125, 91, 63, 0.18)',
      borderWidth: 1,
      padding: 10,
      displayColors: false
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(125, 91, 63, 0.12)', drawBorder: false },
      ticks: { color: '#7b6758', stepSize: 1 }
    },
    x: {
      grid: { display: false, drawBorder: false },
      ticks: { color: '#7b6758' }
    }
  }
}
</script>
