
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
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
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatNumber(value: number | null): string {
  return value === null ? '—' : value.toLocaleString('fr-FR')
}
</script>

<template>
  <main class="mx-auto max-w-7xl space-y-8">

    <!-- Page heading -->
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p class="text-sm font-medium text-blue-600">OVERVIEW</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p class="mt-2 text-sm text-slate-500">
          Vue globale de la qualité et de l'activité de vos datasets.
        </p>
      </div>

      <RouterLink
          to="/datasets"
          class="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
      >
        + Importer un dataset
      </RouterLink>
    </header>

    <!-- Loading state -->
    <div
        v-if="loading"
        class="rounded-xl border border-slate-200 bg-white p-12 text-center"
    >
      <div class="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
      <p class="mt-4 text-sm text-slate-500">
        Chargement des données...
      </p>
    </div>

    <!-- Error state -->
    <div
        v-else-if="error"
        class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
    >
      {{ error }}
    </div>

    <template v-else-if="summary">

      <!-- KPI cards -->
      <section class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

        <!-- Total datasets -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">
              Total datasets
            </p>
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-xl text-blue-600">
              ▤
            </div>
          </div>

          <p class="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {{ formatNumber(summary.total_datasets) }}
          </p>
          <p class="mt-2 text-xs text-slate-400">
            Datasets importés
          </p>
        </article>

        <!-- Quality reports -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">
              Quality reports
            </p>
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-violet-50 text-xl text-violet-600">
              ◫
            </div>
          </div>

          <p class="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {{ formatNumber(summary.total_quality_reports) }}
          </p>
          <p class="mt-2 text-xs text-slate-400">
            Analyses réalisées
          </p>
        </article>

        <!-- Average quality score -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">
              Average quality score
            </p>
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-xl text-emerald-600">
              ✓
            </div>
          </div>

          <p class="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {{
              summary.average_quality_score !== null
                  ? `${summary.average_quality_score}%`
                  : 'N/A'
            }}
          </p>

          <div
              v-if="summary.average_quality_score !== null"
              class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
          >
            <div
                class="h-full rounded-full bg-emerald-500 transition-all"
                :style="{
                width: `${Math.min(100, Math.max(0, summary.average_quality_score))}%`
              }"
            ></div>
          </div>
          <p v-else class="mt-2 text-xs text-slate-400">
            Aucune analyse disponible
          </p>
        </article>
      </section>

      <!-- Quality evolution -->
      <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <QualityScoreChart
            :reports="summary.recent_quality_reports"
        />
      </section>

      <!-- Recent datasets -->
      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div class="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">
              Recent datasets
            </h2>
            <p class="mt-1 text-sm text-slate-500">
              Les derniers fichiers importés dans la plateforme.
            </p>
          </div>

          <RouterLink
              to="/datasets"
              class="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Voir tous les datasets →
          </RouterLink>
        </div>

        <div
            v-if="summary.recent_datasets.length === 0"
            class="px-6 py-12 text-center"
        >
          <p class="font-medium text-slate-700">
            Aucun dataset importé
          </p>
          <p class="mt-2 text-sm text-slate-500">
            Importez un fichier CSV pour commencer.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-6 py-4 font-semibold">Filename</th>
              <th class="px-6 py-4 font-semibold">Rows</th>
              <th class="px-6 py-4 font-semibold">Columns</th>
              <th class="px-6 py-4 font-semibold">Created at</th>
              <th class="px-6 py-4 text-right font-semibold">Action</th>
            </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
            <tr
                v-for="dataset in summary.recent_datasets"
                :key="dataset.id"
                class="transition hover:bg-slate-50"
            >
              <td class="whitespace-nowrap px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
                    CSV
                  </div>
                  <span class="font-medium text-slate-800">
                      {{ dataset.filename }}
                    </span>
                </div>
              </td>

              <td class="whitespace-nowrap px-6 py-4 text-slate-600">
                {{ formatNumber(dataset.row_count) }}
              </td>

              <td class="whitespace-nowrap px-6 py-4 text-slate-600">
                {{ formatNumber(dataset.column_count) }}
              </td>

              <td class="whitespace-nowrap px-6 py-4 text-slate-500">
                {{ formatDate(dataset.created_at) }}
              </td>

              <td class="whitespace-nowrap px-6 py-4 text-right">
                <RouterLink
                    :to="`/datasets/${dataset.id}`"
                    class="font-semibold text-blue-600 hover:text-blue-800"
                >
                  Details →
                </RouterLink>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>
</template>
