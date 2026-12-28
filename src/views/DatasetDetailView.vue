
<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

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

// Route
const route = useRoute()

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

// Chargement de l'historique qualité
async function loadQualityHistory() {
  historyError.value = null

  try {
    qualityHistory.value = await getQualityReports(
        route.params.id as string,
    )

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
    profile.value = await getDatasetProfile(
        route.params.id as string,
    )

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
    qualityReport.value = await runQualityCheck(
        route.params.id as string,
    )

    await loadQualityHistory()
  } catch (err) {
    console.error('Erreur analyse qualité :', err)
    qualityError.value = "Impossible d'effectuer l'analyse qualité."
  } finally {
    analyzing.value = false
  }
}

// Affiché le rapport sélectionné dans l'historique
function selectQualityReport(report: QualityReport) {
  qualityReport.value = report
}

const exporting = ref(false)

// Gérer le téléchargement
async function handleExport(reportId: string) {
  exporting.value = true

  try {
    await exportQualityReport(reportId)
  } catch (error) {
    console.error('Export failed:', error)
  } finally {
    exporting.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <section class="space-y-8">

    <!-- Navigation -->
    <RouterLink
        to="/datasets"
        class="text-blue-600 hover:underline text-sm"
    >
      ← Retour aux datasets
    </RouterLink>

    <!-- Titre -->
    <div>
      <h1 class="text-2xl font-bold">Profil du dataset</h1>
      <p class="text-slate-500 mt-1">
        Analyse statistique et qualité des données.
      </p>
    </div>

    <!-- Chargement -->
    <p v-if="loading">
      Chargement du profil...
    </p>

    <!-- Erreur profil -->
    <p v-else-if="error" class="text-red-600">
      {{ error }}
    </p>

    <template v-else-if="profile">

      <!-- Statistiques générales -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">
            Nombre de lignes
          </p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.row_count }}
          </p>
        </article>

        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">
            Nombre de colonnes
          </p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.column_count }}
          </p>
        </article>

        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">
            Nombre de cellules
          </p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.total_cells }}
          </p>
        </article>

      </div>

      <!-- Analyse qualité -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold">
            Analyse qualité
          </h2>
          <p class="text-sm text-slate-500">
            Détecter les problèmes de qualité des données.
          </p>
        </div>

        <button
            type="button"
            :disabled="analyzing"
            @click="handleQualityCheck"
            class="rounded-lg bg-blue-600 px-5 py-2.5
                 text-white font-medium hover:bg-blue-700
                 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ analyzing ? 'Analyse en cours...' : 'Lancer l’analyse' }}
        </button>
      </div>

      <!-- Erreurs qualité -->
      <p v-if="qualityError" class="text-red-600 text-sm">
        {{ qualityError }}
      </p>

      <p v-if="historyError" class="text-red-600 text-sm">
        {{ historyError }}
      </p>

      <!-- Résultats qualité -->
      <div v-if="qualityReport" class="space-y-6">
        <button
            type="button"
            :disabled="exporting"
            @click="handleExport(qualityReport.id)"
            class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {{ exporting ? 'Export en cours...' : 'Export JSON' }}
        </button>

        <!-- Score global -->
        <article class="bg-white rounded-xl shadow p-6">
          <p class="text-sm text-slate-500">
            Quality Score
          </p>

          <p class="text-4xl font-bold mt-2">
            {{ qualityReport.quality_score }} %
          </p>

          <p class="text-xs text-slate-400 mt-2">
            Dernière analyse :
            {{ new Date(qualityReport.created_at).toLocaleString('fr-FR') }}
          </p>
        </article>

        <!-- Indicateurs qualité -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">

          <article class="bg-white rounded-xl shadow p-5">
            <p class="text-sm text-slate-500">
              Valeurs manquantes
            </p>
            <p class="text-2xl font-bold mt-2">
              {{ qualityReport.report_data.missing_values.total_missing }}
            </p>
          </article>

          <article class="bg-white rounded-xl shadow p-5">
            <p class="text-sm text-slate-500">
              Doublons
            </p>
            <p class="text-2xl font-bold mt-2">
              {{ qualityReport.report_data.duplicates.duplicate_count }}
            </p>
            <p class="text-xs text-slate-400 mt-1">
              {{ qualityReport.report_data.duplicates.duplicate_percentage }} %
            </p>
          </article>

          <article class="bg-white rounded-xl shadow p-5">
            <p class="text-sm text-slate-500">
              Valeurs aberrantes
            </p>
            <p class="text-2xl font-bold mt-2">
              {{ qualityReport.report_data.outliers.total_outliers }}
            </p>
          </article>

        </div>

        <QualityScoreChart
            v-if="qualityHistory"
            :reports="qualityHistory.items"
        />

        <!-- Valeurs manquantes par colonne -->
        <article class="bg-white rounded-xl shadow p-6">
          <h3 class="font-semibold mb-4">
            Valeurs manquantes par colonne
          </h3>

          <div
              v-for="(column, name) in qualityReport.report_data.missing_values.columns"
              :key="name"
              class="flex justify-between border-b py-3 text-sm"
          >
            <span>{{ name }}</span>

            <span>
              {{ column.missing_count }}
              ({{ column.missing_percentage }} %)
            </span>
          </div>
        </article>

        <!-- Valeurs aberrantes par colonne -->
        <article class="bg-white rounded-xl shadow p-6">
          <h3 class="font-semibold mb-4">
            Valeurs aberrantes par colonne
          </h3>

          <div
              v-for="(column, name) in qualityReport.report_data.outliers.columns"
              :key="name"
              class="flex justify-between border-b py-3 text-sm"
          >
            <span>{{ name }}</span>
            <span>{{ column.outlier_count }}</span>
          </div>
        </article>

      </div>

      <!-- Historique des analyses -->
      <article class="bg-white rounded-xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold">
              Historique des analyses
            </h2>
            <p class="text-sm text-slate-500 mt-1">
              Consulte les précédentes analyses de ce dataset.
            </p>
          </div>

          <span class="text-sm text-slate-500">
      {{ qualityHistory?.total ?? 0 }} analyse(s)
    </span>
        </div>

        <p
            v-if="!qualityHistory || qualityHistory.items.length === 0"
            class="text-sm text-slate-500"
        >
          Aucune analyse enregistrée.
        </p>

        <div v-else class="divide-y divide-slate-100">
          <button
              v-for="report in qualityHistory.items"
              :key="report.id"
              type="button"
              @click="selectQualityReport(report)"
              class="w-full flex flex-col sm:flex-row sm:items-center
             sm:justify-between gap-3 py-4 px-3 text-left
             rounded-lg hover:bg-slate-50 transition"
              :class="qualityReport?.id === report.id ? 'bg-blue-50' : ''"
          >
            <div>
              <p class="font-medium text-slate-800">
                Analyse du
                {{ new Date(report.created_at).toLocaleString('fr-FR') }}
              </p>

              <p class="text-xs text-slate-500 mt-1">
                {{ report.report_data.total_cells }} cellules analysées
              </p>
            </div>

            <div class="flex items-center gap-3">
        <span class="font-semibold">
          {{ report.quality_score }} %
        </span>

              <span
                  v-if="qualityReport?.id === report.id"
                  class="text-xs text-blue-600 font-medium"
              >
          Rapport sélectionné
        </span>
            </div>
          </button>
        </div>
      </article>

      <!-- Aucun rapport -->
<!--      <p-->
<!--          v-else-if="!historyError"-->
<!--          class="text-sm text-slate-500"-->
<!--      >-->
<!--        Aucune analyse qualité disponible.-->
<!--        Lancez une première analyse pour obtenir un rapport.-->
<!--      </p>-->

      <!-- Profil des colonnes -->
      <article class="bg-white rounded-xl shadow p-6">
        <h2 class="text-lg font-semibold mb-4">
          Profil des colonnes
        </h2>

        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">

            <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th class="p-3">Colonne</th>
              <th class="p-3">Type</th>
              <th class="p-3">Valeurs manquantes</th>
              <th class="p-3">Valeurs uniques</th>
              <th class="p-3">Minimum</th>
              <th class="p-3">Maximum</th>
              <th class="p-3">Moyenne</th>
            </tr>
            </thead>

            <tbody>
            <tr
                v-for="(column, name) in profile.profile_data.columns"
                :key="name"
                class="border-t border-slate-100"
            >
              <td class="p-3 font-medium">
                {{ name }}
              </td>

              <td class="p-3">
                {{ column.data_type }}
              </td>

              <td class="p-3">
                {{ column.missing_count }}
                ({{ column.missing_percentage }} %)
              </td>

              <td class="p-3">
                {{ column.unique_count }}
              </td>

              <td class="p-3">
                {{ column.numeric_stats?.min ?? '—' }}
              </td>

              <td class="p-3">
                {{ column.numeric_stats?.max ?? '—' }}
              </td>

              <td class="p-3">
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
