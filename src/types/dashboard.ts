export interface RecentQualityReport {
	id: string
	dataset_id: string
	dataset_filename: string
	quality_score: number
	created_at: string
}

export interface RecentDataset {
	id: string
	filename: string
	row_count: number | null
	column_count: number | null
	created_at: string
}

export interface DashboardSummary {
	total_datasets: number
	total_quality_reports: number
	average_quality_score: number | null
	recent_datasets: RecentDataset[]
	recent_quality_reports: RecentQualityReport[]
}
