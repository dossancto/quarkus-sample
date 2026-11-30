import { error } from '@sveltejs/kit';
import { getCarrierDetails } from '$lib/orval/generated/carriers/carriers';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getCarrierDetails(params.id, { customFetch: fetch });
	if (response.status !== 200) throw error(404);
	return { carrier: response.data };
};
