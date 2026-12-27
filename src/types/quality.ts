
export interface MissingValuesColumn {
	missing_count: number
	missing_percentage: number
}

export interface MissingValuesReport {
	total_missing: number
	columns: Record<string, MissingValuesColumn>
}

export interface DuplicatesReport {
	duplicate_count: number
	duplicate_percentage: number
}

export interface OutlierColumn {
	outlier_count: number
	lower_bound: number
	upper_bound: number
}

export interface OutliersReport {
	total_outliers: number
	columns: Record<string, OutlierColumn>
}

export interface QualityReportData {
	total_cells: number
	missing_values: MissingValuesReport
	duplicates: DuplicatesReport
	outliers: OutliersReport
}

export interface QualityReport {
	id: string
	dataset_id: string
	quality_score: number
	report_data: QualityReportData
	created_at: string
}

export interface QualityReportList {
	items: QualityReport[]
	total: number
	offset: number
	limit: number
}
