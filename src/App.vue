<template>
  <main class="min-h-screen bg-slate-100 p-8">
    <nav class="flex gap-6 mb-8">
      <RouterLink to="/">Dashboard</RouterLink>
      <RouterLink to="/datasets">Datasets</RouterLink>
      <RouterLink to="/quality-reports">Quality Reports</RouterLink>
    </nav>

    <RouterView />
  </main>
</template>
