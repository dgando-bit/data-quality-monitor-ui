
<script setup lang="ts">
import { computed } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'vue-chartjs'

interface ScoreReport {
  quality_score: number
  created_at: string
  dataset_filename?: string
}

const props = defineProps<{
  reports: ScoreReport[]
}>()

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
)

const sortedReports = computed(() =>
    [...props.reports].sort(
        (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime(),
    ),
)

const chartData = computed(() => ({
  labels: sortedReports.value.map(report =>
      new Date(report.created_at).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
  ),
  datasets: [
    {
      label: 'Quality Score',
      data: sortedReports.value.map(report => report.quality_score),
      tension: 0.3,
      fill: false,
    },
  ],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      min: 0,
      max: 100,
      title: { display: true, text: 'Score (%)' },
    },
  },
  plugins: {
    legend: { display: true },
    tooltip: { enabled: true },
  },
}
</script>

<template>
  <div class="rounded-xl bg-white p-6 shadow">
    <h2 class="mb-5 text-lg font-semibold text-slate-800">
      Évolution du Quality Score
    </h2>

    <p v-if="reports.length === 0" class="text-sm text-slate-500">
      Pas encore assez de données pour afficher le graphique.
    </p>

    <div v-else class="h-72">
      <Line :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>
