
<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

const navigation = [
  { name: 'Dashboard', path: '/', icon: '▦' },
  { name: 'Datasets', path: '/datasets', icon: '▤' },
  { name: 'Quality Reports', path: '/quality-reports', icon: '◫' },
]
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <aside class="fixed inset-y-0 left-0 z-20 flex w-64 flex-col bg-slate-950 text-white">
      <div class="flex h-20 items-center border-b border-slate-800 px-6">
        <div>
          <h1 class="text-xl font-bold tracking-tight">DQM</h1>
          <p class="text-xs text-slate-400">Data Quality Monitor</p>
        </div>
      </div>

      <nav class="flex-1 space-y-2 px-4 py-6">
        <p class="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <RouterLink
            v-for="item in navigation"
            :key="item.path"
            :to="item.path"
            class="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            active-class="!bg-blue-600 !text-white"
        >
          <span class="text-lg">{{ item.icon }}</span>
          {{ item.name }}
        </RouterLink>
      </nav>

      <div class="border-t border-slate-800 p-5">
        <p class="text-xs text-slate-500">Portfolio Project</p>
        <p class="mt-1 text-sm font-medium text-slate-300">Data & Analytics</p>
      </div>
    </aside>

    <div class="ml-64 min-h-screen">
      <header class="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
        <div>
          <p class="text-sm text-slate-500">Workspace</p>
          <h2 class="text-lg font-semibold">Data Quality Platform</h2>
        </div>

        <div class="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
          API Connected
        </div>
      </header>

      <main class="p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
