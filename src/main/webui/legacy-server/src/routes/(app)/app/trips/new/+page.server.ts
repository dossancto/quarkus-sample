import { superValidate } from 'sveltekit-superforms/server';
import { valibot } from 'sveltekit-superforms/adapters';

import { createTripSchema } from './_schemes/create-trip.scheme';

export const load = async () => ({
	form: await superValidate(valibot(createTripSchema), {
		defaults: {
			deliveryIds: [],
			carrierId: '',
			fleetId: null,
			repass: 0,
			routeType: 'Fastest'
		}
	})
});
