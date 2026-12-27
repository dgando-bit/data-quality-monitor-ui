import api from './api'

export interface Dataset {
	id: string
	filename: string
	file_size_bytes: number
	row_count: number | null
	column_count: number | null
	created_at: string
}

export async function getDatasets(): Promise<Dataset[]> {
	const response = await api.get<Dataset[]>('/datasets')
	return response.data
}

export async function uploadDataset(file: File): Promise<Dataset> {
	const formData = new FormData()
	formData.append('file', file)

	const response = await api.post<Dataset>('/datasets/', formData)

	return response.data
}
