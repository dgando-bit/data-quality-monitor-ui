```vue
<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getDashboardSummary } from '../services/dashboard'
import type { DashboardSummary } from '../types/dashboard'

const summary = ref<DashboardSummary | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const reports = computed(() => summary.value?.recent_quality_reports ?? [])

const averageScore = computed(() => {
  return summary.value?.average_quality_score ?? null
})

function formatNumber(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value)
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function scoreClass(score: number): string {
  if (score >= 90) return 'text-emerald-700 bg-emerald-50'
  if (score >= 70) return 'text-amber-700 bg-amber-50'
  return 'text-red-700 bg-red-50'
}

function scoreBarClass(score: number): string {
  if (score >= 90) return 'bg-emerald-500'
  if (score >= 70) return 'bg-amber-500'
  return 'bg-red-500'
}

async function loadReports() {
  loading.value = true
  error.value = null

  try {
    summary.value = await getDashboardSummary()
  } catch (err) {
    console.error('Erreur chargement des rapports :', err)
    error.value = 'Impossible de charger les rapports qualité.'
  } finally {
    loading.value = false
  }
}

onMounted(loadReports)
</script>

<template>
  <section class="space-y-8">

    <!-- Page header -->
    <div>
      <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">
        Data quality
      </p>
      <div class="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">
            Quality Reports
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            Consultez les dernières analyses qualité de vos datasets.
          </p>
        </div>

        <RouterLink
            to="/datasets"
            class="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Voir les datasets
        </RouterLink>
      </div>
    </div>

    <!-- Loading -->
    <div
        v-if="loading"
        class="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-12"
    >
      <div class="flex items-center gap-3 text-sm text-slate-500">
        <div class="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
        Chargement des rapports...
      </div>
    </div>

    <!-- Error -->
    <div
        v-else-if="error"
        class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
    >
      {{ error }}
      <button
          type="button"
          @click="loadReports"
          class="ml-2 font-semibold underline"
      >
        Réessayer
      </button>
    </div>

    <template v-else-if="summary">

      <!-- KPI cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-slate-500">
            Total analyses
          </p>
          <p class="mt-3 text-3xl font-bold text-slate-900">
            {{ formatNumber(summary.total_quality_reports) }}
          </p>
          <p class="mt-1 text-xs text-slate-400">
            Toutes les analyses enregistrées
          </p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-slate-500">
            Average quality score
          </p>
          <p class="mt-3 text-3xl font-bold text-slate-900">
            {{ averageScore !== null ? `${averageScore}%` : '—' }}
          </p>
          <p class="mt-1 text-xs text-slate-400">
            Score moyen global
          </p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p class="text-sm font-medium text-slate-500">
            Recent reports
          </p>
          <p class="mt-3 text-3xl font-bold text-slate-900">
            {{ reports.length }}
          </p>
          <p class="mt-1 text-xs text-slate-400">
            Derniers rapports disponibles
          </p>
        </article>

      </div>

      <!-- Reports table -->
      <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div class="flex flex-col gap-2 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="font-semibold text-slate-900">
              Recent quality reports
            </h2>
            <p class="mt-1 text-sm text-slate-500">
              Les dernières analyses effectuées sur vos datasets.
            </p>
          </div>

          <span class="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {{ reports.length }} rapport(s)
          </span>
        </div>

        <div
            v-if="reports.length === 0"
            class="p-10 text-center"
        >
          <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
            ◫
          </div>
          <h3 class="mt-4 font-semibold text-slate-900">
            Aucun rapport disponible
          </h3>
          <p class="mt-2 text-sm text-slate-500">
            Importez un dataset et lancez une analyse qualité pour commencer.
          </p>
          <RouterLink
              to="/datasets"
              class="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Accéder aux datasets →
          </RouterLink>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-6 py-4 font-semibold">Dataset</th>
              <th class="px-6 py-4 font-semibold">Quality score</th>
              <th class="px-6 py-4 font-semibold">Analysis date</th>
              <th class="px-6 py-4 text-right font-semibold">Action</th>
            </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
            <tr
                v-for="report in reports"
                :key="report.id"
                class="transition hover:bg-slate-50"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                    CSV
                  </div>
                  <div>
                    <p class="font-medium text-slate-800">
                      {{ report.dataset_filename }}
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                      {{ report.dataset_id.slice(0, 8) }}...
                    </p>
                  </div>
                </div>
              </td>

              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                    <span
                        class="rounded-full px-2.5 py-1 text-xs font-semibold"
                        :class="scoreClass(report.quality_score)"
                    >
                      {{ report.quality_score }}%
                    </span>
                  <div class="hidden h-2 w-24 overflow-hidden rounded-full bg-slate-100 sm:block">
                    <div
                        class="h-full rounded-full"
                        :class="scoreBarClass(report.quality_score)"
                        :style="{ width: `${report.quality_score}%` }"
                    ></div>
                  </div>
                </div>
              </td>

              <td class="px-6 py-4 text-slate-500">
                {{ formatDate(report.created_at) }}
              </td>

              <td class="px-6 py-4 text-right">
                <RouterLink
                    :to="{
                      name: 'dataset-detail',
                      params: { id: report.dataset_id },
                    }"
                    class="font-semibold text-blue-600 hover:text-blue-800"
                >
                  Voir le rapport →
                </RouterLink>
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <div
            v-if="reports.length > 0"
            class="border-t border-slate-100 px-6 py-4 text-xs text-slate-400"
        >
          Affichage des {{ reports.length }} rapports les plus récents.
        </div>

      </article>
    </template>

  </section>
</template>
```
