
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
import type { QualityReport } from '../types/quality'

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
)

// reçoit les rapports qualité de la vue parent
const props = defineProps<{
  reports: QualityReport[]
}>()

// Les rapports sont classés du plus ancien au plus récent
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
      data: sortedReports.value.map(
          report => report.quality_score,
      ),
      tension: 0.3,
      fill: false,
    },
  ],
}))

// fixe l'échelle verticale entre 0 et 100.
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      min: 0,
      max: 100,
      title: {
        display: true,
        text: 'Score (%)',
      },
    },
  },
  plugins: {
    legend: {
      display: true,
    },
    tooltip: {
      enabled: true,
    },
  },
}
</script>

<template>
  <div class="bg-white rounded-xl shadow p-6">
    <h2 class="text-lg font-semibold mb-5">
      Évolution du Quality Score
    </h2>

    <div v-if="reports.length === 0" class="text-sm text-slate-500">
      Pas encore assez de données pour afficher le graphique.
    </div>

    <div v-else class="h-72">
      <Line
          :data="chartData"
          :options="chartOptions"
      />
    </div>
  </div>
</template>
