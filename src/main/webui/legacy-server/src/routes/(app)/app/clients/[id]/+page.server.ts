import { error } from '@sveltejs/kit';
import { getClientDetails } from '$lib/orval/generated/clients/clients';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getClientDetails(params.id, { customFetch: fetch });
	if (response.status !== 200) throw error(404);
	return { client: response.data };
};
