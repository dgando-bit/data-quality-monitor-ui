import api from './api'
import type {DatasetProfileResponse} from '../types/profiling'

export async function getDatasetProfile(
	datasetId: string,
): Promise<DatasetProfileResponse> {
	const response = await api.get<DatasetProfileResponse>(
		`/datasets/${datasetId}/profile`,
	)

	return response.data
}
