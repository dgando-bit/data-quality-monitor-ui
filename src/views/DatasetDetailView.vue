<script lang="ts" setup>
import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import {getDatasetProfile} from '../services/profiling'
import type {DatasetProfileResponse} from '../types/profiling'

const route = useRoute()

const profile = ref<DatasetProfileResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function loadProfile() {
  loading.value = true
  error.value = null

  try {
    profile.value = await getDatasetProfile(
        route.params.id as string,
    )
  } catch (err) {
    console.error(err)
    error.value = 'Impossible de charger le profil du dataset.'
  } finally {
    loading.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <section class="space-y-6">
    <RouterLink
        class="text-blue-600 hover:underline text-sm"
        to="/datasets"
    >
      ← Retour aux datasets
    </RouterLink>

    <div>
      <h1 class="text-2xl font-bold">Profil du dataset</h1>
      <p class="text-slate-500 mt-1">
        Analyse statistique des colonnes.
      </p>
    </div>

    <p v-if="loading">Chargement du profil...</p>

    <p v-else-if="error" class="text-red-600">
      {{ error }}
    </p>

    <template v-else-if="profile">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">Nombre de lignes</p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.row_count }}
          </p>
        </article>

        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">Nombre de colonnes</p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.column_count }}
          </p>
        </article>

        <article class="bg-white rounded-xl shadow p-5">
          <p class="text-sm text-slate-500">Nombre de cellules</p>
          <p class="text-2xl font-bold mt-2">
            {{ profile.profile_data.total_cells }}
          </p>
        </article>
      </div>

      <div class="bg-white rounded-xl shadow p-5">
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
              <td class="p-3 font-medium">{{ name }}</td>
              <td class="p-3">{{ column.data_type }}</td>
              <td class="p-3">
                {{ column.missing_count }}
                ({{ column.missing_percentage }} %)
              </td>
              <td class="p-3">{{ column.unique_count }}</td>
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
      </div>
    </template>
  </section>
</template>
