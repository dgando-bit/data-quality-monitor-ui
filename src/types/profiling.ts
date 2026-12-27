export interface NumericStats {
	min: number | null
	max: number | null
	mean: number | null
	median: number | null
	std: number | null
}

export interface ColumnProfile {
	data_type: string
	missing_count: number
	missing_percentage: number
	unique_count: number
	numeric_stats?: NumericStats
}

export interface DatasetProfile {
	row_count: number
	column_count: number
	total_cells: number
	columns: Record<string, ColumnProfile>
}

export interface DatasetProfileResponse {
	dataset_id: string
	profile_data: DatasetProfile
}
