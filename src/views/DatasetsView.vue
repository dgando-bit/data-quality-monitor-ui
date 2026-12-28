
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import axios from 'axios'
import {
  type Dataset,
  getDatasets,
  uploadDataset,
} from '../services/datasets'

const datasets = ref<Dataset[]>([])
const loading = ref(false)
const uploading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)
const selectedFile = ref<File | null>(null)
const isDragging = ref(false)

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

function selectFile(file: File | null) {
  if (!file) return

  error.value = null
  success.value = null

  if (!file.name.toLowerCase().endsWith('.csv')) {
    error.value = 'Seuls les fichiers CSV sont acceptés.'
    selectedFile.value = null
    return
  }

  selectedFile.value = file
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  selectFile(target.files?.[0] ?? null)
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  const file = event.dataTransfer?.files[0] ?? null
  selectFile(file)
}

async function handleUpload() {
  if (!selectedFile.value) {
    error.value = 'Veuillez sélectionner un fichier CSV.'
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

    if (axios.isAxiosError(err)) {
      error.value =
          err.response?.data?.detail ??
          "Une erreur est survenue pendant l'import."
    } else {
      error.value = "Une erreur inattendue est survenue pendant l'import."
    }
  } finally {
    uploading.value = false
  }
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

onMounted(loadDatasets)
</script>

<template>
  <main class="mx-auto max-w-7xl space-y-8">

    <!-- Page heading -->
    <header>
      <p class="text-sm font-medium text-blue-600">DATA MANAGEMENT</p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        Datasets
      </h1>
      <p class="mt-2 text-sm text-slate-500">
        Importez, consultez et gérez vos fichiers de données.
      </p>
    </header>

    <!-- Upload section -->
    <section class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="mb-6">
        <h2 class="text-lg font-semibold text-slate-900">
          Importer un dataset
        </h2>
        <p class="mt-1 text-sm text-slate-500">
          Ajoutez un fichier CSV pour lancer son analyse.
        </p>
      </div>

      <label
          class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition"
          :class="[
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50',
          uploading ? 'pointer-events-none opacity-60' : '',
        ]"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
      >
        <input
            type="file"
            accept=".csv,text/csv"
            class="hidden"
            :disabled="uploading"
            @change="handleFileChange"
        />

        <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl text-blue-600">
          ↑
        </div>

        <template v-if="selectedFile">
          <p class="font-semibold text-slate-800">
            {{ selectedFile.name }}
          </p>
          <p class="mt-2 text-sm text-slate-500">
            {{ formatFileSize(selectedFile.size) }}
          </p>
          <p class="mt-3 text-sm font-medium text-blue-600">
            Cliquer pour sélectionner un autre fichier
          </p>
        </template>

        <template v-else>
          <p class="font-semibold text-slate-800">
            Glissez-déposez votre fichier CSV ici
          </p>
          <p class="mt-2 text-sm text-slate-500">
            ou cliquez pour parcourir vos fichiers
          </p>
          <p class="mt-4 text-xs text-slate-400">
            Format accepté : CSV
          </p>
        </template>
      </label>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p class="text-xs text-slate-400">
          Le fichier sera automatiquement profilé après import.
        </p>

        <button
            type="button"
            :disabled="!selectedFile || uploading"
            class="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            @click="handleUpload"
        >
          {{ uploading ? 'Import en cours...' : 'Importer le dataset' }}
        </button>
      </div>

      <!-- Success message -->
      <div
          v-if="success"
          class="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          role="status"
      >
        ✓ {{ success }}
      </div>

      <!-- Error message -->
      <div
          v-if="error"
          class="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
      >
        {{ error }}
      </div>
    </section>

    <!-- Dataset list -->
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      <div class="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">
            Datasets importés
          </h2>
          <p class="mt-1 text-sm text-slate-500">
            {{ datasets.length }} dataset(s) enregistré(s).
          </p>
        </div>

        <button
            type="button"
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            :disabled="loading"
            @click="loadDatasets"
        >
          ↻ Actualiser
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="px-6 py-12 text-center">
        <div class="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>
        <p class="mt-4 text-sm text-slate-500">
          Chargement des datasets...
        </p>
      </div>

      <!-- Empty state -->
      <div
          v-else-if="datasets.length === 0"
          class="px-6 py-14 text-center"
      >
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-500">
          ▤
        </div>
        <p class="mt-4 font-semibold text-slate-800">
          Aucun dataset disponible
        </p>
        <p class="mt-2 text-sm text-slate-500">
          Importez votre premier fichier CSV pour commencer.
        </p>
      </div>

      <!-- Dataset table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th class="px-6 py-4 font-semibold">Dataset</th>
            <th class="px-6 py-4 font-semibold">Rows</th>
            <th class="px-6 py-4 font-semibold">Columns</th>
            <th class="px-6 py-4 font-semibold">File size</th>
            <th class="px-6 py-4 font-semibold">Imported at</th>
            <th class="px-6 py-4 text-right font-semibold">Action</th>
          </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">
          <tr
              v-for="dataset in datasets"
              :key="dataset.id"
              class="transition hover:bg-slate-50"
          >
            <td class="whitespace-nowrap px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                  CSV
                </div>
                <span class="font-medium text-slate-800">
                    {{ dataset.filename }}
                  </span>
              </div>
            </td>

            <td class="whitespace-nowrap px-6 py-4 text-slate-600">
              {{ dataset.row_count?.toLocaleString('fr-FR') ?? '—' }}
            </td>

            <td class="whitespace-nowrap px-6 py-4 text-slate-600">
              {{ dataset.column_count ?? '—' }}
            </td>

            <td class="whitespace-nowrap px-6 py-4 text-slate-600">
              {{ formatFileSize(dataset.file_size_bytes) }}
            </td>

            <td class="whitespace-nowrap px-6 py-4 text-slate-500">
              {{ formatDate(dataset.created_at) }}
            </td>

            <td class="whitespace-nowrap px-6 py-4 text-right">
              <RouterLink
                  :to="{ name: 'dataset-detail', params: { id: dataset.id } }"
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
  </main>
</template>
