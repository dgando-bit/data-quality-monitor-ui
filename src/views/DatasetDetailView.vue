```vue
<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

import { getDatasetProfile } from '../services/profiling'
import type { DatasetProfileResponse } from '../types/profiling'
import { exportQualityReport } from '../services/exports'

import {
  runQualityCheck,
  getQualityReports,
} from '../services/quality'

import type {
  QualityReport,
  QualityReportList,
} from '../types/quality'

import QualityScoreChart from '../components/QualityScoreChart.vue'

const route = useRoute()
const datasetId = route.params.id as string

// Profil du dataset
const profile = ref<DatasetProfileResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

// Analyse qualité
const qualityReport = ref<QualityReport | null>(null)
const qualityHistory = ref<QualityReportList | null>(null)
const analyzing = ref(false)
const qualityError = ref<string | null>(null)
const historyError = ref<string | null>(null)

// Export
const exporting = ref(false)
const exportError = ref<string | null>(null)

// Indicateurs calculés
const qualityScoreColor = computed(() => {
  const score = qualityReport.value?.quality_score ?? 0

  if (score >= 90) return 'text-emerald-600'
  if (score >= 70) return 'text-amber-600'
  return 'text-red-600'
})

const qualityScoreBarColor = computed(() => {
  const score = qualityReport.value?.quality_score ?? 0

  if (score >= 90) return 'bg-emerald-500'
  if (score >= 70) return 'bg-amber-500'
  return 'bg-red-500'
})

const qualityScoreLabel = computed(() => {
  const score = qualityReport.value?.quality_score ?? 0

  if (score >= 90) return 'Excellent'
  if (score >= 70) return 'À améliorer'
  return 'Critique'
})

// Formatage
function formatNumber(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value)
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

// Chargement de l'historique qualité
async function loadQualityHistory() {
  historyError.value = null

  try {
    qualityHistory.value = await getQualityReports(datasetId)

    if (qualityHistory.value.items.length > 0) {
      qualityReport.value = qualityHistory.value.items[0]
    } else {
      qualityReport.value = null
    }
  } catch (err) {
    console.error('Erreur historique qualité :', err)
    historyError.value = "Impossible de charger l'historique qualité."
  }
}

// Chargement du profil
async function loadProfile() {
  loading.value = true
  error.value = null

  try {
    profile.value = await getDatasetProfile(datasetId)
    await loadQualityHistory()
  } catch (err) {
    console.error('Erreur profil :', err)
    error.value = 'Impossible de charger le profil du dataset.'
  } finally {
    loading.value = false
  }
}

// Lancement d'une analyse qualité
async function handleQualityCheck() {
  analyzing.value = true
  qualityError.value = null

  try {
    qualityReport.value = await runQualityCheck(datasetId)
    await loadQualityHistory()
  } catch (err) {
    console.error('Erreur analyse qualité :', err)
    qualityError.value = "Impossible d'effectuer l'analyse qualité."
  } finally {
    analyzing.value = false
  }
}

// Sélection d'un rapport dans l'historique
function selectQualityReport(report: QualityReport) {
  qualityReport.value = report
  exportError.value = null
}

// Export JSON
async function handleExport(reportId: string) {
  exporting.value = true
  exportError.value = null

  try {
    await exportQualityReport(reportId)
  } catch (err) {
    console.error('Erreur export :', err)
    exportError.value = "Impossible d'exporter ce rapport."
  } finally {
    exporting.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <section class="space-y-8">

    <!-- Page header -->
    <div class="space-y-5">
      <RouterLink
          to="/datasets"
          class="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition"
      >
        <span>←</span>
        Retour aux datasets
      </RouterLink>

      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Dataset analysis
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Dataset overview
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            Profiling, qualité et historique des analyses.
          </p>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white px-4 py-2">
          <p class="text-xs text-slate-500">Dataset ID</p>
          <p class="text-xs font-mono text-slate-700">
            {{ datasetId.slice(0, 8) }}...
          </p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div
        v-if="loading"
        class="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-12"
    >
      <div class="flex items-center gap-3 text-sm text-slate-500">
        <div class="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
        Chargement du profil...
      </div>
    </div>

    <!-- Profile error -->
    <div
        v-else-if="error"
        class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
    >
      {{ error }}
    </div>

    <template v-else-if="profile">

      <!-- Dataset statistics -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">Rows</p>
            <span class="rounded-lg bg-blue-50 p-2 text-blue-600">▤</span>
          </div>
          <p class="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {{ formatNumber(profile.profile_data.row_count) }}
          </p>
          <p class="mt-1 text-xs text-slate-400">Nombre de lignes</p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">Columns</p>
            <span class="rounded-lg bg-violet-50 p-2 text-violet-600">▥</span>
          </div>
          <p class="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {{ formatNumber(profile.profile_data.column_count) }}
          </p>
          <p class="mt-1 text-xs text-slate-400">Nombre de colonnes</p>
        </article>

        <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-slate-500">Total cells</p>
            <span class="rounded-lg bg-emerald-50 p-2 text-emerald-600">▦</span>
          </div>
          <p class="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {{ formatNumber(profile.profile_data.total_cells) }}
          </p>
          <p class="mt-1 text-xs text-slate-400">Nombre total de cellules</p>
        </article>

      </div>

      <!-- Quality analysis header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Data quality
          </p>
          <h2 class="mt-1 text-xl font-bold text-slate-900">
            Quality analysis
          </h2>
          <p class="mt-1 text-sm text-slate-500">
            Détectez les anomalies et évaluez la qualité de vos données.
          </p>
        </div>

        <button
            type="button"
            :disabled="analyzing"
            @click="handleQualityCheck"
            class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span v-if="!analyzing">▶</span>
          <span v-else class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
          {{ analyzing ? 'Analyse en cours...' : 'Lancer une analyse' }}
        </button>
      </div>

      <div
          v-if="qualityError"
          class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {{ qualityError }}
      </div>

      <div
          v-if="historyError"
          class="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"
      >
        {{ historyError }}
      </div>

      <!-- Quality results -->
      <template v-if="qualityReport">

        <!-- Score and export -->
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">

          <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm font-medium text-slate-500">
                  Overall quality score
                </p>
                <div class="mt-2 flex items-baseline gap-2">
                  <span class="text-5xl font-bold tracking-tight" :class="qualityScoreColor">
                    {{ qualityReport.quality_score }}
                  </span>
                  <span class="text-xl text-slate-400">/ 100</span>
                </div>
                <span
                    class="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                    :class="{
                    'bg-emerald-50 text-emerald-700': qualityReport.quality_score >= 90,
                    'bg-amber-50 text-amber-700': qualityReport.quality_score >= 70 && qualityReport.quality_score < 90,
                    'bg-red-50 text-red-700': qualityReport.quality_score < 70,
                  }"
                >
                  {{ qualityScoreLabel }}
                </span>
              </div>

              <div class="w-full sm:max-w-xs">
                <div class="mb-2 flex justify-between text-xs text-slate-500">
                  <span>Quality level</span>
                  <span>{{ qualityReport.quality_score }}%</span>
                </div>
                <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                      class="h-full rounded-full transition-all duration-500"
                      :class="qualityScoreBarColor"
                      :style="{ width: `${qualityReport.quality_score}%` }"
                  ></div>
                </div>
                <p class="mt-3 text-xs text-slate-400">
                  Analyse du {{ formatDate(qualityReport.created_at) }}
                </p>
              </div>
            </div>
          </article>

          <article class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <p class="text-sm font-semibold text-slate-800">
                Export report
              </p>
              <p class="mt-2 text-sm text-slate-500">
                Téléchargez le rapport de qualité au format JSON.
              </p>
            </div>

            <div class="mt-5">
              <button
                  type="button"
                  :disabled="exporting"
                  @click="handleExport(qualityReport.id)"
                  class="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
              >
                {{ exporting ? 'Export en cours...' : '↓ Export JSON' }}
              </button>

              <p v-if="exportError" class="mt-2 text-xs text-red-600">
                {{ exportError }}
              </p>
            </div>
          </article>

        </div>

        <!-- Quality indicators -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <p class="text-sm font-medium text-slate-500">Missing values</p>
              <span class="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                Missing
              </span>
            </div>
            <p class="mt-4 text-3xl font-bold text-slate-900">
              {{ formatNumber(qualityReport.report_data.missing_values.total_missing) }}
            </p>
            <p class="mt-1 text-xs text-slate-400">Valeurs manquantes</p>
          </article>

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <p class="text-sm font-medium text-slate-500">Duplicates</p>
              <span class="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                Duplicates
              </span>
            </div>
            <p class="mt-4 text-3xl font-bold text-slate-900">
              {{ formatNumber(qualityReport.report_data.duplicates.duplicate_count) }}
            </p>
            <p class="mt-1 text-xs text-slate-400">
              {{ qualityReport.report_data.duplicates.duplicate_percentage }} % des lignes
            </p>
          </article>

          <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <p class="text-sm font-medium text-slate-500">Outliers</p>
              <span class="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                Anomalies
              </span>
            </div>
            <p class="mt-4 text-3xl font-bold text-slate-900">
              {{ formatNumber(qualityReport.report_data.outliers.total_outliers) }}
            </p>
            <p class="mt-1 text-xs text-slate-400">Valeurs aberrantes</p>
          </article>

        </div>

        <!-- Quality score history chart -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5">
            <h3 class="font-semibold text-slate-900">
              Quality score evolution
            </h3>
            <p class="mt-1 text-sm text-slate-500">
              Évolution du score au fil des analyses.
            </p>
          </div>

          <QualityScoreChart
              v-if="qualityHistory && qualityHistory.items.length > 0"
              :reports="qualityHistory.items"
          />
        </article>

        <!-- Missing values by column -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5">
            <h3 class="font-semibold text-slate-900">
              Missing values by column
            </h3>
            <p class="mt-1 text-sm text-slate-500">
              Répartition des valeurs manquantes par colonne.
            </p>
          </div>

          <div
              v-if="Object.keys(qualityReport.report_data.missing_values.columns).length === 0"
              class="py-5 text-center text-sm text-slate-400"
          >
            Aucune colonne à afficher.
          </div>

          <div v-else class="divide-y divide-slate-100">
            <div
                v-for="(column, name) in qualityReport.report_data.missing_values.columns"
                :key="name"
                class="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <span class="text-sm font-medium text-slate-700">{{ name }}</span>

              <div class="flex items-center gap-4 sm:w-1/2">
                <div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                      class="h-full rounded-full bg-amber-500"
                      :style="{ width: `${column.missing_percentage}%` }"
                  ></div>
                </div>
                <span class="w-28 text-right text-xs text-slate-500">
                  {{ formatNumber(column.missing_count) }}
                  ({{ column.missing_percentage }}%)
                </span>
              </div>
            </div>
          </div>
        </article>

        <!-- Outliers by column -->
        <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5">
            <h3 class="font-semibold text-slate-900">
              Outliers by column
            </h3>
            <p class="mt-1 text-sm text-slate-500">
              Valeurs aberrantes détectées dans les colonnes numériques.
            </p>
          </div>

          <div
              v-if="Object.keys(qualityReport.report_data.outliers.columns).length === 0"
              class="py-5 text-center text-sm text-slate-400"
          >
            Aucune colonne numérique analysée.
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th class="px-4 py-3 font-semibold">Column</th>
                <th class="px-4 py-3 font-semibold">Outliers</th>
                <th class="px-4 py-3 font-semibold">Lower bound</th>
                <th class="px-4 py-3 font-semibold">Upper bound</th>
              </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
              <tr
                  v-for="(column, name) in qualityReport.report_data.outliers.columns"
                  :key="name"
              >
                <td class="px-4 py-3 font-medium text-slate-800">{{ name }}</td>
                <td class="px-4 py-3 text-slate-600">
                  {{ formatNumber(column.outlier_count) }}
                </td>
                <td class="px-4 py-3 text-slate-600">{{ column.lower_bound }}</td>
                <td class="px-4 py-3 text-slate-600">{{ column.upper_bound }}</td>
              </tr>
              </tbody>
            </table>
          </div>
        </article>

      </template>

      <!-- No quality report -->
      <div
          v-else-if="!historyError"
          class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center"
      >
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
          ◫
        </div>
        <h3 class="mt-4 font-semibold text-slate-900">
          No quality analysis yet
        </h3>
        <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Lancez une première analyse pour détecter les valeurs manquantes,
          les doublons et les valeurs aberrantes.
        </p>
      </div>

      <!-- Quality history -->
      <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="font-semibold text-slate-900">
              Analysis history
            </h2>
            <p class="mt-1 text-sm text-slate-500">
              Consultez et comparez les précédentes analyses.
            </p>
          </div>

          <span class="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {{ qualityHistory?.total ?? 0 }} analyse(s)
          </span>
        </div>

        <div
            v-if="!qualityHistory || qualityHistory.items.length === 0"
            class="py-6 text-center text-sm text-slate-400"
        >
          Aucune analyse enregistrée.
        </div>

        <div v-else class="divide-y divide-slate-100">
          <button
              v-for="report in qualityHistory.items"
              :key="report.id"
              type="button"
              @click="selectQualityReport(report)"
              class="flex w-full flex-col gap-3 rounded-lg px-4 py-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              :class="qualityReport?.id === report.id ? 'bg-blue-50 ring-1 ring-blue-100' : ''"
          >
            <div>
              <p class="text-sm font-medium text-slate-800">
                {{ formatDate(report.created_at) }}
              </p>
              <p class="mt-1 text-xs text-slate-500">
                {{ formatNumber(report.report_data.total_cells) }} cellules analysées
              </p>
            </div>

            <div class="flex items-center gap-3">
              <span
                  class="text-sm font-bold"
                  :class="{
                  'text-emerald-600': report.quality_score >= 90,
                  'text-amber-600': report.quality_score >= 70 && report.quality_score < 90,
                  'text-red-600': report.quality_score < 70,
                }"
              >
                {{ report.quality_score }}%
              </span>

              <span
                  v-if="qualityReport?.id === report.id"
                  class="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700"
              >
                Sélectionné
              </span>
              <span v-else class="text-xs text-slate-400">
                Voir le rapport →
              </span>
            </div>
          </button>
        </div>
      </article>

      <!-- Column profiling -->
      <article class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-5">
          <h2 class="font-semibold text-slate-900">
            Column profiling
          </h2>
          <p class="mt-1 text-sm text-slate-500">
            Statistiques descriptives et informations sur chaque colonne.
          </p>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3 font-semibold">Column</th>
              <th class="px-4 py-3 font-semibold">Data type</th>
              <th class="px-4 py-3 font-semibold">Missing</th>
              <th class="px-4 py-3 font-semibold">Unique</th>
              <th class="px-4 py-3 font-semibold">Minimum</th>
              <th class="px-4 py-3 font-semibold">Maximum</th>
              <th class="px-4 py-3 font-semibold">Mean</th>
            </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
            <tr
                v-for="(column, name) in profile.profile_data.columns"
                :key="name"
                class="hover:bg-slate-50"
            >
              <td class="px-4 py-3 font-medium text-slate-800">
                {{ name }}
              </td>
              <td class="px-4 py-3">
                  <span class="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                    {{ column.data_type }}
                  </span>
              </td>
              <td class="px-4 py-3 text-slate-600">
                {{ formatNumber(column.missing_count) }}
                <span class="text-xs text-slate-400">
                    ({{ column.missing_percentage }}%)
                  </span>
              </td>
              <td class="px-4 py-3 text-slate-600">
                {{ formatNumber(column.unique_count) }}
              </td>
              <td class="px-4 py-3 text-slate-600">
                {{ column.numeric_stats?.min ?? '—' }}
              </td>
              <td class="px-4 py-3 text-slate-600">
                {{ column.numeric_stats?.max ?? '—' }}
              </td>
              <td class="px-4 py-3 text-slate-600">
                {{ column.numeric_stats?.mean ?? '—' }}
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </article>

    </template>
  </section>
</template>
```
