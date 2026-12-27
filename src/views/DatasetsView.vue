<script lang="ts" setup>
import {onMounted, ref} from 'vue'
import { RouterLink } from 'vue-router'
import {type Dataset, getDatasets, uploadDataset,} from '../services/datasets'

const datasets = ref<Dataset[]>([])
const loading = ref(false)
const uploading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)
const selectedFile = ref<File | null>(null)

async function loadDatasets() {
  loading.value = true
  error.value = null

  try {
    datasets.value = await getDatasets()
  } catch (err) {
    console.error(err)
    error.value = 'Impossible de charger les datasets.'
  } finally {
    loading.value = false
  }
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  selectedFile.value = target.files?.[0] ?? null
  error.value = null
  success.value = null
}

async function handleUpload() {
  if (!selectedFile.value) {
    error.value = 'Veuillez sélectionner un fichier CSV.'
    return
  }

  if (!selectedFile.value.name.toLowerCase().endsWith('.csv')) {
    error.value = 'Seuls les fichiers CSV sont acceptés.'
    return
  }

  uploading.value = true
  error.value = null
  success.value = null

  try {
    const dataset = await uploadDataset(selectedFile.value)

    success.value = `${dataset.filename} importé avec succès.`
    selectedFile.value = null

    await loadDatasets()
  } catch (err) {
    console.error('Erreur upload :', err)
    console.error('Réponse API :', err.response?.data)
    console.error('Statut HTTP :', err.response?.status)

    error.value =
        err.response?.data?.detail ??
        "Une erreur est survenue pendant l'import."
  } finally {
    uploading.value = false
  }
}

onMounted(loadDatasets)
</script>

<template>
  <section class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold">Datasets</h1>
      <p class="text-slate-500 mt-1">
        Importez et gérez vos fichiers de données.
      </p>
    </div>

    <!-- Upload -->
    <div class="bg-white rounded-xl shadow p-6 space-y-4">
      <h2 class="text-lg font-semibold">Importer un dataset</h2>

      <input
          :disabled="uploading"
          accept=".csv, text/csv"
          class="block w-full text-sm text-slate-600
               file:mr-4 file:rounded-lg file:border-0
               file:bg-blue-50 file:px-4 file:py-2
               file:font-semibold file:text-blue-700
               hover:file:bg-blue-100"
          type="file"
          @change="handleFileChange"
      />

      <p v-if="selectedFile" class="text-sm text-slate-500">
        Fichier sélectionné : {{ selectedFile.name }}
      </p>

      <button
          :disabled="!selectedFile || uploading"
          class="rounded-lg bg-blue-600 px-5 py-2.5
               text-white font-medium
               hover:bg-blue-700
               disabled:cursor-not-allowed
               disabled:opacity-50"
          type="button"
          @click="handleUpload"
      >
        {{ uploading? 'Import en cours...' : 'Importer le CSV' }}
      </button>

      <p v-if="success" class="text-sm text-green-600">
        {{ success }}
      </p>

      <p v-if="error" class="text-sm text-red-600">
        {{ error }}
      </p>
    </div>

    <!-- Dataset list -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold">Datasets importés</h2>

      <p v-if="loading">Chargement des datasets...</p>

      <p v-else-if="datasets.length === 0" class="text-slate-500">
        Aucun dataset disponible.
      </p>

      <div v-else class="space-y-3">
        <RouterLink
            v-for="dataset in datasets"
            :key="dataset.id"
            :to="{ name: 'dataset-detail', params: { id: dataset.id } }"
            class="block bg-white rounded-lg shadow p-4 hover:shadow-md transition"
        >
          <h3 class="font-semibold">{{ dataset.filename }}</h3>

          <p class="text-sm text-slate-600 mt-2">
            {{ dataset.row_count ?? '—' }} lignes ·
            {{ dataset.column_count ?? '—' }} colonnes
          </p>

          <p class="text-xs text-slate-400 mt-2">
            {{ new Date(dataset.created_at).toLocaleString('fr-FR') }}
          </p>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
