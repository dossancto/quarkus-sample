import { error } from '@sveltejs/kit';
import { getExternalDelivery } from '$lib/orval/generated/deliveries/deliveries';
import { m } from '$lib/paraglide/messages.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getExternalDelivery(params.externalDeliveryLinkId, {
		customFetch: fetch
	});

	if (response.status !== 200) {
		throw error(404, m['deliveries.external.not_found_message']());
	}

	return {
		externalDeliveryLinkId: params.externalDeliveryLinkId,
		delivery: response.data
	};
};
