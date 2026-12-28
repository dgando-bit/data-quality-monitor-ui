
import api from './api'

export async function exportQualityReport(reportId: string): Promise<void> {
	const response = await api.get(
		`/quality-reports/${reportId}/export`,
		{
			responseType: 'blob',
		},
	)

	const blob = new Blob([response.data], {
		type: 'application/json',
	})

	const url = window.URL.createObjectURL(blob)

	const link = document.createElement('a')
	link.href = url
	link.download = `quality-report-${reportId}.json`

	document.body.appendChild(link)
	link.click()

	link.remove()
	window.URL.revokeObjectURL(url)
}
