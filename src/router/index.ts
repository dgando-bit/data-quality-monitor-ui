
import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from '../views/DashboardView.vue'
import DatasetsView from '../views/DatasetsView.vue'
import QualityReportsView from '../views/QualityReportsView.vue'

const router = createRouter({
	history: createWebHistory(),
	routes: [
		{
			path: '/',
			name: 'dashboard',
			component: DashboardView,
		},
		{
			path: '/datasets',
			name: 'datasets',
			component: DatasetsView,
		},
		{
			path: '/quality-reports',
			name: 'quality-reports',
			component: QualityReportsView,
		},
	],
})

export default router
