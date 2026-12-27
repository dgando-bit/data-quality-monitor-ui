
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getDashboardSummary } from '../services/dashboard'
import type { DashboardSummary } from '../types/dashboard'
import QualityScoreChart from '../components/QualityScoreChart.vue'

const summary = ref<DashboardSummary | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    summary.value = await getDashboardSummary()
  } catch (err) {
    console.error(err)
    error.value = 'Impossible de charger les données du dashboard.'
  } finally {
    loading.value = false
  }
})

function formatDate(date: string): string {
  return new Date(date).toLocaleString('fr-FR')
}
</script>

<template>
  <main class="space-y-8">
    <header>
      <h1 class="text-3xl font-bold text-slate-800">
        Dashboard
      </h1>
      <p class="mt-2 text-slate-500">
        Vue globale de la qualité de vos datasets.
      </p>
    </header>

    <p v-if="loading" class="text-slate-500">
      Chargement des données...
    </p>

    <p v-else-if="error" class="text-red-600">
      {{ error }}
    </p>

    <template v-else-if="summary">
      <section class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article class="rounded-xl bg-white p-6 shadow">
          <p class="text-sm text-slate-500">Total datasets</p>
          <p class="mt-2 text-3xl font-bold text-slate-800">
            {{ summary.total_datasets }}
          </p>
        </article>

        <article class="rounded-xl bg-white p-6 shadow">
          <p class="text-sm text-slate-500">Quality reports</p>
          <p class="mt-2 text-3xl font-bold text-slate-800">
            {{ summary.total_quality_reports }}
          </p>
        </article>

        <article class="rounded-xl bg-white p-6 shadow">
          <p class="text-sm text-slate-500">Average quality score</p>
          <p class="mt-2 text-3xl font-bold text-slate-800">
            {{
              summary.average_quality_score !== null
                  ? `${summary.average_quality_score}%`
                  : 'N/A'
            }}
          </p>
        </article>
      </section>

      <QualityScoreChart
          :reports="summary.recent_quality_reports"
      />

      <section class="rounded-xl bg-white p-6 shadow">
        <h2 class="mb-5 text-lg font-semibold text-slate-800">
          Recent datasets
        </h2>

        <p v-if="summary.recent_datasets.length === 0" class="text-slate-500">
          Aucun dataset importé pour le moment.
        </p>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b text-slate-500">
            <tr>
              <th class="py-3 pr-4">Filename</th>
              <th class="py-3 pr-4">Rows</th>
              <th class="py-3 pr-4">Columns</th>
              <th class="py-3">Created at</th>
            </tr>
            </thead>
            <tbody>
            <tr
                v-for="dataset in summary.recent_datasets"
                :key="dataset.id"
                class="border-b last:border-0"
            >
              <td class="py-3 pr-4 font-medium text-slate-800">
                {{ dataset.filename }}
              </td>
              <td class="py-3 pr-4">{{ dataset.row_count ?? '—' }}</td>
              <td class="py-3 pr-4">{{ dataset.column_count ?? '—' }}</td>
              <td class="py-3 text-slate-500">
                {{ formatDate(dataset.created_at) }}
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>
</template>
