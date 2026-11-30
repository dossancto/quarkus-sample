import { error } from '@sveltejs/kit';

import { getApiTripsTripId } from '$lib/orval/generated/trips/trips';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getApiTripsTripId(
		params.id,
		{ page: 1, pageSize: 100, deliveryStatuses: [] },
		{ customFetch: fetch }
	);

	if (response.status !== 200) throw error(404);

	const trip = response.data;
	return {
		tripId: params.id,
		displayId: trip.displayId,
		status: trip.status,
		carrierName: trip.carrierName,
		fleetDescription: trip.fleetDescription,
		fleetCarNumber: trip.fleetCarNumber,
		totalPrice: trip.totalPrice,
		carrierRepass: trip.carrierRepass,
		initialDeliveries: trip.deliveries?.items ?? []
	};
};
