import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';

import { getApiTripsTripId } from '$lib/orval/generated/trips/trips';
import { createTripSchema } from './_schemes/edit-trip.scheme';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const response = await getApiTripsTripId(
		params.id,
		{
			page: 1,
			pageSize: 100,
			deliveryStatuses: []
		},
		{ customFetch: fetch }
	);

	if (response.status !== 200) {
		throw error(404);
	}

	const trip = response.data;
	const editable = trip.status === 'Pending';

	if (!editable) {
		redirect(303, resolve(`/app/trips/${params.id}/inprogress`));
	}

	return {
		tripId: params.id,
		displayId: trip.displayId,
		status: trip.status,
		carrierName: trip.carrierName,
		carrierId: trip.carrierId,
		routeType: trip.routeType,
		initialDeliveries: trip.deliveries?.items ?? [],
		editable,
		form: await superValidate(valibot(createTripSchema), {
			defaults: {
				deliveryIds:
					trip.deliveries?.items?.map((delivery) => delivery.id ?? '').filter(Boolean) ?? [],
				carrierId: trip.carrierId ?? '',
				fleetId: null,
				repass: Number(trip.carrierRepass),
				routeType: trip.routeType ?? 'Fastest'
			}
		})
	};
};
