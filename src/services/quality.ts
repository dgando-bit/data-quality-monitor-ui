
import api from './api'
import type {
	QualityReport,
	QualityReportList,
} from '../types/quality'

export async function runQualityCheck(
	datasetId: string,
): Promise<QualityReport> {
	const response = await api.post<QualityReport>(
		`/datasets/${datasetId}/quality-checks`,
	)

	return response.data
}

export async function getQualityReports(
	datasetId: string,
	offset = 0,
	limit = 20,
): Promise<QualityReportList> {
	const response = await api.get<QualityReportList>(
		`/datasets/${datasetId}/quality-reports`,
		{
			params: { offset, limit },
		},
	)

	return response.data
}

export async function getQualityReport(
	reportId: string,
): Promise<QualityReport> {
	const response = await api.get<QualityReport>(
		`/quality-reports/${reportId}`,
	)

	return response.data
}
